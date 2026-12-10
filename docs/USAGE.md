# 使用说明 · User guide

**简体中文** · [English](#english)

## 简体中文

### 在线阅读

电脑和手机都可以直接阅读。顶栏搜索先查标题、目录路径和简介。找正文里的句子时，勾选「搜索正文」，再点同名按钮。手机读长文时，点「本页目录与词汇」可跳到想找的小节。[打开 Developers 中文学习文档](https://developers-chinese.dimmensck.chatgpt.site/)

### Windows 离线阅读

1. 在 [GitHub Release](https://github.com/DimmensCK/OpenAI-Developers-Chinese/releases/latest) 的 Assets（资源）里下载 **OpenAI-Developers-Chinese-v8.2.0-Windows.zip**。这个附件包含学习资料。GitHub 自动生成的 `Source code (zip)` 只含源码与说明。
2. 在文件资源管理器中右键点 ZIP，选「全部解压」。进入解压后的文件夹，保留 `开始学习.cmd` 和 `网站文件` 的相对位置，`网站文件/content.zip` 保持原样。
3. 在 Windows 10 或 11 双击 `开始学习.cmd`。启动器用系统自带的 Windows PowerShell 5.1 在本机运行阅读器，并打开默认浏览器。默认地址是 `http://127.0.0.1:18119/`。该端口占用时会试其他可用端口。

资料解压一次即可。已保存的正文、目录、词汇表、全文搜索和阅读进度可以离线使用。官方原文、外站链接和部分外部媒体需要联网。

### 启动与校验

双击后浏览器没弹出时，在解压后的文件夹里打开 PowerShell。确认当前文件夹里能看到 `开始学习.cmd`，然后运行下面的命令。终端会保留本次实际使用的本机地址，把它复制到浏览器即可。如果提示找不到 `网站文件/content.zip`，请重新确认已下载并解压 Windows 完整附件。

```powershell
& '.\开始学习.cmd'
```

需要核对下载完整性时，在 ZIP 所在的文件夹里运行下方命令，将输出与发布页随附的校验值比对。[下载 SHA256SUMS.txt](https://github.com/DimmensCK/OpenAI-Developers-Chinese/releases/download/v8.2.0/SHA256SUMS.txt)

```powershell
Get-FileHash -LiteralPath '.\OpenAI-Developers-Chinese-v8.2.0-Windows.zip' -Algorithm SHA256
```

### 阅读记录和迁移

读完可标记「已读」，首页的「最近阅读」可以重新打开近期文章。阅读记录和显示偏好保存在当前浏览器和站点地址。换浏览器、设备或端口前，在原入口的「阅读进度」导出 JSON，再到新入口导入。网页版和离线版之间也用这个办法。清除站点数据、关闭无痕窗口可能丢失记录。

### 导出静态网页

从完整 Windows 包的根目录运行下面的命令。选择一个位于包外、尚未创建的输出文件夹，该文件夹的上一级目录必须已经存在。导出后通过 HTTP 或 HTTPS 托管文件。

```powershell
$target = Join-Path ([Environment]::GetFolderPath('Desktop')) 'Developers-web-V8.2'
powershell.exe -NoLogo -NoProfile -ExecutionPolicy Bypass -File '.\网站文件\导出网页版.ps1' -OutputPath $target
```

## English

### Read online

Open the reader in a desktop or phone browser to browse articles and look up terms. Search starts with titles, catalog paths, and summaries. To find a phrase in an article, select 「搜索正文」 (Search full text) and press the button with the same label. On a phone, 「本页目录与词汇」 opens the current article's outline and related terms. [Open the Developers Chinese reader](https://developers-chinese.dimmensck.chatgpt.site/)

### Read offline on Windows

1. Open the [GitHub release](https://github.com/DimmensCK/OpenAI-Developers-Chinese/releases/latest) and download **OpenAI-Developers-Chinese-v8.2.0-Windows.zip** under Assets. It includes the study data. GitHub's `Source code (zip)` contains only source code and guides.
2. Right-click the ZIP in File Explorer and select **Extract All**. Open the extracted folder. Keep `开始学习.cmd` next to the `网站文件` folder, and leave `网站文件/content.zip` as it is.
3. Double-click `开始学习.cmd` on Windows 10 or 11. It uses the built-in Windows PowerShell 5.1 to start the reader on your computer and open your default browser. The default address is `http://127.0.0.1:18119/`. If that port is in use, the launcher tries another available port.

Extract the package once. Saved articles, the catalog, the glossary, full-text search, and reading progress are available offline. Official source pages, external links, and some media require a connection.

### Startup and download verification

If your browser doesn't open, open PowerShell in the extracted folder. Make sure `开始学习.cmd` is in that folder, then run the command below. Copy the local address printed in the terminal into your browser. If the reader reports that `网站文件/content.zip` is missing, check that you downloaded and extracted the complete Windows asset.

```powershell
& '.\开始学习.cmd'
```

To check the download, run the following command from the folder containing the ZIP. Compare the result with the checksum file attached to the release. [Download SHA256SUMS.txt](https://github.com/DimmensCK/OpenAI-Developers-Chinese/releases/download/v8.2.0/SHA256SUMS.txt)

```powershell
Get-FileHash -LiteralPath '.\OpenAI-Developers-Chinese-v8.2.0-Windows.zip' -Algorithm SHA256
```

### Reading progress and migration

Mark articles as read and reopen recent articles from the home page. Reading progress and display preferences are stored by browser profile and site address. If you're moving to another browser, device, local port, or edition, export a JSON backup from 「阅读进度」 (Reading progress) and import it in the new reader. Closing a private window or clearing site data can remove saved progress.

### Export a static website

Run the PowerShell command above from the root of the complete Windows package. Choose a new output folder outside the package, under a parent folder that already exists. Serve the exported files over HTTP or HTTPS.
