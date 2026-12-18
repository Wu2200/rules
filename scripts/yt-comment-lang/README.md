# YouTube 评论翻译锁定语言

拦截 iOS YouTube App 的评论翻译请求（`youtubei/v1/comment/perform_comment_action`），将载荷中的目标语言强制改写为简体中文（`zh-CN`），解决观看外语视频后系统将评论翻译默认目标语言切换为日语、韩语等的问题。

## 注意事项
- 仅改写点击翻译时的请求参数，不修改庞大的评论列表响应，因此按钮文字可能仍显示为「翻译成日语」，但点击后返回的译文为中文。
- 需启用 **MitM** 并信任根证书。

## Quantumult X 订阅
在 `[rewrite_remote]` 中添加（或在 UI「重写 -> 引用」中添加）：
```ini
https://raw.githubusercontent.com/Wu2200/rules/main/scripts/yt-comment-lang/yt-comment-lang.snippet, tag=YouTube 评论翻译锁定中文, enabled=true
```
若客户端走 QUIC（UDP 443）导致未命中脚本，请在 `[general]` 中加上：
```ini
udp_drop_list = 443
```

## Loon 插件订阅
在 Loon「插件 -> 新增」中添加订阅链接：
```text
https://raw.githubusercontent.com/Wu2200/rules/main/scripts/yt-comment-lang/yt-comment-lang.plugin
```
可在插件参数中直接修改 `targetLang`（默认 `zh-CN`）或开启 `debug` 查看日志。
