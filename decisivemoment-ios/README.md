# Decisive Moment V1.3.1

iPhone 全手动相机。需要 iOS 17 或更新系统。© 2026 YC APP STUDIO

## 在 Windows 上安装到 iPhone

### 一、编译

仓库里有 `.github/workflows/decisivemoment-ios.yml` 之后，每次上传 `decisivemoment-ios`，GitHub 都会自动编译。

1. 在仓库页面点上方 **Actions**，等 **Decisive Moment iPhone app** 出现绿色对勾，约 5–10 分钟。
2. 回到仓库首页，在右侧 **Releases** 打开 **Decisive Moment V1.3.1 (iPhone)**，下载 `DecisiveMoment.ipa`。

如果是红色叉号，点进去，把 `error:` 那几行发给 Claude。

### 二、装到手机

1. 电脑安装 Sideloadly（sideloadly.io），以及 Apple 官网版（非 Microsoft Store 版）的 iTunes 和 iCloud。
2. 用数据线连接 iPhone，在手机上点“信任”。
3. 把 `DecisiveMoment.ipa` 拖进 Sideloadly，填 Apple ID，点 **Start**。建议使用单独注册的 Apple ID，因为 Sideloadly 是第三方工具。
4. 手机：设置 → 通用 → VPN 与设备管理 → 点你的 Apple ID → 信任。
5. 手机：设置 → 隐私与安全性 → 开发者模式 → 打开并重启。
6. 打开 Decisive Moment，允许使用相机和照片。

免费 Apple ID 签名 7 天有效，到期后重复第 3 步。Apple Developer Program 付费账号可以使用 TestFlight 或上架 App Store。

## 文件

| 文件 | 作用 |
|---|---|
| `Sources/CameraEngine.swift` | 相机控制、测光、包围曝光 |
| `Sources/ExposureMath.swift` | 曝光计算 |
| `Sources/LongExposure.swift` | 长曝光叠加 |
| `Sources/GradCapture.swift` | 渐变滤镜：多张对齐与合成 |
| `Sources/PictureGPU.swift` | GPU 图像处理 |
| `Sources/ShotStore.swift` | App 内查看照片 |
| `Sources/PhotoCapture.swift` | 接收照片并存入相册 |
| `Sources/App.swift` | 启动、取景画面、与界面通信 |
| `Resources/ui.html` | 操作界面 |
| `project.yml` | 工程设置（XcodeGen） |
