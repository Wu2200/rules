# rules

个人规则、重写脚本与图源仓库。

## 目录结构

- [`rules/`](rules/)：分流规则列表（`.list`）
  - [`Muse.list`](rules/Muse.list)：Muse 相关分流规则
- [`rewrite/`](rewrite/)：独立重写规则（`.snippet`）
  - [`turrit-redirect.snippet`](rewrite/turrit-redirect.snippet)：Telegram (`t.me`) 链接跳转 Turrit 重写规则
- [`scripts/`](scripts/)：代理脚本与复合功能模块（`.js` / `.snippet` / `.plugin`）
  - [`github-csp.js`](scripts/github-csp.js)：移除响应头 `Content-Security-Policy`
  - [`manga18-cors.js`](scripts/manga18-cors.js)：为响应头添加 `Access-Control-Allow-Origin: *`
  - [`google-qr-sms-helper/`](scripts/google-qr-sms-helper/README.md)：Google QR 自动降级短信助手（Quantumult X）
  - [`yt-comment-lang/`](scripts/yt-comment-lang/README.md)：YouTube 评论翻译锁定语言（Quantumult X / Loon）
- [`aidoku/`](aidoku/README.md)：Aidoku 图源（迷雾漫画）
