<p align="center"><strong>简体中文</strong> · <a href="README.en.md">English</a></p>

<h1 align="center">OpenAI Developers 中文学习库</h1>

<p align="center">用中文读 OpenAI API 指南和参考文档。</p>

<p align="center">
  <strong><a href="https://developers-chinese.dimmensck.chatgpt.site/">打开网页版</a></strong>
  &nbsp; · &nbsp;
  <a href="https://github.com/DimmensCK/OpenAI-Developers-Chinese/releases/download/v8.2.0/OpenAI-Developers-Chinese-v8.2.0-Windows.zip">下载完整 Windows 学习库</a>
  &nbsp; · &nbsp;
  <a href="#功能图解">浏览功能图解</a>
  &nbsp; · &nbsp;
  <a href="#想放在电脑里三步开始">查看使用步骤</a>
</p>

这是个人整理的 OpenAI Developers 中文学习库，收录 **1,744 篇可读中文文档**和 **1,262 个术语词条**。除了 API 指南和参考文档，还有模型、工具调用、智能体、Codex 和开发者教程。第一次用 OpenAI API，可以先跟着快速入门发出一条请求。已经在写代码，直接搜手头的参数名或报错。

<p align="center">
  <a href="https://developers-chinese.dimmensck.chatgpt.site/"><img src="docs/desktop-home-compact.png" width="100%" alt="Developers V8.2 深色桌面首页。图中显示文档与术语数量，以及阅读、词汇表和进度入口。点击图片打开在线学习库。"></a>
</p>

<p align="center"><strong><a href="https://developers-chinese.dimmensck.chatgpt.site/">进入 Developers 中文学习库</a></strong></p>

<p align="center"><a href="https://github.com/DimmensCK/OpenAI-Developers-Chinese/releases/tag/v8.2.0">发布 v8.2.0</a> · <a href="docs/CHANGELOG.md">更新记录</a> · <a href="https://github.com/DimmensCK/OpenAI-Developers-Chinese/actions/workflows/validate.yml">仓库校验记录</a> · <a href="docs/USAGE.md">使用与排障</a></p>

非官方中文译本 · 官网资料快照 **2026-12-02** · 网页版与 Windows 离线版均为 **V8.2**

> 翻译和术语整理有 AI 辅助，仍有文章未经独立人工审校。代码、参数名和模型 ID 保留原文。查价格、权限或接口行为时，请打开文章顶部的「官方原文」核对。[来源与内容权利](docs/SOURCES.md)

<a id="features"></a>

[![仓库文件检查](https://github.com/DimmensCK/OpenAI-Developers-Chinese/actions/workflows/validate.yml/badge.svg?branch=main)](https://github.com/DimmensCK/OpenAI-Developers-Chinese/actions/workflows/validate.yml)

## 功能图解

截图来自 V8.2。阅读进度截图中的记录为演示数据。[截图说明](docs/SCREENSHOTS.md)

### 01 · 按主题找文档，再缩小范围

打开「文档」，左侧按主题和原站路径展开。点开 API 开发指南、API 参考、Codex 或 Cookbook 中的一项，右侧只显示该目录下的条目。滚动到底部附近会加载下一批，也可以直接用关键词筛选标题和路径。

想找还没读的教程，可以先打开 API 开发指南，输入「函数调用」，再筛选未读。已读文档和来源不可用的条目也能单独筛出。目录节点和标题关键词会写进网址，适合存成书签或发给别人。要查字段类型，可以切到 API 参考。

<p align="center"><img src="docs/desktop-docs.png" width="900" alt="桌面文档列表。左侧是可展开的主题目录，右侧提供标题、目录和已读状态筛选。"></p>

[打开文档目录](https://developers-chinese.dimmensck.chatgpt.site/#/docs)

### 02 · 记得标题或正文片段，就能开始搜索

点顶栏的搜索按钮，或按 Ctrl+K（Mac 为 ⌘K）。默认查标题、目录路径和简介，中英文关键词都能搜。只记得正文里的一句话时，勾选「搜索正文」，再点同名按钮。在线版会在这时加载正文索引。

截图里搜的是「工具调用」。结果会列出文章标题、分组和正文预览。打开一篇后，按 Ctrl+F 或 ⌘F 可以查当前已显示的正文。要查折叠段落，先展开对应章节。找术语解释时，到「词汇表」里搜英文名称或中文解释。

<p align="center"><img src="docs/desktop-search.png" width="900" alt="深色桌面宽屏搜索界面，展示搜索输入、正文搜索选项、结果标题和正文预览。"></p>

### 03 · 用本页目录读长文，再回到需要的地方

电脑上读文章时，左边是文档目录，右边是本页目录和关联词汇。想从接口概览跳到示例或参数表，点右侧相应的小节即可。以后还要回到这一节，可以收藏跳转后的网址。

想试一段代码，可以用代码块的复制按钮。宽表格在表格内横向滚动，读完可从文末打开前一篇或后一篇。下面两篇适合一起看，先按快速入门发出请求，再查参考页里的请求字段和返回格式。

<p align="center"><img src="docs/desktop-reading.png" width="900" alt="深色桌面文章阅读页，正文两侧为文档目录、本页分节和关联词汇。"></p>

[阅读《开发者快速入门》](https://developers-chinese.dimmensck.chatgpt.site/#/doc/65eaacd1065ee9a5) · [查看 Responses 创建接口](https://developers-chinese.dimmensck.chatgpt.site/#/doc/3e06c2ae2ed3ed9a)

### 04 · 核对官方出处，识别历史译文

看看标题下的日期和版本标记，再点「官方原文」就能打开来源页。接口参数、模型能力和价格可能随时变动，查证时请以官网为准。离线可读已保存的中文正文和随文示例，打开官网需要网络。

旧译文会标为「历史快照」，并保留各自的来源日期。目录里还会看到一些标有「官方来源不可用」的条目，打开后只有来源状态，没有正文。

<p align="center"><img src="docs/desktop-source.png" width="900" alt="桌面阅读页中的版本与来源标识、快照日期和官方原文入口。"></p>

[了解内容范围和出处](docs/SOURCES.md)

### 05 · 1,262 个中英术语，可以搜，也可以按分类逛

在「词汇表」里输入英文术语或中文解释的一部分，例如截图中的 Function calling。也可以从分类列表跳到 API 开发、工具调用或模型评估，词条会在一页里依次列出。

点开词条可读完整解释。有些条目还有示例或关联文章。读文档遇到陌生概念，也可以从「本文词汇」直接进入。关联文章按来源和关键词整理，部分结果仍需复核。

<p align="center"><img src="docs/desktop-glossary.png" width="900" alt="深色桌面词汇表，左侧是分类，右侧显示 Function calling 的查询结果。"></p>

[打开词汇表](https://developers-chinese.dimmensck.chatgpt.site/#/glossary)

### 06 · 标记已读，让下一次阅读有地方接上

读完一篇，可以在标题下点「标为已读」，也可以在文档目录里切换。首页和「阅读进度」都能重新打开最近读过的文章。需要回到某个小节，就收藏该小节的网址。

阅读记录和显示偏好保存在当前浏览器和站点地址。换设备、浏览器或离线端口前，在「阅读进度」导出 JSON，再到新入口导入。有效的已读与最近阅读记录会合并。网页版和离线版之间也用这个办法。清除浏览器数据前记得备份，无痕窗口关闭后也可能丢失记录。

<p align="center"><img src="docs/desktop-progress.png" width="900" alt="深色桌面阅读进度页，显示已读数量、最近阅读以及导出和导入控制。"></p>

[打开阅读进度](https://developers-chinese.dimmensck.chatgpt.site/#/progress)

### 07 · 深浅主题与阅读密度，按自己的习惯调整

点顶栏的主题按钮可以切换深色和浅色。在「阅读设置」里也可选「跟随系统」，或者在舒适、紧凑两种排版间切换。主题和密度只改变显示方式，同一入口的阅读记录可以继续用。

<p align="center"><img src="docs/desktop-home-light-compact.png" width="100%" alt="与页首深色界面对照的 V8.2 浅色桌面首页。"></p>

### 08 · 在手机上读文章、找文档、查词

手机浏览器可以直接打开网页版。长文顶部的「文档目录」用来换文章，「本页目录与词汇」用来跳章节或查词。宽表格和代码可以横向滑动，标题检索、正文搜索和已读标记在手机上也能用。

三张图使用同一个 390 × 844 CSS 像素的手机视口，点图可看原尺寸。快速入门正文使用浅色，API 开发指南目录和 Function calling 查询结果使用深色。

<table>
  <thead>
    <tr><th width="33%">阅读文章</th><th width="33%">查找文档</th><th width="33%">查询术语</th></tr>
  </thead>
  <tbody>
    <tr>
      <td width="33%" valign="top"><img src="docs/mobile-reading-light.png" width="100%" alt="浅色长屏手机版，显示文章正文和章节导航。"></td>
      <td width="33%" valign="top"><img src="docs/mobile-directory.png" width="100%" alt="同尺寸深色长屏手机版，显示文档列表和筛选入口。"></td>
      <td width="33%" valign="top"><img src="docs/mobile-glossary.png" width="100%" alt="同尺寸深色长屏手机版，显示 Function calling 的查询结果。"></td>
    </tr>
  </tbody>
</table>

[在手机上打开学习库](https://developers-chinese.dimmensck.chatgpt.site/)

<a id="start"></a>

## 想放在电脑里？三步开始

1. 打开 [v8.2.0 发布页](https://github.com/DimmensCK/OpenAI-Developers-Chinese/releases/tag/v8.2.0)，在 Assets（资源）里下载 [OpenAI-Developers-Chinese-v8.2.0-Windows.zip](https://github.com/DimmensCK/OpenAI-Developers-Chinese/releases/download/v8.2.0/OpenAI-Developers-Chinese-v8.2.0-Windows.zip)。GitHub 自动生成的 `Source code (zip)`、`Source code (tar.gz)` 和仓库的 `Code → Download ZIP` 都是源码和说明。资料在带 `Windows.zip` 后缀的附件里。
2. 在文件资源管理器中右键点 ZIP，选「全部解压」。进入解压后的文件夹，确认 `开始学习.cmd` 和 `网站文件` 文件夹在同一层，`网站文件/content.zip` 保留原样。
3. 在 Windows 10 或 11 双击 `开始学习.cmd`。它用系统自带的 Windows PowerShell 5.1 启动阅读器并打开默认浏览器。常用地址是 `http://127.0.0.1:18119/`，端口占用时会选择其他可用端口。

<p align="center"><img src="docs/desktop-offline-light.png" width="100%" alt="Windows 上通过完整离线包打开的 V8.2 浅色阅读器首页。"></p>

上图是从 Windows 完整离线包启动后的浅色首页。资料在本机，断网也能搜索和阅读。需要校验下载件时，可使用发布页上的 `SHA256SUMS.txt`。[使用与排障](docs/USAGE.md) · [阅读器说明](网站文件/README.md)

### 在线和下载版，怎么选？

| | 网页版 | Windows 下载版 |
| --- | --- | --- |
| 入口 | [打开网站](https://developers-chinese.dimmensck.chatgpt.site/)，电脑与手机都可用 | 解压完整包，双击「开始学习.cmd」 |
| 阅读器 | V8.2，按浏览器宽度调整布局 | V8.2，浏览器访问本机服务 |
| 内容 | 2026-12-02 官网快照与保留的历史译文 | 同一份正文与词汇数据 |
| 网络 | 首次访问和载入内容需要网络 | 已保存的正文、目录、词汇、全文搜索、阅读进度可离线 |
| 阅读记录 | 保存在当前浏览器和站点地址 | 保存在当前浏览器和本机地址 |
| 官方原文与外部资源 | 通过原文链接访问 | 访问原文、外链和部分媒体需要联网 |

Windows 下载包用系统自带的 PowerShell，普通阅读无需另外安装 Node.js 或 Python。Mac 和 Linux 可直接使用网页版。

## 三条入门路线

| 想解决的问题 | 可以这样读 |
| --- | --- |
| 第一次调用 API | [开发者快速入门](https://developers-chinese.dimmensck.chatgpt.site/#/doc/65eaacd1065ee9a5) → [创建模型响应](https://developers-chinese.dimmensck.chatgpt.site/#/doc/3e06c2ae2ed3ed9a)。先跑通一条请求，再对照参考页核对请求字段。 |
| 让模型调用程序 | [函数调用](https://developers-chinese.dimmensck.chatgpt.site/#/doc/5af1d185f3300911) → [Agents API](https://developers-chinese.dimmensck.chatgpt.site/#/doc/15347d13dadec7cd)。从一个简单的工具开始，在自己的项目里验证输入与返回。 |
| 学习 Codex 开发工具 | [Codex 概览](https://developers-chinese.dimmensck.chatgpt.site/#/doc/6d1575ac2bc9b4b8) → [词汇表](https://developers-chinese.dimmensck.chatgpt.site/#/glossary)。先熟悉可以使用的客户端，再按需补读相关概念和开发示例。 |

## 内容范围与更新状态

| 内容 | V8.2 |
| --- | ---: |
| 2026-12-02 官网快照中已保存的中文文档 | 1,576 篇 |
| 保留的可读历史译文 | 168 篇 |
| 可读中文文档合计 | **1,744 篇** |
| 词汇解释 | **1,262 个** |
| 仅保留目录和来源提示的条目 | 23 条，未计入可读正文 |

每篇文章有官方来源链接，历史译文保留各自的快照日期。官网更新后，可沿原文链接查看最新内容。GitHub 的项目说明有中英文两版，阅读器界面和译文以中文为主。

想找 ChatGPT 使用方法、提示设计课程或 OpenAI Learn 的学习资料，可以去同作者的 [OpenAI Learn 中文学习库](https://github.com/DimmensCK/OpenAI-Learn-Chinese)。

## 文件收在哪里

| 路径 | 用途 |
| --- | --- |
| [README.en.md](README.en.md) | 英文项目说明 |
| [docs/](docs/) | 功能截图、使用说明与来源说明 |
| [网站文件/](网站文件/) | V8.2 阅读器源码、Windows 启动辅助脚本和静态导出脚本 |
| [开始学习.cmd](开始学习.cmd) | Windows 完整包中的启动入口，同一份启动源码在仓库中可查 |
| [scripts/validate.mjs](scripts/validate.mjs) | 仓库来源文件、文档链接及图片检查 |
| [CONTRIBUTING.md](CONTRIBUTING.md) | 提交界面问题、译文修订和改进建议的说明 |

要将资料部署到自己的静态服务器，可以在完整 Windows 包的根目录运行「网站文件/导出网页版.ps1」，然后通过 HTTP 或 HTTPS 托管导出的文件。导出目标、命令示例和内容权利范围见[使用说明](docs/USAGE.md)与[来源说明](docs/SOURCES.md)。

## 常见问题

<details>
<summary><strong>双击后提示资料未加载，或者本地地址打不开？</strong></summary>

如果提示缺少资料，先核对下载的是 Windows 完整 ZIP，确认解压后有 `网站文件/content.zip`。如果浏览器没打开，在解压后的文件夹里打开 PowerShell，运行 `& '.\开始学习.cmd'`，再把终端显示的本机地址复制到浏览器。仍打不开时，请在 Issue 里附上 Windows 版本、浏览器和完整错误提示。[使用与排障](docs/USAGE.md)
</details>

<details>
<summary><strong>第一次阅读前，必须先登录或创建 API 密钥吗？</strong></summary>

可以直接打开网站阅读、查询词汇或保存阅读进度。想实际运行 OpenAI API 的示例时，再按官方快速入门设置所需凭据和项目。请把密钥留在自己的运行环境中。
</details>

<details>
<summary><strong>换设备后为什么没看到原来的阅读记录？</strong></summary>

阅读进度存在原浏览器及原站点地址。回到原入口的「阅读进度」导出 JSON，然后在新设备、浏览器或新端口导入。网站和本机阅读器之间也可用这个流程迁移。
</details>

<details>
<summary><strong>文档说法与官网对不上，我应该看哪一版？</strong></summary>

文章顶部的「官方原文」会带你到来源页面。想了解当前 API、模型或价格，以官方网页为准。欢迎附上文章标题、原文链接、句子和建议改法，便于核对具体位置。
</details>

<details>
<summary><strong>我能导出自己的静态阅读站吗？</strong></summary>

下载完整版后可以使用静态导出工具，详细命令见[使用说明](docs/USAGE.md)。如果打算公开托管或再分发，请先查看[来源与内容权利](docs/SOURCES.md)。
</details>

## 一起把它修得更好

发现错译、失效来源或阅读器问题，欢迎 [提交 Issue](https://github.com/DimmensCK/OpenAI-Developers-Chinese/issues)。文档问题请附标题、官方链接和具体段落。界面问题请写明设备、浏览器、访问地址和复现步骤。附截图时请遮住密钥和私人数据。[贡献指南](CONTRIBUTING.md)

维护源码时，可用 Node.js 22 运行 <code>node scripts/validate.mjs</code>。仓库自动检查会核对阅读器文件、文档内链接和图片。想核对完整下载件，可使用发布页随附的 SHA-256 文件。[查看自动检查](https://github.com/DimmensCK/OpenAI-Developers-Chinese/actions/workflows/validate.yml)

[DimmensCK](https://github.com/DimmensCK) 整理并维护此个人项目。原始文档和示例来自 [OpenAI Developers](https://developers.openai.com/)。本项目为非官方译本，无 OpenAI 背书。文档、示例、媒体、产品名和商标的权利归各自权利人。署名或更正事宜见[来源与内容权利](docs/SOURCES.md)。
