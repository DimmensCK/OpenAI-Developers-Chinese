<p align="center"><strong>简体中文</strong> · <a href="README.en.md">English</a></p>

<h1 align="center">OpenAI Developers 中文学习库</h1>

<p align="center">用中文读开发文档，从第一次 API 调用到查阅接口细节。</p>

<p align="center">
  <strong><a href="https://developers-chinese.dimmensck.chatgpt.site/">打开网页版</a></strong>
  &nbsp; · &nbsp;
  <a href="https://github.com/DimmensCK/OpenAI-Developers-Chinese/releases/latest">下载完整 Windows 学习库</a>
  &nbsp; · &nbsp;
  <a href="#features">浏览功能图解</a>
</p>

这套学习库收录 **1,744 篇可读中文文档**和 **1,262 个术语词条**，覆盖开发者快速入门、API 指南与参考、Codex、工具调用和智能体等主题。可以按目录循序学习，也可以带着一个参数名、术语或报错去查正文。

<p align="center">
  <a href="https://developers-chinese.dimmensck.chatgpt.site/"><img src="docs/desktop-home.png" alt="Developers V8.2 深色首页，显示文档与词汇数量、阅读入口和最近阅读。点击图片打开在线学习库。"></a>
</p>

<p align="center"><strong><a href="https://developers-chinese.dimmensck.chatgpt.site/">进入 Developers 中文学习库</a></strong></p>

非官方中文译本 · 官网资料快照 **2026-12-02** · 网页版与离线版 **V8.2**

> 本项目由个人整理，译文借助 AI 完成并经持续复核。涉及价格、权限、接口行为或参数细节时，请通过文章上的来源链接核对官方说明。[来源与权利说明](docs/SOURCES.md)

<a id="features"></a>

## 从找资料，到做出一个小项目

下图取自真实 V8.2 界面。手机截图使用触屏模拟视口。

### 01 · 沿目录找文档

从开发者快速入门、API 指南或参考文档切入，展开分组后筛选，或按已读与未读缩小范围。已有具体问题时，可以直接搜索标题。

<p align="center"><img src="docs/desktop-docs.png" alt="桌面文档目录及分组列表"></p>

[打开文档目录](https://developers-chinese.dimmensck.chatgpt.site/#/docs)

### 02 · 从关键词找到正文

知道文章名时先搜标题与目录。只记得文中一句话时，勾选「搜索正文」再执行搜索。中文关键词与英文技术名称都可用于查找。

<p align="center"><img src="docs/mobile-search.png" width="300" alt="手机上的搜索面板和匹配结果"></p>

### 03 · 借助章节目录读长文

用本页目录直达需要的小节，用关联词汇查概念。长表格可以横向滚动，代码示例有复制入口，方便边读边试。

<p align="center"><img src="docs/desktop-reading.png" alt="桌面文档正文和章节阅读界面"></p>

[读一篇《开发者快速入门》](https://developers-chinese.dimmensck.chatgpt.site/#/doc/65eaacd1065ee9a5)

### 04 · 回到官方出处核对

文章保留官方来源链接。中文译文适合先读懂大意，接口参数、代码示例和随时间变化的信息可以回到官方原文确认。离线包中的阅读器提供中文正文，核对官方网页需要联网。

### 05 · 1,262 个词条随手查

遇到陌生术语时按中英文名称查找，也可以按分类浏览，再从词条返回相关文章。

[打开词汇表](https://developers-chinese.dimmensck.chatgpt.site/#/glossary)

### 06 · 保留自己的阅读进度

读完标为已读，下次从最近阅读接上。同一个浏览器可以继续使用已保存的进度。换设备、浏览器或从网页切换到本地版时，可以导出 JSON 并导入。

[打开阅读进度](https://developers-chinese.dimmensck.chatgpt.site/#/progress)

### 07 · 切换浅色或深色

使用顶栏的主题切换，在明亮环境用浅色，夜间阅读可切到深色。

### 08 · 用手机继续读

手机端保留文档目录、搜索和章节跳转。读到长文中间也能打开本页目录与关联词汇。

<p align="center">
  <img src="docs/mobile-home.png" width="220" alt="手机首页">&nbsp;
  <img src="docs/mobile-reading.png" width="220" alt="手机文章正文">&nbsp;
  <img src="docs/mobile-toc.png" width="220" alt="手机文章的章节目录">
</p>

<a id="start"></a>

## 两种开始方式

| 方式 | 如何开始 |
| --- | --- |
| 网页版 | [打开在线学习库](https://developers-chinese.dimmensck.chatgpt.site/)，电脑或手机浏览器均可。 |
| Windows 离线版 | 到 [Releases](https://github.com/DimmensCK/OpenAI-Developers-Chinese/releases/latest) 下载 `OpenAI-Developers-Chinese-v8.2.0-Windows.zip`，完整解压后双击 `开始学习.cmd`。 |

Windows 启动器使用系统自带的 Windows PowerShell 5.1，启动只监听本机的阅读服务。请保持 `开始学习.cmd` 和 `网站文件/` 的相对位置。完整离线包可阅读正文、搜索、查词和保存进度，访问官网与部分外部资源时仍需联网。

GitHub 自动生成的 `Source code (zip)` / `Source code (tar.gz)` 提供阅读器源码。完整资料包随 Release 附件提供，直接运行请下载带 `-Windows.zip` 后缀的附件。

[使用与排障](docs/USAGE.md) · [阅读器说明](网站文件/README.md)

## 内容范围

| 内容 | V8.2 |
| --- | ---: |
| 本次官网快照中的中文文档 | 1,576 篇 |
| 保留的可读历史译文 | 168 篇 |
| 可读中文文档合计 | 1,744 篇 |
| 词汇解释 | 1,262 条 |

官网快照冻结于 **2026-12-02**。历史译文有来源日期标记。GitHub 项目说明有中英文两版，阅读器以中文为主。

## 常见问题

**要先创建 API 密钥才能读吗？** 阅读器无需登录或 API 密钥。实际调用 OpenAI API 时，按官方快速入门完成所需配置。

**阅读记录会自动同步到手机吗？** 记录保存在当前浏览器。打开「阅读进度」即可导出或导入备份。

**想跟着上手，先看哪篇？** 从[开发者快速入门](https://developers-chinese.dimmensck.chatgpt.site/#/doc/65eaacd1065ee9a5)跑通第一次请求，随后尝试结构化输出或工具调用，遇到具体字段再查 API 参考。

## 反馈与参与

欢迎为错译、失效来源或阅读器问题提交 Issue。提供文档标题、来源 URL、原句或复现步骤即可，请勿附上密钥和私人数据。

[贡献指南](CONTRIBUTING.md) · [来源与权利说明](docs/SOURCES.md)

