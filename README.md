# Userscripts

面向 [Speedtest](https://www.speedtest.net/) 与 [YouTube](https://www.youtube.com/) 的轻量化、零外部依赖 Tampermonkey 用户脚本集合，各脚本独立维护版本与安装地址。

## 脚本概览

| 脚本 | 核心功能 | 当前版本 | 资源 |
| :--- | :--- | :--- | :--- |
| [**Speedtest Pure**](#speedtest-pure) | 测速界面精简 · 默认单连接 · IP 遮挡 · 追踪参数清理 | `1.1.0` | [安装](https://raw.githubusercontent.com/haoch1/userscripts/main/scripts/speedtest-pure.user.js) · [源码](./scripts/speedtest-pure.user.js) |
| [**YouTube Plus**](#youtube-plus) | 自动最高画质 · 详细统计与 MB/s 换算 · 评论强制简体中文翻译 | `2.3.0` | [安装](https://raw.githubusercontent.com/haoch1/userscripts/main/scripts/youtube-plus.user.js) · [源码](./scripts/youtube-plus.user.js) |

## Speedtest Pure

用于精简 Speedtest 页面布局、默认开启单连接测速并对页面中展示的 IP 地址进行可切换遮挡（仅作用于显示，不影响网站获取真实公网 IP 与测速结果）。

- **界面精简**：隐藏广告位、页脚与下方推广卡片，保留测速核心区、顶部固定导航（菜单、语言、主题、下载入口）及切换服务器弹窗；采用差分属性标记与防抖调度，并在后台标签页暂停监听。
- **默认单连接**：测速页加载后自动选择单连接（Single）模式，适配中英文界面；用户手动切换连接模式后保持当前选择，不强制回改。
- **IP 遮挡**：识别并遮挡测速页及结果页中的 IPv4（保留前两段，如 `XX.XX.*.*`）与 IPv6（保留前三组，并排除时间格式误匹配）地址；点击地址即可在遮挡与完整显示之间切换，悬停展示操作提示。
- **链接净化**：自动移除同站链接中的常见追踪查询参数（如 `utm_*`、`_gl`、`_ga`、`gclid`、`dclid`、`fbclid`、`msclkid` 等）。

## YouTube Plus

提供自动最高画质、详细统计信息（Stats for Nerds）与 MB/s 网速换算，以及基于可视区域懒加载的评论区强制简体中文翻译功能，全面适配普通视频、直播及站内 SPA 切换。

- **轻量同步**：非视频页快速退出，后台标签页自动暂停调度，避免无效 DOM 遍历与重绘。
- **自动最高画质**：播放器画质列表就绪后自动选择最高可用分辨率（支持高分辨率优先排序），并保留当前视频播放期间的手动画质调整。
- **详细统计与网速换算**：自动开启 Stats for Nerds 统计面板并在播放器右上角提供快捷开关（随控制栏同步显隐，离开当前视频时自动关闭由脚本打开的面板）；支持简体中文（`连接速度`）、繁体中文（`連線速度`）与英文（`Connection Speed`），实时将 Kbps 换算为 `MB/s`（保留两位小数）。
- **评论强制简体中文翻译**：同时支持主评论区与侧边评论面板，利用 `IntersectionObserver` 仅对进入或接近视口的评论按队列懒加载翻译以降低请求频率。
  - **简中跳过与强制简中**：结合简繁专属汉字与语种特征检测，自动跳过已是简体中文以及纯数字、链接、提及、表情等评论，防止简体中文被误翻为繁体；对外语及繁体中文评论统一调用 YouTube 同源接口强制输出简体中文（`zh-CN`）。
  - **左对齐开关与状态控制**：隐藏原生异常翻译按钮，在评论正文左对齐下方提供“查看原文（由 Google 翻译）/ 翻译成中文（简体）”切换；手动切回原文后当前视频内不再重复翻译，内置 500 条结果缓存与 401/403/429 退避策略。
- **插件菜单设置**：Tampermonkey 菜单提供“自动最高画质”“自动详细统计信息”“自动翻译评论”三项独立开关（`✅` / `❌`），默认全部开启，修改后持久化存储。

## 安装与更新

1. 在浏览器中安装并启用 [Tampermonkey](https://www.tampermonkey.net/)。
2. 点击上方 **脚本概览** 中的 **安装** 链接并在 Tampermonkey 界面确认安装。
3. 访问对应网站后脚本按 `@match` 规则自动运行；所有脚本均配置 `@downloadURL` 与 `@updateURL`，可自动检查更新（若链接直接展示源码，可使用 Tampermonkey 的「从 URL 安装」功能）。

## 项目信息

- 源码目录：[`scripts/`](./scripts/)
- 问题反馈：[GitHub Issues](https://github.com/haoch1/userscripts/issues)
- 开源协议：[MIT License](./LICENSE)
