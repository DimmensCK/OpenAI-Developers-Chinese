<p align="center"><strong>简体中文</strong> · <a href="README.en.md">English</a></p>

<h1 align="center">OpenAI Developers 中文学习库</h1>

<p align="center">用中文读开发文档，把第一次 API 调用变成一个能跑的小项目。</p>

<p align="center">
  <strong><a href="https://developers-chinese.dimmensck.chatgpt.site/">打开网页版</a></strong>
  &nbsp; · &nbsp;
  <a href="https://github.com/DimmensCK/OpenAI-Developers-Chinese/releases/download/v8.2.0/OpenAI-Developers-Chinese-v8.2.0-Windows.zip">下载完整 Windows 学习库</a>
  &nbsp; · &nbsp;
  <a href="#功能图解">浏览功能图解</a>
  &nbsp; · &nbsp;
  <a href="#想放在电脑里三步开始">查看使用步骤</a>
</p>

这套个人整理的学习库收录 **1,744 篇可读中文文档**和 **1,262 个术语词条**，覆盖 API 指南与参考、模型、工具调用、智能体、Codex，以及 OpenAI Developers 发布的开发者学习资源。刚接触 API，可以从快速入门跑通一次请求。已经在做项目，可以带着一个参数名、术语或报错进来查找。

<p align="center">
  <a href="https://developers-chinese.dimmensck.chatgpt.site/"><img src="docs/desktop-home.png" alt="Developers V8.2 深色桌面首页。图中显示文档与术语数量，以及阅读、词汇表和进度入口。点击图片打开在线学习库。"></a>
</p>

<p align="center"><strong><a href="https://developers-chinese.dimmensck.chatgpt.site/">进入 Developers 中文学习库</a></strong></p>

<p align="center"><a href="https://github.com/DimmensCK/OpenAI-Developers-Chinese/releases/tag/v8.2.0">发布 v8.2.0</a> · <a href="docs/CHANGELOG.md">更新记录</a> · <a href="https://github.com/DimmensCK/OpenAI-Developers-Chinese/actions/workflows/validate.yml">仓库校验记录</a> · <a href="docs/USAGE.md">使用与排障</a></p>

非官方中文译本 · 官网资料快照 **2026-12-02** · 网页版与 Windows 离线版均为 **V8.2**

> 翻译与词汇整理借助 AI，逐篇独立人工审校尚未覆盖全库。代码、参数名和模型 ID 保留原样。遇到价格、权限、接口行为或其他会变化的信息，请通过文章顶部的「官方原文」核对。[来源与内容权利](docs/SOURCES.md)

<a id="features"></a>

[![仓库文件检查](https://github.com/DimmensCK/OpenAI-Developers-Chinese/actions/workflows/validate.yml/badge.svg?branch=main)](https://github.com/DimmensCK/OpenAI-Developers-Chinese/actions/workflows/validate.yml)

## 功能图解

以下为 V8.2 界面的实际截图。前七节用桌面视图展示具体操作。移动阅读一节单列三张同尺寸长屏截图，展示浅色与深色两种界面。阅读记录图中的已读项目来自操作演示。[截图说明](docs/SCREENSHOTS.md)

### 01 · 按主题找文档，再缩小范围

从「文档」进入完整目录，左侧可按主题和路径展开，例如 API 开发指南、API 参考、Codex 或 Cookbook。点击目录节点，右侧只显示这个范围里的页面；列表接近底部时会载入下一批。已经知道几个关键词，可以在范围内继续筛选标题与路径，减少逐页翻找。

想安排阅读顺序，可以用已读、未读和来源不可用状态筛选。同一个目录节点和标题筛选状态会写进网址，便于留作书签或分享给同学。比如先打开 API 指南，再输入「函数调用」，即可在当前范围找教程；要查某个字段的类型，再去 API 参考。

<p align="center"><img src="docs/desktop-docs.png" width="900" alt="桌面文档列表。左侧是可展开的主题目录，右侧提供标题、目录和已读状态筛选。"></p>

[打开文档目录](https://developers-chinese.dimmensck.chatgpt.site/#/docs)

### 02 · 记得标题或正文片段，就能开始搜索

点击顶栏的搜索按钮，或者按 Ctrl+K（Mac 为 ⌘K）。搜索先查标题、目录路径和简介，可以输入中文关键词或英文技术名称。知道要找哪篇时，从标题结果进入最快。只记得段落中的一句话时，勾选「搜索正文」，再点击「搜索正文」按钮。在线版会在这一刻按需载入正文索引。

图中用「工具调用」启动正文检索，结果展示文档标题、分组和正文预览。打开文档后，可按 Ctrl+F 或 ⌘F 在已显示的正文里定位；折叠的章节需要先展开。术语释义有独立的「词汇表」入口，可同时查英文名称和中文解释。

<p align="center"><img src="docs/desktop-search.png" width="900" alt="深色桌面宽屏搜索界面，展示搜索输入、正文搜索选项、结果标题和正文预览。"></p>

### 03 · 用本页目录读长文，再回到需要的地方

桌面阅读页左侧保留所属目录，中间显示中文正文，右侧提供本页分节和本篇关联词汇。从接口概览跳到示例、参数解释或返回格式，只需要点击对应节标题。章节链接会定位到文内位置，方便回到当前的阅读重点。

代码块可以复制，表格过宽时可以在表格内横向滚动。阅读完一个条目后，可继续打开前一篇或后一篇。初次接触 OpenAI API 时，可以先从「开发者快速入门」读设置和第一次请求，再去参考文档对照实际的输入与输出。

<p align="center"><img src="docs/desktop-reading.png" width="900" alt="深色桌面文章阅读页，正文两侧为文档目录、本页分节和关联词汇。"></p>

[阅读《开发者快速入门》](https://developers-chinese.dimmensck.chatgpt.site/#/doc/65eaacd1065ee9a5) · [查看 Responses 创建接口](https://developers-chinese.dimmensck.chatgpt.site/#/doc/3e06c2ae2ed3ed9a)

### 04 · 核对官方出处，识别历史译文

标题下方显示来源日期、「官方原文」与版本标记。读到拿不准的模型能力、接口参数、代码细节或价格时，从文章直接打开对应的官方网页核对。离线时可以阅读已保存的中文正文及随文示例，打开官方网页需要网络。

这个版本保留了一批旧版译文，便于找回曾读过的资料。它们会显示「历史快照」和各自的来源日期。部分页面只保留「官方来源不可用」记录，方便知道为什么在目录里能看到条目、打开后却没有正文。

<p align="center"><img src="docs/desktop-source.png" width="900" alt="桌面阅读页中的版本与来源标识、快照日期和官方原文入口。"></p>

[了解内容范围和出处](docs/SOURCES.md)

### 05 · 1,262 个中英术语，可以搜，也可以按分类逛

「词汇表」把 API 开发、工具调用、模型评估等主题分组。可以从分类大纲直接跳到一组概念，也可以输入中文解释或英文术语缩小范围。词条结果会连续显示，适合沿着一个主题浏览。

打开词条后，可看较完整的简明解释、适用时的示例和关联文档。读文章遇到某个概念，也可从「本文词汇」跳进词条，再沿关联文章补充背景。关联由来源及关键词整理，部分条目仍需复核。

<p align="center"><img src="docs/desktop-glossary.png" width="900" alt="深色桌面词汇表，左侧是分类，右侧显示 Function calling 的查询结果。"></p>

[打开词汇表](https://developers-chinese.dimmensck.chatgpt.site/#/glossary)

### 06 · 标记已读，让下一次阅读有地方接上

在文章顶部点击「标为已读」，也可以从目录列表快速切换已读状态。打开文章后，首页和「阅读进度」会显示最近访问的文档。想复习时，可以在目录筛出已读页面，或从最近阅读重新打开。

阅读进度和偏好按浏览器与站点地址保存在本地。换浏览器、换设备、换端口，或在网页版与离线版之间切换时，先导出 JSON，再到另一端导入；有效的已读与最近阅读记录会合并。首页可接回最近读过的文档；需要恢复到文章的某一节时，可另存该章节链接。清理浏览器数据前记得备份。无痕窗口关闭后可能丢失记录。

<p align="center"><img src="docs/desktop-progress.png" width="900" alt="深色桌面阅读进度页，显示已读数量、最近阅读以及导出和导入控制。"></p>

[打开阅读进度](https://developers-chinese.dimmensck.chatgpt.site/#/progress)

### 07 · 深浅主题与阅读密度，按自己的习惯调整

顶栏可以在深色和浅色之间快速切换。打开「阅读设置」还可跟随系统主题，并在舒适与紧凑两种阅读密度间选择。在白天、暗环境和小窗口之间切换时，可以使用同一份资料和阅读记录。

下图是浅色桌面首页，可与页首的深色首页对照。下一节也展示了两种主题在手机上的效果。

<p align="center"><img src="docs/desktop-home-light.png" width="900" alt="与页首深色界面对照的 V8.2 浅色桌面首页。"></p>

### 08 · 在手机上读文章、找文档、查词

手机直接打开网页版，正文按窄屏排版。长文里的「文档目录」和「本页目录与词汇」可直接打开导航；从目录选择章节后即可继续阅读。宽表和代码保留横向滚动，手机端仍可使用标题检索、正文搜索与已读标记。

三张截图均取自 **390 × 844 CSS 像素**的同一长屏手机浏览器视口，每张都可点击查看原图。从左到右分别展示**浅色文章正文、深色文档目录、深色词汇表**。移动设备可优先用在线站点，完整离线启动包适用于 Windows。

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

1. 打开 [v8.2.0 发布页](https://github.com/DimmensCK/OpenAI-Developers-Chinese/releases/tag/v8.2.0)，在 Assets 下载 [OpenAI-Developers-Chinese-v8.2.0-Windows.zip](https://github.com/DimmensCK/OpenAI-Developers-Chinese/releases/download/v8.2.0/OpenAI-Developers-Chinese-v8.2.0-Windows.zip)。旁边的 SHA256SUMS.txt 可用来核对下载件。
2. 将整个 ZIP 解压到普通文件夹。保持「开始学习.cmd」和「网站文件」同层，资料文件位于「网站文件/content.zip」。
3. 在 Windows 10 / 11 双击「开始学习.cmd」，浏览器会打开本地阅读器。启动器调用系统自带的 Windows PowerShell 5.1，通常使用本机回环地址 127.0.0.1:18119。端口占用时，会试下一个可用端口。

<p align="center"><img src="docs/desktop-offline.png" width="900" alt="从 Windows 完整离线包启动后的桌面阅读器。"></p>

GitHub 自动生成的 Source code (zip) 和 Source code (tar.gz) 提供源码和说明。上面带 Windows 后缀的附件包含完整学习资料，解压后即可运行。[使用与排障](docs/USAGE.md) · [阅读器说明](网站文件/README.md)

### 在线和下载版，怎么选？

| | 网页版 | Windows 下载版 |
| --- | --- | --- |
| 入口 | [打开网站](https://developers-chinese.dimmensck.chatgpt.site/)，电脑与手机都可用 | 解压完整包，双击「开始学习.cmd」 |
| 阅读器 | V8.2，按浏览器宽度调整布局 | V8.2，浏览器访问本机服务 |
| 内容 | 2026-12-02 官网快照与保留的历史译文 | 同一份正文与词汇数据 |
| 网络 | 首次访问和载入内容需要网络 | 已保存的正文、目录、词汇、全文搜索、阅读进度可离线 |
| 阅读记录 | 保存在当前浏览器和站点地址 | 保存在当前浏览器和本机地址 |
| 官方原文与外部资源 | 通过原文链接访问 | 访问原文、外链和部分媒体需要联网 |

两边的阅读进度可通过导出、导入 JSON 来迁移。以 Mac 或 Linux 阅读，直接使用网页版即可。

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

本库以 OpenAI Developers 资料为范围。文章保留对应的官方来源地址，历史版本标注来源日期。官网后续的改动以官网为准。当前仓库的项目说明提供中英文两版，阅读器、译文与操作界面以中文为主。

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

检查下载的是 Release 里的 Windows 完整 ZIP，并确认已经全部解压。启动器和「网站文件」应保留在同一层，「网站文件/content.zip」应存在。用启动器显示的本机地址访问。若端口被占用，启动器可能会选择另一端口。仍有问题可查阅[使用与排障](docs/USAGE.md)，并在 Issue 附上 Windows 版本、浏览器和完整错误提示。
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

发现错译、失效来源或阅读器问题，欢迎 [提交 Issue](https://github.com/DimmensCK/OpenAI-Developers-Chinese/issues)。文档问题请附标题、官方链接和具体段落；界面问题请写明设备、浏览器、访问的地址和复现步骤。附截图时请遮住密钥和私人数据。[贡献指南](CONTRIBUTING.md)

维护源码时，可用 Node.js 22 运行 <code>node scripts/validate.mjs</code>。仓库自动检查会核对阅读器文件、文档内链接和图片。想核对完整下载件，可使用发布页随附的 SHA-256 文件。[查看自动检查](https://github.com/DimmensCK/OpenAI-Developers-Chinese/actions/workflows/validate.yml)

感谢 [OpenAI Developers](https://developers.openai.com/) 提供原始开发者文档与示例。本库由 [DimmensCK](https://github.com/DimmensCK) 整理，项目、译文与 OpenAI 无隶属或官方背书关系。文档、示例、媒体、产品名和商标权利归各自权利人。有关署名、上游权利或内容更正的方式见[来源与内容权利](docs/SOURCES.md)。
