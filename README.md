# 唐诗宋词 · Tang & Song Poems — YC APP STUDIO

少儿版（白鹅）与进阶版（仙鹤）两套，公开版 V2.10。纯静态网站，无服务器、无构建，直接放进 GitHub / Netlify 即可。

## 目录
```
tang-song-poems/
  index.html          落地页（两个版本入口，中英文）
  .nojekyll           让 GitHub Pages 原样提供所有文件夹
  junior/             少儿版（index.html + 数据 + media/）
  scholar/            进阶版（另含 quansongci.json 全宋词）
```

## 打开方式
放到任何静态网站主机上，访问 `.../tang-song-poems/` 即可。
各版本也可单独访问：`.../tang-song-poems/junior/`、`.../tang-song-poems/scholar/`。

> 注意：直接双击本地的 index.html 不行（浏览器会拦 fetch）。本地预览请在本文件夹运行
> `python -m http.server 8000`，再开 `http://localhost:8000/`。上线到 GitHub/Netlify 后一切正常。
> 如果要一个双击即用的单文件版本，用我另外发的 `Tang-Song-Poems-*-offline.html`。

## AI 讲解
公开版在网站上运行时，“讲解”功能需要访问者在「设置 → AI 设置」里填入自己的 Anthropic API 密钥（密钥只存在本人浏览器）。claude.ai 上的内置 AI 只在 claude.ai 版本可用。

## 打赏
落地页和两个版本里的「打赏 / Buy me a coffee」都指向 ko-fi.com/ycappstudio。
如需微信收款码，把二维码图片命名为 `logo` 同级的 `media/tip-wechat.png` 放进 junior/ 和 scholar/ 的 media/，中文「打赏」就会显示扫码图。

© 2026 YC APP STUDIO
