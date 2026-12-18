# GitHub iOS 16 兼容修复（Loon / Quantumult X）

用于修复 iOS 16 WebKit（如系统 Safari）访问 GitHub 时因缺少现代 JS API、HTML Popover API / `:popover-open` 及 CSS `light-dark()` 导致的页面 500 报错（`Looks like something went wrong!`）与样式透明问题。

## 特性
- **零外部拉取延迟**：补丁内置在脚本中，无需等待额外请求 `raw.githubusercontent.com`，不因超时或网络失败导致跳过注入。
- **双通道注入（突破圈X 256 KB 限制）**：除了拦截 `github.com` HTML `<head>` 注入外，同时对 GitHub 首屏超小基础模块（`rolldown-runtime-*.js` / `high-contrast-cookie-*.js`，约 1 KB）做前置注入兜底。

## Loon 安装
在 Loon 的「插件」中添加远程插件订阅：
- `https://raw.githubusercontent.com/Wu2200/rules/main/scripts/github-ios16-compat/github-ios16-compat.plugin`

确保已开启 **MITM** 并信任根证书。

## Quantumult X 安装
在 Quantumult X 的 `[rewrite_remote]` 中添加重写订阅：
- `https://raw.githubusercontent.com/Wu2200/rules/main/scripts/github-ios16-compat/github-ios16-compat.snippet`

确保已开启 **重写** 与 **MITM** 并信任根证书。若之前访问过 GitHub 页面，建议先清理一次 Safari 的 `github.com` 网站数据或开启无痕标签刷新验证（避免命中本地 `304` / 旧 JS 缓存）。
