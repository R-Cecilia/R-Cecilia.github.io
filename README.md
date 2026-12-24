# Cecilia · Notes

Hugo 博客源码，线上地址为 <https://r-cecilia.github.io/>。
站点模板负责页面结构，仓库内的 Reimu v0.16.1 提供代码高亮样式和 Markdown 扩展；导航和阅读交互由站点脚本管理。

## 目录

| 目录 / 文件 | 职责 |
| --- | --- |
| `content/notes/` | 全部笔记：`<大类>/<小类>/<文章>.md` |
| `content/about.md` | 关于页与个人链接 |
| `content/friend.md` | 友链页分类 |
| `data/links.yml` | 友链条目 |
| `layouts/index.html`、`layouts/partials/home/` | 首页首屏、分区导航、最近更新与光蝶 |
| `layouts/partials/intro.html`、`assets/js/intro.js`、`assets/css/intro.css` | 首页独立开屏和转场 |
| `assets/css/home/`、`assets/js/hero.js`、`assets/js/home/` | 首页样式、互动、WebGL 角色动画与分段滚动 |
| `layouts/notes/` | 笔记库、大类页、小类页与文章页 |
| `layouts/partials/notebook/` | 笔记库卡片、小类列表、文章列表、树形侧栏、文章正文 |
| `layouts/partials/` | 通用导航、搜索索引、页头页脚 |
| `assets/css/base.css`、`stellar.css`、`orbit.css`、`pages.css` | 基础排版、布局、主题变量和独立页面 |
| `assets/css/reading.css`、`syntax.scss` | 笔记界面及按需编译的代码高亮 |
| `layouts/network/`、`assets/css/network.css`、`assets/js/network.js` | 知识网络、状态筛选与图谱交互 |
| `assets/js/stellar.js` | 导航、显示模式、搜索、筛选与阅读进度 |
| `assets/js/reader.js` | 按需加载的代码复制、折叠、目录与图片交互 |
| `assets/images/avatar.webp` | 头像源图，由 Hugo 生成小尺寸发布版本 |
| `layouts/partials/assets/` | 合并样式、头像处理与页面能力判断 |
| `static/` | 图标、背景与笔记封面等原样发布资源 |
| `config/_default/params.yml` | 站点差异配置，其他值继承固定版本主题 |
| `hugo.toml` | 语言、Markdown、缓存与主题挂载 |
| `archetypes/` | 新文章模板 |
| `scripts/` | 正文图片和构建产物检查 |
| `themes/reimu/` | 第三方主题源码，升级时整体替换 |

`public/`、`resources/_gen/`、`.hugo-cache/` 为可再生成产物，已排除版本管理。
根目录的 `hugo.exe` 是本地工具，同样不提交。

## 内容结构

笔记分三层，层级完全由目录决定：

```
content/notes/
├── _index.md                  笔记库标题与说明
└── data-structures/           大类
    ├── _index.md              大类名称、说明、weight、封面图标
    ├── trees/                 小类
    │   ├── _index.md          小类名称、说明、weight
    │   └── binary-trees.md    文章
    └── graphs/
        ├── _index.md
        └── graph-traversal.md
```

- 大类、小类、文章都用 `weight` 排序，数字越小越靠前。
- 小类可以省略：文章直接放在大类目录下即可，页面自动退化成两层。
- 文章 `title` 不写序号，列表页与侧栏按 `weight` 自动加编号。
- 文章地址由目录生成，例如 `/notes/data-structures/trees/binary-trees/`。
- 文章底部只在小类内翻上一篇/下一篇，小类读完后给出下一个小类入口。
- 首页的三个分区分别为 `/#hero`、`/#notebooks`、`/#recent`。笔记库入口和文章面包屑直接指向第二屏，`content/notes/_index.md` 只组织内容。

## 首页维护

全站在没有保存外观偏好时使用深空配色。访客选择浅色、深色或跟随系统后，全站优先采用该设置。首页专用颜色和字体集中在 `assets/css/home/atmosphere.css`。

笔记库由 `layouts/partials/notebook/library.html` 读取笔记分类，时间轴由 `layouts/partials/home/recent.html` 按最后修改时间选取五篇笔记。新增分类和文章时不需要手动改首页。星轨、时钟、页脚星弧分别在 `constellation.html`、`clock.html`、`closing.html` 中绘制。

首页动效分为两类。`assets/js/home/scroll.js` 根据滚动位置计算光蝶路径、视差和右侧导航进度。`assets/js/home/chapters.js` 在卡片和时间轴首次进入视口时播放入场动画，跳转到指定章节会直接展示目标内容。首屏的暂停按钮同时控制后续章节的装饰动画。

开屏只在当前会话首次直接进入首页时播放。页脚可以重播，按 Esc 或点击“跳过”可直接进入首屏。分区链接使用原生锚点，桌面端在滚动停止后靠近边界时沿当前方向补齐距离，触摸设备保留系统惯性。系统开启“减少动态效果”后会跳过开屏、角色动画和滚动特效。

首屏在 `layouts/partials/home/hero.html` 中通过 Hugo 为两张原画生成 WebP 候选图。浏览器根据屏幕比例选取一套。WebGL 画布使用与下方静态图相同的坐标，停用 WebGL 时仍可查看原画。

| 原画文件（`assets/images/`） | 裁切范围 | 用途 |
| --- | --- | --- |
| `firefly.jpg` | 从原图 y=214 开始，2000 × 1380 | 横屏全身构图 |
| `firefly-portrait.png` | 从原图 y=110 开始，1080 × 1340 | 竖屏近景 |

调整裁切时同步检查 `assets/css/home/hero.css` 中的画幅、定位和 `assets/js/home/portrait.js` 中的眼部及呼吸坐标。替换图片后要分别检查两种构图的闭眼、光蝶落点和屏幕旋转效果。

## 笔记分类与阅读

首页和笔记库只展示大类。大类目录与小类目录都需要 `_index.md`，否则 Hugo 会把小类提升为独立笔记本。阅读侧栏按小类分组，自动展开当前组，并在本次会话中保留手动展开的其他组。上一篇和下一篇按整本目录排序，可跨小类翻页。

新增模块时，在 `content/notes/<模块名>/_index.md` 设置标题。以下两项可选。

```yaml
notebook_color: iris
notebook_icon: /images/notebooks/notebook.svg
```

配色可选 `aqua`、`gold`、`blue`、`iris`、`jade`、`rose`、`orange`、`lilac`。Agent、Git、Python 默认分别用青、金、蓝。其余模块根据目录名稳定选色，排序与新增模块不会改变旧模块的颜色。相同色系可以复用，重命名目录前可显式指定原配色。没有设置图标时使用标题前两个字符作为字标。

`layouts/partials/notebook/tone.html` 负责映射，`assets/css/system.css` 定义深浅色值。文章、子目录和知识网络继承所属模块的配色。首页超过六个模块时自动提供名称与简介筛选。

总览页直接展示 `_index.md` 的正文作为导读。
每本笔记的最后阅读文章和滚动比例仅保存在本浏览器的 localStorage 里。从分类封面点击“继续阅读”恢复位置，通过普通文章链接访问时不会强制跳转。小类封面仅当上次阅读的文章在本小类内时才显示续读。

## 写作

```powershell
# 新文章（放进已有小类）
.\hugo.exe new content notes/data-structures/trees/binary-trees.md

# 新小类：先建目录和 _index.md
New-Item -ItemType Directory content/notes/data-structures/trees
.\hugo.exe new content notes/data-structures/trees/_index.md
```

新文件默认是草稿，发布前检查标题、日期、`weight` 和 `draft`。
小类 `_index.md` 的正文显示在小类页顶部，可写学习路线或导语；
大类 `_index.md` 的正文显示在大类页顶部。笔记不再使用 `categories`、`tags` 与 `url` 字段。

## 本地开发

使用 Hugo Extended 0.161.1 或更高版本。检查脚本只依赖 Python 标准库。

```powershell
.\hugo.exe server --renderToMemory --disableFastRender --noBuildLock
```

浏览器打开 <http://localhost:1313/>。需要预览草稿时加 `-D`。
如果 Hugo 已加入 PATH，可把命令中的 `.\hugo.exe` 换成 `hugo`。

共享样式合并为 site.css，笔记、语法高亮和知识网络按页面加载独立样式。Hugo Pipes 为样式、脚本和搜索索引生成内容指纹。
按 Ctrl / Command + K 打开搜索，按方向键选择笔记，回车打开。知识网络中按 / 搜索节点。
搜索索引包含公开笔记的标题、分类、摘要和链接。图谱读取文章的 `status: learned` 或 `status: planned`，分类关系来自 `_index.md` 的 `relations`。
显示模式在绘制前读取用户已有选择，首次访问默认浅色。正文与代码优先使用本地字体。

头像源图不直接发布，社交预览使用 512 像素版本，
并保留 `/avatar/avatar.webp` 作为社交预览地址。正文图片使用原生懒加载；
本地位图在构建时补充宽高。`static/images/Image/` 中较大的 PNG、JPEG 和 WebP 图片按需生成 640、960 和 1560 像素宽的 WebP 候选图，点开图片仍可查看原图。

## 验证与部署

快速检查：

```powershell
python scripts/check_markdown_images.py
.\hugo.exe --renderToMemory --noBuildLock --gc --minify
```

检查完整产物时使用一个空输出目录，避免旧页面残留影响结果：

```powershell
.\hugo.exe --destination .hugo-cache/check --noBuildLock --minify --cleanDestinationDir
python scripts/check_site.py .hugo-cache/check
```

`check_site.py` 检查主内容地标、重复 ID、搜索索引与文章集合、HTML 的本地链接、响应式图片候选、脚本和 CSS 资源引用，
以及每篇文章的树形目录高亮、面包屑起点和从首页出发的可达性。
它同时拦截已废弃的 `/docs/`、`/categories/`、`/tags/`、`/post/` 路由。
它不检查外部站点在线状态或正文技术结论。非默认部署地址需传入 `--base-url`。

推送到 `source` 分支后，GitHub Actions 检查正文图片、构建站点、
校验生成链接和笔记导航，再部署到 GitHub Pages。
`public/` 是构建输出，不是独立的部署仓库。

## 数学公式

正文中的公式由 Hugo 在构建时转换为 MathML，无需在每篇文章里设置 `math: true`。
行内公式可以写成 `\(O(n^2)\)` 或 `$O(n^2)$`。独立公式请把定界符各放一行，
公式内部不要插入空行，避免 Markdown 把公式拆成段落或列表。

```latex
\[
T(n)=2T(n/2)+n
\]
```

独立公式也支持 `$$`。公式中的下标直接使用 `_`，中文说明建议放在 `\text{...}` 中。
窄屏上的长公式可在公式框内左右滚动。搜索摘要以“［公式］”代替需要多行排版的表达式。

## 主题边界与历史

主题默认配置保存在 `themes/reimu/config/_default/params.yml`。
站点只覆盖实际差异，不复制整份主题配置或第三方依赖表。
共享模板、样式和翻译通过 `hugo.toml` 挂载。只编译主题的高亮模块，不发布主题静态目录。
未使用的主题横幅、示例图片、`static/resources` 副本及测试页面不发布。
图片预览和 Mermaid 仅在正文需要时加载，并沿用主题固定版本的 CDN 配置与完整性校验。
代码复制使用浏览器 Clipboard API，图片懒加载使用原生 `loading="lazy"`，无需 Clipboard.js 或 LazySizes。
挂载机制参见 [Hugo 官方文档](https://gohugo.io/configuration/module/)。

升级主题时整体替换 `themes/reimu/`，复查差异配置、挂载范围和阅读交互，
再运行全部检查。旧封面、旧站点图标、Pixiv 数据和占位文章已从当前源码中移除，
需要时通过 Git 历史恢复；旧部署保存在 `legacy-pages-before-actions` 标签。
