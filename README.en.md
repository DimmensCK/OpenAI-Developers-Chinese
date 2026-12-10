<p align="center"><a href="README.md">简体中文</a> · <strong>English</strong></p>

<h1 align="center">OpenAI Developers in Chinese</h1>

<p align="center">Use Chinese developer docs to turn a first API call into a working project.</p>

<p align="center">
  <strong><a href="https://developers-chinese.dimmensck.chatgpt.site/">Open the hosted reader</a></strong>
  &nbsp; · &nbsp;
  <a href="https://github.com/DimmensCK/OpenAI-Developers-Chinese/releases/download/v8.2.0/OpenAI-Developers-Chinese-v8.2.0-Windows.zip">Download the complete Windows library</a>
  &nbsp; · &nbsp;
  <a href="#features">Explore the illustrated guide</a>
  &nbsp; · &nbsp;
  <a href="#keep-a-copy-on-your-computer-in-three-steps">Get started</a>
</p>

This personal study library contains **1,744 readable Chinese documents** and **1,262 glossary entries**. It covers API guides and reference, models, tool calling, agents, Codex, and other material published on OpenAI Developers. Start with a quickstart if you are new to the API. If you are building something already, bring a parameter name, an error message, or a term you want to understand.

<p align="center">
  <a href="https://developers-chinese.dimmensck.chatgpt.site/"><img src="docs/desktop-home.png" alt="The V8.2 dark desktop home page with article and glossary counts and links for reading, terminology, and progress. Select the image to open the hosted library."></a>
</p>

<p align="center"><strong><a href="https://developers-chinese.dimmensck.chatgpt.site/">Open the Developers Chinese library</a></strong></p>

<p align="center"><a href="https://github.com/DimmensCK/OpenAI-Developers-Chinese/releases/tag/v8.2.0">Release v8.2.0</a> · <a href="docs/CHANGELOG.md">Changelog</a> · <a href="https://github.com/DimmensCK/OpenAI-Developers-Chinese/actions/workflows/validate.yml">Repository checks</a> · <a href="docs/USAGE.md#english">Usage and troubleshooting</a></p>

Unofficial Chinese translations · **December 2, 2026** source snapshot · Hosted and offline readers **V8.2**

> Translation and glossary work were AI-assisted. Independent human review of the full collection is still incomplete. Code, parameter names, and model IDs are preserved. For pricing, permissions, and current API behavior, follow the official source link at the top of each article. [Sources and rights](docs/SOURCES.md#english)

[![Repository file checks](https://github.com/DimmensCK/OpenAI-Developers-Chinese/actions/workflows/validate.yml/badge.svg?branch=main)](https://github.com/DimmensCK/OpenAI-Developers-Chinese/actions/workflows/validate.yml)

## Features

The images show the actual V8.2 interface. The first seven sections illustrate the desktop workflow. The mobile section uses three equal-size portrait captures to show both themes. Read marks in the progress screenshot were created to demonstrate the feature. [About the screenshots](docs/SCREENSHOTS.md)

### 01 · Browse a topic, then narrow the list

Open the document catalog and expand the tree by topic and source path. Select a node under a group such as API guides, API reference, Codex, or Cookbook to limit the results on the right. As you reach the end of the list, the reader loads the next set of entries. A keyword filter helps find the titles you remember in the selected area.

Use the reading-status filter to review read or unread documents or inspect entries whose sources could not be saved. The catalog node and title filter are reflected in the URL, so you can bookmark a useful selection or share it with another reader. For example, filter the API guides for function calling, then use the reference catalog when you need to look up a specific field.

<p align="center"><img src="docs/desktop-docs.png" width="900" alt="The desktop catalog with an expandable topic tree, a title filter, reading-status controls, and a document list."></p>

[Open the document catalog](https://developers-chinese.dimmensck.chatgpt.site/#/docs)

### 02 · Search for the title or phrase you remember

Select the search button in the header or press Ctrl+K (⌘K on Mac). The first pass checks titles, catalog paths, and summaries, with support for Chinese keywords and English technical names. It is an efficient way to find a page when you know its general subject.

To find words in an article, select 「搜索正文」 (Search full text) and press the button with the same label. The hosted reader loads its body index on demand. The screenshot shows a search for tool calling and the resulting document matches. Once you open a result, the browser's Ctrl+F or ⌘F searches the displayed text. Expand collapsed sections first. Use the glossary's own search field for definitions.

<p align="center"><img src="docs/desktop-search.png" width="900" alt="A dark, wide desktop search panel with a tool-calling query, the full-text option enabled, and matching article results."></p>

### 03 · Jump through long articles and keep related terms at hand

The desktop article view keeps the document catalog on the left, the translated article in the center, and its outline and related terminology on the right. Use the outline to move between an overview, an example, and a parameter section. A section link can take you directly back to the part you want to revisit.

Copy a code example from its code block or scroll a wide table horizontally without squeezing its columns into the article. Use the previous and next links to continue through the documents. For a first API call, read the developer quickstart first, then compare the example with the reference page for the actual request and response fields.

<p align="center"><img src="docs/desktop-reading.png" width="900" alt="A dark desktop Agents API article with the document catalog, in-page outline, and related terminology visible."></p>

[Read the developer quickstart](https://developers-chinese.dimmensck.chatgpt.site/#/doc/65eaacd1065ee9a5) · [See the Responses create reference](https://developers-chinese.dimmensck.chatgpt.site/#/doc/3e06c2ae2ed3ed9a)

### 04 · Check the official source and identify historical translations

Under an article title, the reader displays a snapshot date, a source label, and 「官方原文」 (Official source). Follow that link to verify an API parameter, model capability, code sample, or price against the current official page. Saved Chinese articles and their included examples can be read offline. Opening an official source page needs a connection.

Older translations retain their dates and display a historical snapshot label. That makes older reading material easier to recognize. The catalog also keeps records for sources that could not be retrieved, with a status notice in place of an article body.

<p align="center"><img src="docs/desktop-source.png" width="900" alt="The developer quickstart header, including the snapshot date, edition label, and official source link."></p>

[Learn about collection sources](docs/SOURCES.md#english)

### 05 · Look up one of 1,262 terms or browse a category

The glossary groups terms by subjects such as API development, tool calling, and model evaluation. Jump to a group from the category outline, or enter an English term or part of a Chinese definition. Results continue in one list, which is useful when you are exploring a topic rather than looking up a single name.

Open a term for a fuller explanation and, where available, a usage example or related article links. An article's terminology panel offers a second route into the glossary. Some associations were assembled from source references and keywords and may still need review.

<p align="center"><img src="docs/desktop-glossary.png" width="900" alt="The dark desktop glossary with the category outline and results for Function calling."></p>

[Open the glossary](https://developers-chinese.dimmensck.chatgpt.site/#/glossary)

### 06 · Mark what you have read and find it later

Mark an article as read from its header or toggle the status in the catalog. The home page and the progress page show recently opened documents, and the progress page also lists your read documents. To revisit a specific section, save its section link.

Progress and preferences are stored locally in the current browser and site address. If you move to a different browser, device, or port, or switch between the hosted and offline readers, export a JSON backup from the original reader and import it in the new one. Import merges valid read and recent records. Back up before clearing browser data, and remember that private windows may discard records when closed.

<p align="center"><img src="docs/desktop-progress.png" width="900" alt="The dark desktop progress page with a read count, recent articles, and export and import controls."></p>

[Open reading progress](https://developers-chinese.dimmensck.chatgpt.site/#/progress)

### 07 · Choose a theme and reading density

Switch between light and dark from the header. Open the reading settings to follow the system theme or choose comfortable or compact density. The same articles, glossary, and progress are available in either presentation.

Compare the light desktop home page below with the dark one at the top. The next section shows both themes on a phone.

<p align="center"><img src="docs/desktop-home-light.png" width="900" alt="The same V8.2 desktop home page in light mode, for comparison with the dark hero screenshot."></p>

### 08 · Read an article, find a document, and look up a term on your phone

Open the hosted reader in your phone browser. Text reflows for a narrow display, and long articles expose buttons for the document catalog and the current page's contents and related terms. Code and wide tables remain horizontally scrollable. Title search, full-text search, and read marks are available on phones.

All three examples use the same **390 × 844 CSS-pixel portrait viewport**. Open any image to view it at full size. From left to right, they show **an article in light mode, the document catalog in dark mode, and the glossary in dark mode**. The hosted reader works well as a phone entry point. For offline reading, use the complete Windows package on a computer.

<table>
  <thead>
    <tr><th width="33%">Read an article</th><th width="33%">Find a document</th><th width="33%">Look up a term</th></tr>
  </thead>
  <tbody>
    <tr>
      <td width="33%" valign="top"><img src="docs/mobile-reading-light.png" width="100%" alt="Light phone view of the developer quickstart and its article navigation."></td>
      <td width="33%" valign="top"><img src="docs/mobile-directory.png" width="100%" alt="Identically sized dark phone view of the API guide catalog and its filter controls."></td>
      <td width="33%" valign="top"><img src="docs/mobile-glossary.png" width="100%" alt="Identically sized dark phone view of glossary results for Function calling."></td>
    </tr>
  </tbody>
</table>

[Open the library on a phone](https://developers-chinese.dimmensck.chatgpt.site/)

<a id="start"></a>

## Keep a copy on your computer in three steps

1. Open the [v8.2.0 release](https://github.com/DimmensCK/OpenAI-Developers-Chinese/releases/tag/v8.2.0). Under Assets, download [OpenAI-Developers-Chinese-v8.2.0-Windows.zip](https://github.com/DimmensCK/OpenAI-Developers-Chinese/releases/download/v8.2.0/OpenAI-Developers-Chinese-v8.2.0-Windows.zip). The adjacent SHA256SUMS.txt is available for verifying the download.
2. Extract the entire ZIP to a normal folder. Keep the 「开始学习.cmd」 launcher next to the 「网站文件」 directory, with the data archive located at 「网站文件/content.zip」.
3. Double-click 「开始学习.cmd」 on Windows 10 or 11. It uses the Windows PowerShell 5.1 included with Windows to start a loopback reader. Its default address is 127.0.0.1:18119. When that port is already in use, the launcher tries another available port.

<p align="center"><img src="docs/desktop-offline.png" width="900" alt="The V8.2 desktop reader launched from the complete Windows offline package."></p>

GitHub's automatic Source code (zip) and Source code (tar.gz) archives contain the reader source and project documentation. The named Windows release asset includes the complete study data and runs once extracted. [Usage and troubleshooting](docs/USAGE.md#english) · [Reader notes in Chinese](网站文件/README.md)

### Hosted or downloaded?

| | Hosted reader | Windows download |
| --- | --- | --- |
| Entry | [Open the site](https://developers-chinese.dimmensck.chatgpt.site/) in a desktop or mobile browser | Extract the full ZIP and double-click 「开始学习.cmd」 |
| Reader | V8.2, adapts to the browser width | V8.2, opens in a browser through a local service |
| Content | December 2, 2026 snapshot and retained historical translations | The same article and glossary data |
| Network | Opening the site and fetching materials need a connection | Saved articles, catalog, glossary, full-text search, and progress work offline |
| Progress | Stored in the current browser at the hosted address | Stored in the current browser at the local address |
| Official sources and external resources | Follow the article's source link | Official pages, external links, and some media require an internet connection |

Use a JSON export and import to move your reading progress between the two readers. On Mac or Linux, use the hosted version.

## Three starting points

| Goal | Suggested reading |
| --- | --- |
| Make a first API call | [Developer quickstart](https://developers-chinese.dimmensck.chatgpt.site/#/doc/65eaacd1065ee9a5) → [Create a model response](https://developers-chinese.dimmensck.chatgpt.site/#/doc/3e06c2ae2ed3ed9a). Run one request, then check its fields against the reference. |
| Let a model use a tool | [Function calling](https://developers-chinese.dimmensck.chatgpt.site/#/doc/5af1d185f3300911) → [Agents API](https://developers-chinese.dimmensck.chatgpt.site/#/doc/15347d13dadec7cd). Start with one simple tool, then check how your own application supplies inputs and uses the result. |
| Explore Codex developer tools | [Codex overview](https://developers-chinese.dimmensck.chatgpt.site/#/doc/6d1575ac2bc9b4b8) → [Glossary](https://developers-chinese.dimmensck.chatgpt.site/#/glossary). Start with the available clients, then use the catalog and glossary to fill in concepts as needed. |

## Collection and review status

| Content | V8.2 |
| --- | ---: |
| Saved Chinese documents from the December 2, 2026 snapshot | 1,576 |
| Readable historical translations retained | 168 |
| Total readable Chinese documents | **1,744** |
| Glossary entries | **1,262** |
| Catalog-only entries with an unavailable source | 23, excluded from the readable count |

The collection covers materials from OpenAI Developers. Each saved article points to its official source, and historical translations show their original capture dates. Consult the official pages for changes since the snapshot. Project guides on GitHub are available in Chinese and English. The reader interface and translated articles are primarily in Chinese.

For ChatGPT usage, prompting lessons, and the separate OpenAI Learn collection, see the companion [OpenAI Learn Chinese library](https://github.com/DimmensCK/OpenAI-Learn-Chinese).

## Where files live

| Path | Purpose |
| --- | --- |
| [README.md](README.md) | Chinese project guide |
| [docs/](docs/) | Feature screenshots, usage instructions, and source notes |
| [网站文件/](网站文件/) | V8.2 reader source, Windows helper scripts, and the static exporter |
| [开始学习.cmd](开始学习.cmd) | Windows launcher included in the complete release package |
| [scripts/validate.mjs](scripts/validate.mjs) | Checks reader files, documentation links, and images |
| [CONTRIBUTING.md](CONTRIBUTING.md) | How to report reader problems or propose translation corrections |

The complete Windows package includes 「网站文件/导出网页版.ps1」 to produce files for an HTTP or HTTPS static host. See the [export instructions](docs/USAGE.md#english) for the output folder requirements and an example, and the [source notes](docs/SOURCES.md#english) for the applicable content rights.

## Common questions

<details>
<summary><strong>The local reader cannot load the library. What should I check?</strong></summary>

Use the named Windows asset from the v8.2.0 release and extract the whole archive. Check that 「开始学习.cmd」 is next to 「网站文件」 and that 「网站文件/content.zip」 exists. Open the loopback address reported by the launcher, which can select another port when the default is occupied. If the problem continues, see [usage and troubleshooting](docs/USAGE.md#english) and include the Windows version, browser, and error message in an issue.
</details>

<details>
<summary><strong>Do I need an account or an API key to read?</strong></summary>

You can read the collection, look up a term, and save local progress directly. To run the OpenAI API examples yourself, follow the official quickstart to configure your project and credentials. Keep your API key in your own environment.
</details>

<details>
<summary><strong>Why did my reading history not appear on another device?</strong></summary>

The original browser and address hold the records. Open the progress page there, export a JSON backup, then import it in the destination browser or device. This also works when moving between the hosted reader and the local instance.
</details>

<details>
<summary><strong>The translation differs from the official site. Which should I use?</strong></summary>

Follow the official source link at the top of the article. Use the official documentation to check current models, pricing, or APIs. If you spot a translation issue, include the title, source link, passage, and proposed wording so the passage is easy to find and compare.
</details>

<details>
<summary><strong>Can I export a static copy of the reader?</strong></summary>

The export script comes with the full Windows package. Follow the [usage guide](docs/USAGE.md#english) to generate a directory for HTTP hosting. Check the [source and rights notes](docs/SOURCES.md#english) before making a public mirror or redistributing the contents.
</details>

## Help improve the library

[Open an issue](https://github.com/DimmensCK/OpenAI-Developers-Chinese/issues) for a translation error, broken source link, or reader problem. For an article correction, include the title, source URL, and relevant passage. For an interface issue, include the device, browser, reader address, and steps to reproduce it. Remove account information and secrets from screenshots. [Contribution guide](CONTRIBUTING.md)

Use Node.js 22 to run <code>node scripts/validate.mjs</code> for source repository checks. GitHub Actions checks reader files, repository links, and images. Use the SHA-256 checksum on the release page to verify the complete Windows download. [View repository checks](https://github.com/DimmensCK/OpenAI-Developers-Chinese/actions/workflows/validate.yml)

Thanks to [OpenAI Developers](https://developers.openai.com/) for the upstream documentation and samples. [DimmensCK](https://github.com/DimmensCK) maintains this independent study project. The translations have no official OpenAI affiliation or endorsement. Upstream documents, examples, media, product names, and trademarks remain subject to their respective rights. See the [source and rights notes](docs/SOURCES.md#english) for attribution and content correction requests.
