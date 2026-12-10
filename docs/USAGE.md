# 使用说明 · User guide

**简体中文** · [English](#english)

## 简体中文

### 在线阅读

[打开 Developers 中文学习文档](https://developers-chinese.dimmensck.chatgpt.site/)。电脑和手机都可以浏览目录、文章和词汇表。顶部搜索默认先查标题、目录路径与简介。只记得正文片段时，勾选「搜索正文」再点搜索。手机打开长文后，可以用「本页目录与词汇」跳到对应章节。

### Windows 离线阅读

1. 在 [GitHub Release](https://github.com/DimmensCK/OpenAI-Developers-Chinese/releases/latest) 的 Assets 下载 **OpenAI-Developers-Chinese-v8.2.0-Windows.zip**。
2. 完整解压到普通文件夹。解压后保持「开始学习.cmd」与「网站文件」同层，并保留「网站文件/content.zip」。
3. 在 Windows 10 或 11 双击「开始学习.cmd」。启动器使用系统自带的 Windows PowerShell 5.1，在本机回环地址启动阅读器。默认地址为 http://127.0.0.1:18119/。如果端口已被占用，会尝试选择下一个可用端口。

GitHub 自动生成的 **Source code (zip)** 用于下载阅读器源码和项目说明。离线阅读请选上面的 **Windows.zip** 完整附件，里面包含资料包。

已保存的文章、目录、词汇表、全文搜索和阅读进度可离线用。打开官方原文、外站链接或部分外部媒体时需要联网。

### 阅读记录和迁移

读完文章可标记「已读」，首页的「最近阅读」可以重新打开近期文章。阅读记录和显示偏好保存在当前浏览器和站点地址。最近阅读会重新打开文章。切换浏览器配置、清除站点数据或使用无痕模式，会影响记录能否保留。换浏览器、设备、端口，或在线版和离线版切换时，先在原入口的「阅读进度」导出 JSON，再在目标入口导入。

### 导出静态网页

完整 Windows 包包含「网站文件/导出网页版.ps1」。请从包的根目录运行以下命令。输出目录需要尚未创建，且位于工程外、父目录已存在。生成的文件用于通过 HTTP 或 HTTPS 托管。

```powershell
$target = Join-Path ([Environment]::GetFolderPath('Desktop')) 'Developers-web-V8.2'
powershell.exe -NoLogo -NoProfile -ExecutionPolicy Bypass -File '.\网站文件\导出网页版.ps1' -OutputPath $target
```

## English

### Read online

[Open the Developers Chinese reader](https://developers-chinese.dimmensck.chatgpt.site/). The directory, articles, and glossary work in desktop and mobile browsers. Search starts with titles, directory paths, and summaries. To find a phrase from an article, select 「搜索正文」 (Search full text), then start the search. On mobile, 「本页目录与词汇」 opens the table of contents and glossary for the current article.

### Read offline on Windows

1. Open the [GitHub release](https://github.com/DimmensCK/OpenAI-Developers-Chinese/releases/latest) and download **OpenAI-Developers-Chinese-v8.2.0-Windows.zip** under Assets.
2. Extract the whole archive. Keep the 「开始学习.cmd」 launcher next to the 「网站文件」 folder, with the data archive at 「网站文件/content.zip」.
3. Double-click 「开始学习.cmd」 on Windows 10 or 11. The launcher uses the Windows PowerShell 5.1 included with Windows and starts a loopback-only reader. The default address is http://127.0.0.1:18119/. If the port is in use, the launcher tries the next available port.

GitHub's generated **Source code (zip)** contains the reader source and project documentation. For offline reading, choose the full **Windows.zip** attachment with the study data.

Saved articles, navigation, the glossary, full-text search, and reading progress are available offline. Official source pages, external links, and some external media still require a connection.

### Reading progress and migration

Mark articles as read and reopen recent articles from the home page. Reading progress and display preferences are stored by browser profile and site address. Recent reading reopens the article. Private browsing or clearing site data can remove saved progress. To switch between the web and download editions or move to another browser, device, or port, export a JSON backup from 「阅读进度」 (Reading progress) and import it at the destination.

### Export a static website

The full Windows package includes 「网站文件/导出网页版.ps1」. From the package root, run the PowerShell command above. Use a new output folder outside the package with an existing parent directory, then serve the exported files over HTTP or HTTPS.
