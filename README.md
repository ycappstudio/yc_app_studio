# YC APP STUDIO — 站点

多 App 静态站点，PWA 规格，直接部署到 **Netlify** 或 **GitHub Pages**，无需构建。

## 目录结构

```
site/
├── index.html              # 门户主页（EN/中/日，按地区自动切换）
├── assets/                 # 门户用：favicon、og 预览图、logo
├── molstudio/              # App 1：MolStudio 分子工作台
│   ├── index.html          #   单文件应用（离线可用）
│   ├── manifest.webmanifest
│   └── assets/             #   图标、og、微信赞赏码
├── ftir/                   # App 2：MolSight · FTIR 谱图查看器
│   ├── index.html
│   ├── manifest.webmanifest
│   └── assets/
├── 404.html · robots.txt · netlify.toml · LICENSE · .nojekyll
└── README.md
```

每个 App 自成一个文件夹，互不干扰；门户用相对路径 `./molstudio/`、`./ftir/` 链接到它们。

## 部署

- **Netlify（最快）**：打开 https://app.netlify.com/drop ，把整个 `site` 文件夹拖进去。
- **GitHub Pages**：把 `site` 内容推到仓库 → Settings → Pages → Source 选 `main` + `/(root)`。
  （`.nojekyll` 必须保留。）

---

## 以后怎么加一个新 App（3 步）

假设新 App 叫 **OptiStack**（AR 涂层设计）：

**1. 放文件夹**
在 `site/` 下新建 `optistack/`，把该 App 的 `index.html`（以及它的 `assets/`、
`manifest.webmanifest`，如果有）放进去。单文件应用只放一个 `index.html` 也行。

```
site/optistack/index.html
```

**2. 在门户加一张卡片**
打开 `site/index.html`，找到 `const APPS=[ ... ]` 这个数组，复制一张现成卡片，
改成新 App 的信息。链接用相对路径指向新文件夹：

```js
 {ic:"🔬",href:"./optistack/",
  t:{en:"OptiStack",zh:"OptiStack 光学膜设计",ja:"OptiStack"},
  d:{en:"AR coating stack designer (TMM, fingerprint ΔR).",
     zh:"AR 光学膜层设计（TMM、指纹 ΔR）。",
     ja:"AR コーティング設計（TMM、指紋 ΔR）。"},
  tags:{en:["Optics","TMM"],zh:["光学","TMM"],ja:["光学","TMM"]}},
```

- `ic` 是卡片图标：可填 emoji（如 `"🔬"`），也可填图片路径（如 `"assets/icon-optistack.png"`，128×128 PNG 放进 `site/assets/`）。路径含 `/` 或 `.` 会自动按图片渲染。
- `t` / `d` / `tags` 分别是标题 / 描述 / 标签，各填 en·zh·ja 三语。
- 想暂时占位（灰色"即将上线"、不可点）就加一行 `soon:true,`。

**3. 重新部署**
Netlify 拖拽：再拖一次整个 `site` 文件夹即可覆盖。
GitHub：`git add . && git commit -m "add OptiStack" && git push`，1–2 分钟自动更新。

> 就这么简单——门户是数据驱动的，加 App = 放文件夹 + 数组里加一项。不用改样式或其它代码。

---

© 2026 YC APP STUDIO · ycappstudio@gmail.com
打赏：中文界面微信赞赏码；英/日界面 Ko-fi（ko-fi.com/ycappstudio）。
