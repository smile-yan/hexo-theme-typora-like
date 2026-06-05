# Hexo Typora Default 主题 设计文档

**日期：** 2026-06-05  
**状态：** 已批准

---

## 概述

为 Hexo 博客框架开发一套还原 Typora Default 风格的主题，命名 `typora-default`。支持数学公式（MathJax 3）、代码高亮（Prism）、暗色模式（跟随系统 + 手动切换）、文章 TOC 侧边栏。无任何构建工具依赖，静态文件直接可用。

---

## 目录结构

```
themes/typora-default/
├── _config.yml
├── layout/
│   ├── _partial/
│   │   ├── head.ejs
│   │   ├── header.ejs
│   │   ├── footer.ejs
│   │   ├── post-toc.ejs
│   │   └── pagination.ejs
│   ├── index.ejs
│   ├── post.ejs
│   ├── archive.ejs
│   ├── category.ejs
│   ├── tag.ejs
│   └── page.ejs
└── source/
    ├── css/
    │   ├── variables.css
    │   ├── base.css
    │   ├── layout.css
    │   ├── post.css
    │   ├── toc.css
    │   └── prism-theme.css
    └── js/
        └── toc.js
```

---

## 技术栈

| 技术 | 方案 |
|---|---|
| 模板引擎 | EJS（Hexo 内置） |
| 样式 | 原生 CSS + CSS 自定义属性（变量） |
| 数学公式 | MathJax 3，CDN 异步加载 |
| 代码高亮 | Prism，CDN 加载，亮/暗双主题 |
| TOC 高亮 | IntersectionObserver，无 jQuery 依赖 |
| 暗色模式 | `prefers-color-scheme` media query + `[data-theme]` 手动切换 |
| 构建依赖 | 无 |

---

## 视觉规范

### 字体

- 正文：`Georgia, 'Times New Roman', serif`
- 代码：`'Source Code Pro', 'Courier New', monospace`
- 正文字号：`16px`，行高 `1.75`
- 最大内容宽度：`860px`，水平居中

### CSS 颜色变量

**亮色（`:root` 默认）**

```css
--bg:           #ffffff;
--bg-secondary: #f8f8f8;
--text:         #333333;
--text-muted:   #888888;
--border:       #e8e8e8;
--accent:       #4078c0;
```

**暗色（`@media (prefers-color-scheme: dark)` 及 `[data-theme="dark"]`）**

```css
--bg:           #1e1e1e;
--bg-secondary: #2d2d2d;
--text:         #d4d4d4;
--text-muted:   #888888;
--border:       #3a3a3a;
--accent:       #6eb0f5;
```

### 文章内容元素

- `h1–h4`：下边框分割线，`font-weight: 600`
- 引用块：左侧 4px 实线 `--border` 色 + `--bg-secondary` 背景
- 表格：带边框，`<thead>` 灰底
- 行内代码：圆角灰底，`font-size: 0.85em`
- 图片：`display: block; margin: auto; max-width: 100%`

---

## 页面规格

### 文章详情页（post.ejs）

三栏布局：

```
[ 留白 ] [ 正文 860px ] [ TOC 220px sticky ]
```

- TOC：`position: sticky; top: 80px`，屏幕 ≤ 1200px 自动隐藏
- TOC 高亮：`IntersectionObserver` 监听各 `h1–h4`，滚动时对应条目加 `.active` 类

### 首页（index.ejs）

文章卡片列表，每张卡片显示：标题、日期、摘要（`<!-- more -->` 截断）、「阅读更多」链接。底部分页。

### 归档页（archive.ejs）

按年分组，时间线样式，每条显示：日期 + 标题链接。

### 分类 / 标签页（category.ejs / tag.ejs）

上方标签云，下方对应文章列表（标题 + 日期）。

### 通用页（page.ejs）

复用文章正文样式，无 TOC，适用于 About 等自定义页面。

### 顶部导航（header.ejs）

- 左：博客标题（链接至首页）
- 右：导航菜单（首页 / 归档 / 分类 / 标签 / 关于）+ 暗色模式切换按钮

---

## MathJax 配置

在 `head.ejs` 中，`<script>` 加载前注入配置：

```html
<script>
window.MathJax = {
  tex: {
    inlineMath: [['$', '$']],
    displayMath: [['$$', '$$']],
    processEscapes: true
  },
  options: { skipHtmlTags: ['script','noscript','style','textarea','pre'] }
};
</script>
<script async src="https://cdn.jsdelivr.net/npm/mathjax@3/es5/tex-mml-chtml.js"></script>
```

---

## Prism 配置

CDN 加载核心 + 常用语言包（bash、javascript、typescript、python、go、java、c、cpp、css、markup、json、yaml）。

亮/暗主题通过 CSS media query 同时引入，各自作用域用 `@media` 隔离：

```html
<link rel="stylesheet" href="prism.css" media="(prefers-color-scheme: light)">
<link rel="stylesheet" href="prism-tomorrow.css" media="(prefers-color-scheme: dark)">
```

手动切换暗色模式时，通过 JS 同步切换 `<link media>` 属性与 `document.documentElement[data-theme]`，并将用户选择持久化至 `localStorage`（key: `theme`），页面加载时优先读取 localStorage，其次回退到 `prefers-color-scheme`。

`source/css/prism-theme.css` 是本地覆盖层，仅用于修正 Prism CDN 主题与博客整体风格不协调的细节（如背景色、圆角、字号），不替换 CDN 主题文件。

---

## 主题配置（_config.yml）

```yaml
menu:
  首页: /
  归档: /archives
  分类: /categories
  标签: /tags
  关于: /about

social:
  GitHub: https://github.com/yourname

since: 2024
```

---

## 约束 & 边界

- 不支持评论系统（可后续通过插件接入）
- 不包含搜索功能
- 不引入任何 JS 框架（Vue/React/jQuery）
- 目标 Hexo 版本：≥ 6.0
