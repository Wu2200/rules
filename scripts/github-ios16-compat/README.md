# GitHub iOS 16 兼容修复（Loon / Quantumult X）

用于修复 iOS 16 WebKit（如系统 Safari）访问 GitHub 时因缺少现代 JS API、HTML Popover API / `:popover-open` 及 CSS `light-dark()` 导致的页面 500 报错（`Looks like something went wrong!`）与样式透明问题。

脚本会自动从 [`Wu2200/simple/Scripts/compat_polyfill.js`](https://raw.githubusercontent.com/Wu2200/simple/main/Scripts/compat_polyfill.js) 拉取最新兼容补丁并缓存到本地（默认缓存 6 小时，拉取失败自动回退旧缓存），无需手动同步。

## Loon 安装
在 Loon 的「插件」中添加远程插件订阅：
- `https://raw.githubusercontent.com/Wu2200/rules/main/scripts/github-ios16-compat/github-ios16-compat.plugin`

需要确保 Loon 已开启 **MITM** 并安装/信任 CA 证书。

## Quantumult X 安装
在 Quantumult X 的 `[rewrite_remote]` 中添加重写订阅：
- `https://raw.githubusercontent.com/Wu2200/rules/main/scripts/github-ios16-compat/github-ios16-compat.snippet`

需要确保 Quantumult X 已开启 **重写** 与 **MITM**（并信任证书）。
