# Userscripts

面向 [Speedtest](https://www.speedtest.net/) 和 [YouTube](https://www.youtube.com/) 的 Tampermonkey 用户脚本集合。各脚本独立维护安装地址和版本。

## 脚本概览

| 脚本 | 核心功能 | 当前版本 | 资源 |
| :--- | :--- | :--- | :--- |
| [**Speedtest Pure**](#speedtest-pure) | 精简测速页面 · 单连接模式 · 页面 IP 遮挡 | `1.0.2` | [安装](https://raw.githubusercontent.com/haoch1/userscripts/main/scripts/speedtest-pure.user.js) · [源码](./scripts/speedtest-pure.user.js) |
| [**YouTube Plus**](#youtube-plus) | 播放与评论设置 · 统计快捷开关 · MB/s 网速换算 | `2.2.0` | [安装](https://raw.githubusercontent.com/haoch1/userscripts/main/scripts/youtube-plus.user.js) · [源码](./scripts/youtube-plus.user.js) |

## Speedtest Pure

提供测速界面精简、单连接模式默认配置及页面 IP 地址遮挡功能。

- **界面精简**：隐藏广告、推广及非测速内容，保留测速功能、顶部导航、语言选择和下载菜单。
- **单连接测速**：测速页面初始化时默认选择单连接模式。
- **IP 遮挡**：在测速准备、执行及结果页面保留 IPv4 地址的前两段与 IPv6 地址的前三组，其余部分以 `*` 遮挡。点击地址切换完整显示与遮挡状态，悬停显示操作提示。
- **语言适配**：支持 Speedtest 中文及其他语言版本的页面。

> IP 遮挡仅作用于页面显示，不影响网站获取的公网 IP 地址及测速结果。

## YouTube Plus

提供最高可用画质、详细统计信息（Stats for nerds）及评论强制简体中文翻译的自动启用设置，以及统计面板快捷开关和连接速度单位换算功能。

- **适用范围**：支持普通视频、直播及站内切换视频。
- **功能设置**：Tampermonkey 插件菜单提供“自动最高画质”“自动详细统计信息”和“自动翻译评论”三项开关，使用 `✅` / `❌` 及“开启” / “关闭”标识状态。各项功能均默认启用，点击对应菜单项独立切换；设置保存在脚本存储中，刷新页面后继续生效。
- **画质选择**：在新视频的画质列表就绪后选择最高可用画质；保留当前视频播放期间的手动画质调整。
- **统计显示**：启用自动显示后，在新视频加载时打开统计面板；手动关闭后，当前视频内保持关闭。
- **评论翻译**：支持主评论区及侧边评论面板，统一强制翻译为简体中文（`zh-CN`）。自动识别评论语言，已是简体中文及纯表情、数字、链接等内容的评论直接跳过，避免简体中文被误翻为繁体；带原生翻译按钮的非简体评论自动触发并改写目标语言为简体中文，未提供原生按钮的繁体中文及外语评论自动调用 YouTube 同源接口补译并支持“查看原文”切换。手动查看原文后，同一视频内不再重复翻译该评论。
- **网速换算**：原生统计面板的 Kbps 数值更新时，同步显示 MB/s 换算值，保留两位小数。
- **快捷开关**：通过视频右上角按钮打开或关闭统计面板；离开当前视频时，关闭由脚本打开的面板。
- **控件同步**：快捷按钮随播放器进度条及播放控件同步隐藏或显示。

## 安装与更新

1. 在浏览器中安装并启用 [Tampermonkey](https://www.tampermonkey.net/)。
2. 访问脚本概览中的 **安装** 链接，在 Tampermonkey 中确认安装。
3. 访问对应网站，脚本按匹配规则自动执行。

各脚本的 `@updateURL` 和 `@downloadURL` 均指向本仓库。Tampermonkey 根据更新检查配置获取后续版本。安装链接显示源码时，可通过 Tampermonkey 的 URL 导入功能安装。

## 项目信息

源代码位于 [`scripts/`](./scripts/)。问题报告与功能建议通过 [GitHub Issues](https://github.com/haoch1/userscripts/issues) 提交。项目采用 [MIT License](./LICENSE)。
