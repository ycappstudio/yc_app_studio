import AVFoundation
import AVKit
import UIKit
import WebKit

@main
final class AppDelegate: UIResponder, UIApplicationDelegate {
    func application(_ application: UIApplication, configurationForConnecting session: UISceneSession,
                     options: UIScene.ConnectionOptions) -> UISceneConfiguration {
        let c = UISceneConfiguration(name: "Main", sessionRole: session.role)
        c.delegateClass = SceneDelegate.self
        return c
    }
}

final class SceneDelegate: UIResponder, UIWindowSceneDelegate {
    var window: UIWindow?

    func scene(_ scene: UIScene, willConnectTo session: UISceneSession, options: UIScene.ConnectionOptions) {
        guard let windowScene = scene as? UIWindowScene else { return }
        let w = UIWindow(windowScene: windowScene)
        w.rootViewController = CameraViewController()
        w.makeKeyAndVisible()
        window = w
        UIApplication.shared.isIdleTimerDisabled = true
    }
}

/// Live camera picture at the back, controls (ui.html) on a clear web view in front.
final class CameraViewController: UIViewController, WKScriptMessageHandler, WKNavigationDelegate {
    private let engine = CameraEngine()
    private lazy var preview = AVCaptureVideoPreviewLayer(session: engine.session)
    private let progress = CALayer()
    private var web: WKWebView!
    private let tick = UISelectionFeedbackGenerator()
    private let thump = UIImpactFeedbackGenerator(style: .medium)

    override var prefersStatusBarHidden: Bool { true }
    override var supportedInterfaceOrientations: UIInterfaceOrientationMask { .portrait }

    override func viewDidLoad() {
        super.viewDidLoad()
        view.backgroundColor = .black
        preview.videoGravity = .resizeAspect
        view.layer.addSublayer(preview)
        progress.contentsGravity = .resizeAspect
        progress.backgroundColor = UIColor.black.cgColor
        progress.isHidden = true
        view.layer.addSublayer(progress)

        let config = WKWebViewConfiguration()
        config.userContentController.add(self, name: "cam")
        config.setURLSchemeHandler(ShotServer(), forURLScheme: ShotStore.scheme)
        web = WKWebView(frame: view.bounds, configuration: config)
        web.autoresizingMask = [.flexibleWidth, .flexibleHeight]
        web.isOpaque = false
        web.backgroundColor = .clear
        web.scrollView.backgroundColor = .clear
        web.scrollView.isScrollEnabled = false
        web.scrollView.contentInsetAdjustmentBehavior = .never
        web.navigationDelegate = self
        view.addSubview(web)
        if let url = Bundle.main.url(forResource: "ui", withExtension: "html") {
            web.loadFileURL(url, allowingReadAccessTo: url.deletingLastPathComponent())
        }

        engine.onCaps = { [weak self] in self?.send("caps", $0) }
        engine.onState = { [weak self] in self?.send("state", $0) }
        engine.onProgress = { [weak self] image in
            CATransaction.begin()
            CATransaction.setDisableActions(true)
            self?.progress.contents = image
            self?.progress.isHidden = image == nil
            CATransaction.commit()
        }
        engine.onEvent = { [weak self] in self?.send("event", $0) }

        if #available(iOS 17.2, *) {
            // Volume buttons and the Camera Control button fire the shutter.
            view.addInteraction(AVCaptureEventInteraction { [weak self] event in
                if event.phase == .ended { self?.send("event", ["kind": "button"]) }
            })
        }
    }

    private func send(_ name: String, _ payload: [String: Any]) {
        guard JSONSerialization.isValidJSONObject(payload),
              let data = try? JSONSerialization.data(withJSONObject: payload),
              let json = String(data: data, encoding: .utf8) else { return }
        web.evaluateJavaScript("window.LL&&LL.\(name)(\(json))", completionHandler: nil)
    }

    func userContentController(_ controller: WKUserContentController, didReceive message: WKScriptMessage) {
        guard let m = message.body as? [String: Any], let type = m["t"] as? String else { return }
        func num(_ key: String) -> Double? { (m[key] as? NSNumber)?.doubleValue }
        switch type {
        case "ready":
            engine.start()
        case "layout":
            CATransaction.begin()
            CATransaction.setDisableActions(true)
            preview.frame = CGRect(x: num("x") ?? 0, y: num("y") ?? 0, width: num("w") ?? 0, height: num("h") ?? 0)
            progress.frame = preview.frame
            CATransaction.commit()
        case "exposure":
            engine.setExposure(ExposureRequest(aperture: num("a"), seconds: num("s"), iso: num("iso"), bias: num("ev") ?? 0,
                                               brighter: (m["bright"] as? Bool) ?? false))
        case "grad":
            engine.setGrad(GradFilter(stops: num("stops") ?? 0, angle: num("angle") ?? 0, x: num("x") ?? 0.5,
                                      y: num("y") ?? 0.5, width: max(num("width") ?? 0.2, 0.01),
                                      protect: (m["protect"] as? Bool) ?? false))
        case "focus":
            engine.setFocus(num("v"))
        case "wb":
            engine.setWhiteBalance(num("v"), tint: num("tint") ?? 0)
        case "zoom":
            engine.setZoom(num("v") ?? 1)
        case "lens":
            if let id = m["id"] as? String { engine.selectLens(id, zoom: num("zoom") ?? 1) }
        case "point":
            let p = CGPoint(x: (num("x") ?? 0.5) * preview.bounds.width, y: (num("y") ?? 0.5) * preview.bounds.height)
            engine.pointOfInterest(preview.captureDevicePointConverted(fromLayerPoint: p), focus: (m["focus"] as? Bool) ?? true)
        case "capture":
            thump.impactOccurred()
            engine.capture(count: Int(num("count") ?? 1), step: num("step") ?? 1,
                           axis: BracketAxis(rawValue: m["axis"] as? String ?? "") ?? .shutter,
                           format: FileFormat(rawValue: m["format"] as? String ?? "") ?? .heif)
        case "stop":
            engine.stopLong()
        case "tick":
            tick.selectionChanged()
        case "photos":
            open("photos-redirect://")
        case "settings":
            open(UIApplication.openSettingsURLString)
        default:
            break
        }
    }

    private func open(_ s: String) {
        if let url = URL(string: s) { UIApplication.shared.open(url, options: [:], completionHandler: nil) }
    }

    /// Mail and web links leave the app; only the bundled page loads here.
    func webView(_ webView: WKWebView, decidePolicyFor navigationAction: WKNavigationAction,
                 decisionHandler: @escaping @MainActor @Sendable (WKNavigationActionPolicy) -> Void) {
        if let url = navigationAction.request.url, !url.isFileURL, url.scheme != "about" {
            UIApplication.shared.open(url, options: [:], completionHandler: nil)
            decisionHandler(.cancel)
        } else {
            decisionHandler(.allow)
        }
    }
}
