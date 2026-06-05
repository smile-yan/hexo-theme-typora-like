# Hexo Typora Default 主题 实现计划

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 构建一个还原 Typora Default 风格的 Hexo 主题，支持 MathJax 3 数学公式、Prism 代码高亮、暗色模式和文章 TOC 侧边栏。

**Architecture:** 纯 EJS 模板 + 原生 CSS（CSS 自定义属性管理亮/暗色 token），无构建工具依赖。暗色模式通过 `prefers-color-scheme` media query 与 `[data-theme]` 双轨支持，TOC 高亮使用 `IntersectionObserver`。

**Tech Stack:** Hexo ≥ 6.0、EJS、原生 CSS、MathJax 3 CDN、Prism CDN、原生 JS（ES5 兼容）

---

## 文件清单

| 文件 | 职责 |
|------|------|
| `_config.yml` | 主题配置（菜单、社交链接、版权年份） |
| `layout/_partial/head.ejs` | `<head>`：CSS 引入、MathJax 配置、Prism CSS、主题初始化防闪烁脚本 |
| `layout/_partial/header.ejs` | 顶部导航栏 + 暗色模式切换按钮 |
| `layout/_partial/footer.ejs` | 页脚版权信息 |
| `layout/_partial/pagination.ejs` | 分页组件 |
| `layout/_partial/post-toc.ejs` | 文章右侧 TOC 容器 |
| `layout/index.ejs` | 首页：文章卡片列表 + 分页 |
| `layout/post.ejs` | 文章详情页：三栏布局（留白 + 正文 + TOC）|
| `layout/archive.ejs` | 归档页：按年分组时间线 |
| `layout/category.ejs` | 分类页：当前分类文章列表 |
| `layout/tag.ejs` | 标签页：当前标签文章列表 |
| `layout/page.ejs` | 通用页（About 等）：无 TOC |
| `source/css/variables.css` | CSS 自定义属性：亮/暗色 token |
| `source/css/base.css` | Reset + 全局排版基础 |
| `source/css/layout.css` | 页面骨架：header / main / footer / 分页 |
| `source/css/post.css` | 文章正文元素样式（Typora Default 还原）|
| `source/css/toc.css` | TOC 侧边栏样式 |
| `source/css/prism-theme.css` | Prism CDN 主题本地覆盖层 |
| `source/js/toc.js` | TOC 滚动高亮 + 暗色模式切换逻辑 |

---

## Task 1: 初始化项目结构

**Files:**
- Create: `_config.yml`
- Create: `layout/_partial/.gitkeep`（占位，确保目录存在）
- Create: `source/css/.gitkeep`
- Create: `source/js/.gitkeep`

- [ ] **Step 1: 初始化 git 并创建目录结构**

```bash
cd /Users/yanshili/me/typora-like
git init
mkdir -p layout/_partial source/css source/js
```

- [ ] **Step 2: 创建 `_config.yml`**

```yaml
# themes/typora-default/_config.yml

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

- [ ] **Step 3: 验证目录结构**

```bash
find /Users/yanshili/me/typora-like -type d | sort
```

预期输出包含：`layout`, `layout/_partial`, `source/css`, `source/js`

- [ ] **Step 4: Commit**

```bash
cd /Users/yanshili/me/typora-like
git add _config.yml
git commit -m "feat: scaffold theme directory structure"
```

---

## Task 2: CSS 颜色变量

**Files:**
- Create: `source/css/variables.css`

- [ ] **Step 1: 创建 `source/css/variables.css`**

```css
:root {
  --bg:           #ffffff;
  --bg-secondary: #f8f8f8;
  --text:         #333333;
  --text-muted:   #888888;
  --border:       #e8e8e8;
  --accent:       #4078c0;
  --header-height: 60px;
}

@media (prefers-color-scheme: dark) {
  :root {
    --bg:           #1e1e1e;
    --bg-secondary: #2d2d2d;
    --text:         #d4d4d4;
    --text-muted:   #888888;
    --border:       #3a3a3a;
    --accent:       #6eb0f5;
  }
}

[data-theme="dark"] {
  --bg:           #1e1e1e;
  --bg-secondary: #2d2d2d;
  --text:         #d4d4d4;
  --text-muted:   #888888;
  --border:       #3a3a3a;
  --accent:       #6eb0f5;
}

[data-theme="light"] {
  --bg:           #ffffff;
  --bg-secondary: #f8f8f8;
  --text:         #333333;
  --text-muted:   #888888;
  --border:       #e8e8e8;
  --accent:       #4078c0;
}
```

- [ ] **Step 2: 验证文件存在**

```bash
ls -la /Users/yanshili/me/typora-like/source/css/variables.css
```

- [ ] **Step 3: Commit**

```bash
cd /Users/yanshili/me/typora-like
git add source/css/variables.css
git commit -m "feat: add CSS color token variables"
```

---

## Task 3: 基础样式

**Files:**
- Create: `source/css/base.css`

- [ ] **Step 1: 创建 `source/css/base.css`**

```css
*, *::before, *::after {
  box-sizing: border-box;
}

html {
  font-size: 16px;
  scroll-behavior: smooth;
}

body {
  margin: 0;
  font-family: Georgia, 'Times New Roman', serif;
  background-color: var(--bg);
  color: var(--text);
  line-height: 1.75;
  transition: background-color 0.2s, color 0.2s;
}

a {
  color: var(--accent);
  text-decoration: none;
}

a:hover {
  text-decoration: underline;
}

img {
  max-width: 100%;
  display: block;
  margin: 0 auto;
}
```

- [ ] **Step 2: Commit**

```bash
cd /Users/yanshili/me/typora-like
git add source/css/base.css
git commit -m "feat: add base reset and typography styles"
```

---

## Task 4: 页面骨架布局

**Files:**
- Create: `source/css/layout.css`

- [ ] **Step 1: 创建 `source/css/layout.css`**

```css
/* ── Header ── */
.site-header {
  position: sticky;
  top: 0;
  z-index: 100;
  background: var(--bg);
  border-bottom: 1px solid var(--border);
  height: var(--header-height);
  display: flex;
  align-items: center;
  padding: 0 24px;
  transition: background-color 0.2s, border-color 0.2s;
}

.header-inner {
  max-width: 1140px;
  width: 100%;
  margin: 0 auto;
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.site-title {
  font-size: 1.15rem;
  font-weight: 600;
  color: var(--text);
}

.site-title:hover {
  text-decoration: none;
  color: var(--accent);
}

.site-nav {
  display: flex;
  gap: 20px;
  align-items: center;
}

.site-nav a {
  color: var(--text-muted);
  font-size: 0.9rem;
}

.site-nav a:hover {
  color: var(--accent);
  text-decoration: none;
}

.theme-toggle {
  background: none;
  border: 1px solid var(--border);
  border-radius: 4px;
  padding: 3px 8px;
  cursor: pointer;
  color: var(--text);
  font-size: 0.9rem;
  line-height: 1.4;
  transition: border-color 0.15s;
}

.theme-toggle:hover {
  border-color: var(--accent);
}

/* ── 普通页面（非文章详情）── */
.site-main {
  max-width: 860px;
  margin: 48px auto;
  padding: 0 24px;
}

/* ── 文章详情页三栏布局 ── */
.post-layout {
  display: flex;
  max-width: 1140px;
  margin: 48px auto;
  padding: 0 24px;
  align-items: flex-start;
  gap: 48px;
}

.post-content {
  flex: 1;
  min-width: 0;
  max-width: 860px;
}

@media (max-width: 1100px) {
  .post-layout {
    max-width: 860px;
  }
  .post-toc {
    display: none;
  }
}

/* ── Footer ── */
.site-footer {
  border-top: 1px solid var(--border);
  padding: 28px 24px;
  text-align: center;
  color: var(--text-muted);
  font-size: 0.85rem;
  margin-top: 60px;
}

.site-footer a {
  color: var(--text-muted);
}

.site-footer a:hover {
  color: var(--accent);
}

/* ── 分页 ── */
.pagination {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 20px;
  margin-top: 48px;
  padding-top: 24px;
  border-top: 1px solid var(--border);
}

.pagination a {
  font-size: 0.9rem;
  color: var(--accent);
}

.pagination-info {
  color: var(--text-muted);
  font-size: 0.875rem;
}
```

- [ ] **Step 2: Commit**

```bash
cd /Users/yanshili/me/typora-like
git add source/css/layout.css
git commit -m "feat: add page skeleton layout styles"
```

---

## Task 5: 文章正文样式

**Files:**
- Create: `source/css/post.css`

- [ ] **Step 1: 创建 `source/css/post.css`**

```css
/* ── 文章头部 ── */
.post-title {
  font-size: 2rem;
  font-weight: 600;
  margin: 0 0 10px;
  line-height: 1.3;
}

.post-meta {
  color: var(--text-muted);
  font-size: 0.875rem;
  margin-bottom: 36px;
  font-family: 'Source Code Pro', 'Courier New', monospace;
}

.post-meta a {
  color: var(--text-muted);
}

.post-meta a:hover {
  color: var(--accent);
}

/* ── 标题 ── */
.post-body h1,
.post-body h2,
.post-body h3,
.post-body h4 {
  font-weight: 600;
  margin: 1.6em 0 0.5em;
  padding-bottom: 0.3em;
  border-bottom: 1px solid var(--border);
  line-height: 1.35;
}

.post-body h1 { font-size: 1.75rem; }
.post-body h2 { font-size: 1.4rem; }
.post-body h3 { font-size: 1.15rem; }
.post-body h4 { font-size: 1rem; border-bottom: none; }

/* ── 段落 ── */
.post-body p {
  margin: 1em 0;
}

/* ── 引用 ── */
.post-body blockquote {
  margin: 1.2em 0;
  padding: 0.6em 1em;
  border-left: 4px solid var(--border);
  background: var(--bg-secondary);
  color: var(--text-muted);
}

.post-body blockquote p {
  margin: 0;
}

/* ── 行内代码 ── */
.post-body code {
  font-family: 'Source Code Pro', 'Courier New', monospace;
  font-size: 0.85em;
  background: var(--bg-secondary);
  border: 1px solid var(--border);
  border-radius: 3px;
  padding: 0.1em 0.4em;
}

/* ── 代码块（覆盖 Prism） ── */
.post-body pre {
  margin: 1.2em 0;
  border-radius: 4px;
  overflow-x: auto;
}

.post-body pre code {
  background: none;
  border: none;
  padding: 0;
  font-size: 0.875em;
}

/* ── 表格 ── */
.post-body table {
  border-collapse: collapse;
  width: 100%;
  margin: 1.2em 0;
  font-size: 0.9em;
}

.post-body th,
.post-body td {
  border: 1px solid var(--border);
  padding: 8px 14px;
  text-align: left;
}

.post-body th {
  background: var(--bg-secondary);
  font-weight: 600;
}

/* ── 列表 ── */
.post-body ul,
.post-body ol {
  padding-left: 1.6em;
  margin: 0.8em 0;
}

.post-body li {
  margin: 0.3em 0;
}

/* ── 水平线 ── */
.post-body hr {
  border: none;
  border-top: 1px solid var(--border);
  margin: 2em 0;
}

/* ── 图片 ── */
.post-body img {
  max-width: 100%;
  display: block;
  margin: 1.2em auto;
  border-radius: 4px;
}

/* ── 文章标签 ── */
.post-tags {
  margin-top: 36px;
  padding-top: 16px;
  border-top: 1px solid var(--border);
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.tag-link {
  display: inline-block;
  padding: 2px 10px;
  border: 1px solid var(--border);
  border-radius: 12px;
  font-size: 0.8rem;
  color: var(--text-muted);
}

.tag-link:hover {
  color: var(--accent);
  border-color: var(--accent);
  text-decoration: none;
}

/* ── 上/下篇导航 ── */
.post-nav {
  display: flex;
  justify-content: space-between;
  margin-top: 40px;
  padding-top: 20px;
  border-top: 1px solid var(--border);
  gap: 20px;
}

.post-nav-item {
  flex: 1;
}

.post-nav-item.next {
  text-align: right;
}

.post-nav-label {
  font-size: 0.75rem;
  color: var(--text-muted);
  margin-bottom: 4px;
}

/* ── 首页文章列表 ── */
.article-list {
  list-style: none;
  padding: 0;
  margin: 0;
}

.article-item {
  border-bottom: 1px solid var(--border);
  padding: 28px 0;
}

.article-item:first-child {
  padding-top: 0;
}

.article-item-title {
  font-size: 1.4rem;
  font-weight: 600;
  margin: 0 0 8px;
}

.article-item-title a {
  color: var(--text);
}

.article-item-title a:hover {
  color: var(--accent);
  text-decoration: none;
}

.article-item-meta {
  color: var(--text-muted);
  font-size: 0.875rem;
  margin-bottom: 12px;
  font-family: 'Source Code Pro', 'Courier New', monospace;
}

.article-item-excerpt {
  color: var(--text);
  margin-bottom: 12px;
  line-height: 1.65;
}

.read-more {
  font-size: 0.875rem;
}

/* ── 归档页 ── */
.archive-year {
  font-size: 1.25rem;
  font-weight: 600;
  margin: 36px 0 10px;
  color: var(--text-muted);
  border-bottom: 1px solid var(--border);
  padding-bottom: 8px;
}

.archive-list {
  list-style: none;
  padding: 0;
  margin: 0;
}

.archive-item {
  display: flex;
  align-items: baseline;
  gap: 16px;
  padding: 6px 0;
}

.archive-date {
  color: var(--text-muted);
  font-size: 0.875rem;
  font-family: 'Source Code Pro', 'Courier New', monospace;
  white-space: nowrap;
  min-width: 55px;
}

/* ── 分类/标签页 ── */
.taxonomy-title {
  font-size: 1.8rem;
  font-weight: 600;
  margin: 0 0 32px;
  padding-bottom: 0.3em;
  border-bottom: 1px solid var(--border);
}

/* ── 通用页标题 ── */
.page-title {
  font-size: 2rem;
  font-weight: 600;
  margin: 0 0 32px;
  padding-bottom: 0.3em;
  border-bottom: 1px solid var(--border);
}
```

- [ ] **Step 2: Commit**

```bash
cd /Users/yanshili/me/typora-like
git add source/css/post.css
git commit -m "feat: add Typora Default post content styles"
```

---

## Task 6: TOC 侧边栏样式

**Files:**
- Create: `source/css/toc.css`

- [ ] **Step 1: 创建 `source/css/toc.css`**

Hexo 的 `toc()` helper 生成的类名为 `.toc`、`.toc-item`、`.toc-level-N`、`.toc-link`、`.toc-child`。

```css
.post-toc {
  width: 220px;
  flex-shrink: 0;
  position: sticky;
  top: 80px;
  max-height: calc(100vh - 120px);
  overflow-y: auto;
  font-size: 0.84rem;
  line-height: 1.55;
}

.toc-title {
  font-size: 0.72rem;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.08em;
  color: var(--text-muted);
  margin-bottom: 10px;
}

/* Hexo toc() 生成的结构 */
.toc,
.toc-child {
  list-style: none;
  padding: 0;
  margin: 0;
}

.toc-child {
  padding-left: 12px;
}

.toc-item {
  padding: 2px 0;
}

.toc-link {
  color: var(--text-muted);
  display: block;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  padding-left: 8px;
  border-left: 2px solid transparent;
  transition: color 0.15s, border-color 0.15s;
}

.toc-link:hover {
  color: var(--accent);
  text-decoration: none;
}

.toc-link.active {
  color: var(--accent);
  border-left-color: var(--accent);
}

/* 隐藏 list_number: false 时仍可能出现的序号 */
.toc-number {
  display: none;
}
```

- [ ] **Step 2: Commit**

```bash
cd /Users/yanshili/me/typora-like
git add source/css/toc.css
git commit -m "feat: add TOC sidebar styles"
```

---

## Task 7: Prism 覆盖样式

**Files:**
- Create: `source/css/prism-theme.css`

- [ ] **Step 1: 创建 `source/css/prism-theme.css`**

此文件仅做细节覆盖，使 Prism CDN 主题与博客整体风格一致。

```css
/* Prism 代码块背景与边框，与 variables.css 保持一致 */
pre[class*="language-"] {
  background: var(--bg-secondary) !important;
  border: 1px solid var(--border);
  border-radius: 4px;
  margin: 0;
}

code[class*="language-"],
pre[class*="language-"] {
  font-family: 'Source Code Pro', 'Courier New', monospace;
  font-size: 0.875em;
}

/* 暗色模式下 Prism Tomorrow 的背景也走变量 */
[data-theme="dark"] pre[class*="language-"] {
  background: var(--bg-secondary) !important;
  border-color: var(--border);
}

@media (prefers-color-scheme: dark) {
  pre[class*="language-"] {
    background: var(--bg-secondary) !important;
    border-color: var(--border);
  }
}
```

- [ ] **Step 2: Commit**

```bash
cd /Users/yanshili/me/typora-like
git add source/css/prism-theme.css
git commit -m "feat: add Prism theme override layer"
```

---

## Task 8: head.ejs partial

**Files:**
- Create: `layout/_partial/head.ejs`

- [ ] **Step 1: 创建 `layout/_partial/head.ejs`**

```ejs
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title><%= page.title ? page.title + ' | ' + config.title : config.title %></title>
  <meta name="description" content="<%= page.description || config.description || '' %>">

  <%- css('css/variables') %>
  <%- css('css/base') %>
  <%- css('css/layout') %>
  <%- css('css/post') %>
  <%- css('css/toc') %>
  <%- css('css/prism-theme') %>

  <!-- Prism CSS：亮色默认加载，暗色初始屏蔽 -->
  <link id="prism-light" rel="stylesheet"
        href="https://cdn.jsdelivr.net/npm/prismjs@1/themes/prism.css">
  <link id="prism-dark" rel="stylesheet"
        href="https://cdn.jsdelivr.net/npm/prismjs@1/themes/prism-tomorrow.css"
        media="not all">

  <!-- MathJax 3 -->
  <script>
  window.MathJax = {
    tex: {
      inlineMath: [['$', '$']],
      displayMath: [['$$', '$$']],
      processEscapes: true
    },
    options: {
      skipHtmlTags: ['script', 'noscript', 'style', 'textarea', 'pre']
    }
  };
  </script>
  <script async src="https://cdn.jsdelivr.net/npm/mathjax@3/es5/tex-mml-chtml.js"></script>

  <!-- 防闪烁：页面渲染前应用已保存的主题 -->
  <script>
  (function () {
    var t = localStorage.getItem('theme') ||
      (window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
    document.documentElement.setAttribute('data-theme', t);
    if (t === 'dark') {
      var l = document.getElementById('prism-light');
      var d = document.getElementById('prism-dark');
      if (l) l.media = 'not all';
      if (d) d.media = 'all';
    }
  })();
  </script>
</head>
```

- [ ] **Step 2: Commit**

```bash
cd /Users/yanshili/me/typora-like
git add layout/_partial/head.ejs
git commit -m "feat: add head partial with MathJax and Prism CDN setup"
```

---

## Task 9: header.ejs 与 footer.ejs

**Files:**
- Create: `layout/_partial/header.ejs`
- Create: `layout/_partial/footer.ejs`

- [ ] **Step 1: 创建 `layout/_partial/header.ejs`**

```ejs
<header class="site-header">
  <div class="header-inner">
    <a href="<%- url_for('/') %>" class="site-title"><%= config.title %></a>
    <nav class="site-nav">
      <% for (var name in theme.menu) { %>
        <a href="<%- url_for(theme.menu[name]) %>"><%= name %></a>
      <% } %>
      <button class="theme-toggle" id="theme-toggle" aria-label="切换暗色模式">🌙</button>
    </nav>
  </div>
</header>
```

- [ ] **Step 2: 创建 `layout/_partial/footer.ejs`**

```ejs
<footer class="site-footer">
  <p>
    &copy;
    <% var since = theme.since || config.since; %>
    <% var now = new Date().getFullYear(); %>
    <%= since %>
    <% if (since && parseInt(since) < now) { %>&ndash;<%= now %><% } %>
    <%= config.author || config.title %>
  </p>
  <p>Powered by <a href="https://hexo.io" target="_blank" rel="noopener">Hexo</a> &middot; Theme Typora Default</p>
</footer>
```

- [ ] **Step 3: Commit**

```bash
cd /Users/yanshili/me/typora-like
git add layout/_partial/header.ejs layout/_partial/footer.ejs
git commit -m "feat: add header and footer partials"
```

---

## Task 10: pagination.ejs partial

**Files:**
- Create: `layout/_partial/pagination.ejs`

- [ ] **Step 1: 创建 `layout/_partial/pagination.ejs`**

```ejs
<% if (page.total > 1) { %>
<nav class="pagination">
  <% if (page.prev) { %>
    <a href="<%- url_for(page.prev_link) %>">&laquo; 上一页</a>
  <% } %>
  <span class="pagination-info">第 <%= page.current %> / <%= page.total %> 页</span>
  <% if (page.next) { %>
    <a href="<%- url_for(page.next_link) %>">下一页 &raquo;</a>
  <% } %>
</nav>
<% } %>
```

- [ ] **Step 2: Commit**

```bash
cd /Users/yanshili/me/typora-like
git add layout/_partial/pagination.ejs
git commit -m "feat: add pagination partial"
```

---

## Task 11: post-toc.ejs partial

**Files:**
- Create: `layout/_partial/post-toc.ejs`

- [ ] **Step 1: 创建 `layout/_partial/post-toc.ejs`**

```ejs
<% var tocHtml = toc(page.content, { list_number: false, max_depth: 4 }); %>
<% if (tocHtml) { %>
<aside class="post-toc">
  <div class="toc-title">目录</div>
  <%- tocHtml %>
</aside>
<% } %>
```

- [ ] **Step 2: Commit**

```bash
cd /Users/yanshili/me/typora-like
git add layout/_partial/post-toc.ejs
git commit -m "feat: add post TOC partial"
```

---

## Task 12: toc.js（TOC 高亮 + 暗色模式切换）

**Files:**
- Create: `source/js/toc.js`

- [ ] **Step 1: 创建 `source/js/toc.js`**

```javascript
(function () {
  var btn = document.getElementById('theme-toggle');

  function applyTheme(theme) {
    document.documentElement.setAttribute('data-theme', theme);
    if (btn) btn.textContent = theme === 'dark' ? '☀️' : '🌙';
    var light = document.getElementById('prism-light');
    var dark = document.getElementById('prism-dark');
    if (light && dark) {
      light.media = theme === 'dark' ? 'not all' : 'all';
      dark.media = theme === 'dark' ? 'all' : 'not all';
    }
  }

  // 初始化按钮图标（与 head.ejs 中已设定的 data-theme 同步）
  var initTheme = document.documentElement.getAttribute('data-theme') || 'light';
  applyTheme(initTheme);

  if (btn) {
    btn.addEventListener('click', function () {
      var next = document.documentElement.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
      localStorage.setItem('theme', next);
      applyTheme(next);
    });
  }

  // TOC 滚动高亮
  var tocLinks = document.querySelectorAll('.post-toc .toc-link');
  if (!tocLinks.length) return;

  var idToLink = {};
  tocLinks.forEach(function (link) {
    var id = decodeURIComponent(link.getAttribute('href').replace(/^#/, ''));
    idToLink[id] = link;
  });

  var activeLink = null;

  var observer = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (entry.isIntersecting) {
        if (activeLink) activeLink.classList.remove('active');
        activeLink = idToLink[entry.target.id] || null;
        if (activeLink) activeLink.classList.add('active');
      }
    });
  }, {
    rootMargin: '0px 0px -70% 0px',
    threshold: 0
  });

  document.querySelectorAll(
    '.post-body h1[id], .post-body h2[id], .post-body h3[id], .post-body h4[id]'
  ).forEach(function (heading) {
    observer.observe(heading);
  });
})();
```

- [ ] **Step 2: 验证 JS 语法**

```bash
node --check /Users/yanshili/me/typora-like/source/js/toc.js
```

预期：无输出（无语法错误）

- [ ] **Step 3: Commit**

```bash
cd /Users/yanshili/me/typora-like
git add source/js/toc.js
git commit -m "feat: add TOC highlight and dark mode toggle JS"
```

---

## Task 13: index.ejs（首页）

**Files:**
- Create: `layout/index.ejs`

- [ ] **Step 1: 创建 `layout/index.ejs`**

```ejs
<!DOCTYPE html>
<html lang="<%= config.language || 'zh-CN' %>">
<%- partial('_partial/head') %>
<body>
  <%- partial('_partial/header') %>
  <main class="site-main">
    <ul class="article-list">
      <% page.posts.each(function(post) { %>
      <li class="article-item">
        <h2 class="article-item-title">
          <a href="<%- url_for(post.path) %>"><%= post.title %></a>
        </h2>
        <div class="article-item-meta">
          <%= date(post.date, 'YYYY-MM-DD') %>
          <% if (post.categories && post.categories.length) { %>
            &middot;
            <% post.categories.each(function(cat) { %>
              <a href="<%- url_for(cat.path) %>"><%= cat.name %></a>
            <% }) %>
          <% } %>
        </div>
        <% if (post.excerpt) { %>
          <div class="article-item-excerpt"><%- post.excerpt %></div>
        <% } %>
        <a href="<%- url_for(post.path) %>" class="read-more">阅读更多 &rarr;</a>
      </li>
      <% }) %>
    </ul>
    <%- partial('_partial/pagination') %>
  </main>
  <%- partial('_partial/footer') %>
  <script src="https://cdn.jsdelivr.net/npm/prismjs@1/prism.min.js"></script>
  <script src="https://cdn.jsdelivr.net/npm/prismjs@1/plugins/autoloader/prism-autoloader.min.js"></script>
  <script>Prism.plugins.autoloader.languages_path = 'https://cdn.jsdelivr.net/npm/prismjs@1/components/';</script>
  <%- js('js/toc') %>
</body>
</html>
```

- [ ] **Step 2: Commit**

```bash
cd /Users/yanshili/me/typora-like
git add layout/index.ejs
git commit -m "feat: add index page layout"
```

---

## Task 14: post.ejs（文章详情页）

**Files:**
- Create: `layout/post.ejs`

- [ ] **Step 1: 创建 `layout/post.ejs`**

```ejs
<!DOCTYPE html>
<html lang="<%= config.language || 'zh-CN' %>">
<%- partial('_partial/head') %>
<body>
  <%- partial('_partial/header') %>
  <div class="post-layout">
    <article class="post-content">
      <h1 class="post-title"><%= page.title %></h1>
      <div class="post-meta">
        <%= date(page.date, 'YYYY-MM-DD') %>
        <% if (page.categories && page.categories.length) { %>
          &middot;
          <% page.categories.each(function(cat) { %>
            <a href="<%- url_for(cat.path) %>"><%= cat.name %></a>
          <% }) %>
        <% } %>
      </div>

      <div class="post-body">
        <%- page.content %>
      </div>

      <% if (page.tags && page.tags.length) { %>
      <div class="post-tags">
        <% page.tags.each(function(tag) { %>
          <a href="<%- url_for(tag.path) %>" class="tag-link">#<%= tag.name %></a>
        <% }) %>
      </div>
      <% } %>

      <nav class="post-nav">
        <div class="post-nav-item prev">
          <% if (page.prev) { %>
            <div class="post-nav-label">上一篇</div>
            <a href="<%- url_for(page.prev.path) %>"><%= page.prev.title %></a>
          <% } %>
        </div>
        <div class="post-nav-item next">
          <% if (page.next) { %>
            <div class="post-nav-label">下一篇</div>
            <a href="<%- url_for(page.next.path) %>"><%= page.next.title %></a>
          <% } %>
        </div>
      </nav>
    </article>

    <%- partial('_partial/post-toc') %>
  </div>
  <%- partial('_partial/footer') %>
  <script src="https://cdn.jsdelivr.net/npm/prismjs@1/prism.min.js"></script>
  <script src="https://cdn.jsdelivr.net/npm/prismjs@1/plugins/autoloader/prism-autoloader.min.js"></script>
  <script>Prism.plugins.autoloader.languages_path = 'https://cdn.jsdelivr.net/npm/prismjs@1/components/';</script>
  <%- js('js/toc') %>
</body>
</html>
```

- [ ] **Step 2: Commit**

```bash
cd /Users/yanshili/me/typora-like
git add layout/post.ejs
git commit -m "feat: add post detail page with three-column TOC layout"
```

---

## Task 15: archive.ejs（归档页）

**Files:**
- Create: `layout/archive.ejs`

- [ ] **Step 1: 创建 `layout/archive.ejs`**

```ejs
<!DOCTYPE html>
<html lang="<%= config.language || 'zh-CN' %>">
<%- partial('_partial/head') %>
<body>
  <%- partial('_partial/header') %>
  <main class="site-main">
    <h1 class="page-title">归档</h1>
    <%
      var currentYear = null;
      var openList = false;
    %>
    <% page.posts.each(function(post) { %>
      <% var year = date(post.date, 'YYYY'); %>
      <% if (year !== currentYear) { %>
        <% if (openList) { %></ul><% } %>
        <h2 class="archive-year"><%= year %></h2>
        <ul class="archive-list">
        <% currentYear = year; openList = true; %>
      <% } %>
      <li class="archive-item">
        <span class="archive-date"><%= date(post.date, 'MM-DD') %></span>
        <a href="<%- url_for(post.path) %>"><%= post.title %></a>
      </li>
    <% }) %>
    <% if (openList) { %></ul><% } %>
    <%- partial('_partial/pagination') %>
  </main>
  <%- partial('_partial/footer') %>
  <%- js('js/toc') %>
</body>
</html>
```

- [ ] **Step 2: Commit**

```bash
cd /Users/yanshili/me/typora-like
git add layout/archive.ejs
git commit -m "feat: add archive page with year grouping"
```

---

## Task 16: category.ejs 与 tag.ejs

**Files:**
- Create: `layout/category.ejs`
- Create: `layout/tag.ejs`

- [ ] **Step 1: 创建 `layout/category.ejs`**

```ejs
<!DOCTYPE html>
<html lang="<%= config.language || 'zh-CN' %>">
<%- partial('_partial/head') %>
<body>
  <%- partial('_partial/header') %>
  <main class="site-main">
    <h1 class="taxonomy-title">分类：<%= page.category %></h1>
    <ul class="archive-list">
      <% page.posts.each(function(post) { %>
      <li class="archive-item">
        <span class="archive-date"><%= date(post.date, 'YYYY-MM-DD') %></span>
        <a href="<%- url_for(post.path) %>"><%= post.title %></a>
      </li>
      <% }) %>
    </ul>
    <%- partial('_partial/pagination') %>
  </main>
  <%- partial('_partial/footer') %>
  <%- js('js/toc') %>
</body>
</html>
```

- [ ] **Step 2: 创建 `layout/tag.ejs`**

```ejs
<!DOCTYPE html>
<html lang="<%= config.language || 'zh-CN' %>">
<%- partial('_partial/head') %>
<body>
  <%- partial('_partial/header') %>
  <main class="site-main">
    <h1 class="taxonomy-title">标签：<%= page.tag %></h1>
    <ul class="archive-list">
      <% page.posts.each(function(post) { %>
      <li class="archive-item">
        <span class="archive-date"><%= date(post.date, 'YYYY-MM-DD') %></span>
        <a href="<%- url_for(post.path) %>"><%= post.title %></a>
      </li>
      <% }) %>
    </ul>
    <%- partial('_partial/pagination') %>
  </main>
  <%- partial('_partial/footer') %>
  <%- js('js/toc') %>
</body>
</html>
```

- [ ] **Step 3: Commit**

```bash
cd /Users/yanshili/me/typora-like
git add layout/category.ejs layout/tag.ejs
git commit -m "feat: add category and tag pages"
```

---

## Task 17: page.ejs（About 等通用页）

**Files:**
- Create: `layout/page.ejs`

- [ ] **Step 1: 创建 `layout/page.ejs`**

```ejs
<!DOCTYPE html>
<html lang="<%= config.language || 'zh-CN' %>">
<%- partial('_partial/head') %>
<body>
  <%- partial('_partial/header') %>
  <main class="site-main">
    <h1 class="page-title"><%= page.title %></h1>
    <div class="post-body">
      <%- page.content %>
    </div>
  </main>
  <%- partial('_partial/footer') %>
  <script src="https://cdn.jsdelivr.net/npm/prismjs@1/prism.min.js"></script>
  <script src="https://cdn.jsdelivr.net/npm/prismjs@1/plugins/autoloader/prism-autoloader.min.js"></script>
  <script>Prism.plugins.autoloader.languages_path = 'https://cdn.jsdelivr.net/npm/prismjs@1/components/';</script>
  <%- js('js/toc') %>
</body>
</html>
```

- [ ] **Step 2: Commit**

```bash
cd /Users/yanshili/me/typora-like
git add layout/page.ejs
git commit -m "feat: add generic page layout for About etc."
```

---

## Task 18: 集成测试

**Goal:** 在真实 Hexo 环境中验证主题能正常生成并渲染。

- [ ] **Step 1: 在主题目录外创建临时 Hexo 测试项目**

```bash
cd /tmp
npx hexo init hexo-test
cd hexo-test
npm install
```

- [ ] **Step 2: 链接主题**

```bash
ln -s /Users/yanshili/me/typora-like /tmp/hexo-test/themes/typora-default
```

- [ ] **Step 3: 配置 Hexo 使用此主题**

编辑 `/tmp/hexo-test/_config.yml`，找到 `theme:` 行，修改为：

```yaml
theme: typora-default
```

同时确认以下配置存在（Hexo 默认应有）：

```yaml
post_asset_folder: false
marked:
  prismjs: false
```

> 注意：`marked.prismjs: false` 确保 Hexo 不用自带的 Prism 与主题 CDN Prism 冲突。

- [ ] **Step 4: 创建包含数学公式和代码的测试文章**

```bash
cd /tmp/hexo-test
npx hexo new post "test-post"
```

编辑生成的 `source/_posts/test-post.md`，写入以下内容：

```markdown
---
title: 测试文章
date: 2026-06-05
categories:
  - 测试
tags:
  - math
  - code
---

行内公式：$E = mc^2$，块级公式：

$$
\int_{-\infty}^{\infty} e^{-x^2} dx = \sqrt{\pi}
$$

<!-- more -->

## 代码高亮

```python
def hello(name: str) -> str:
    return f"Hello, {name}!"
```

## 引用

> Typora Default 主题测试

## 表格

| 列A | 列B |
|-----|-----|
| 1   | 2   |
```

- [ ] **Step 5: 生成并检查无报错**

```bash
cd /tmp/hexo-test
npx hexo generate 2>&1
```

预期：`INFO  Files loaded in ...` 结尾，无 `ERROR` 或 `TypeError`。

- [ ] **Step 6: 启动开发服务器**

```bash
cd /tmp/hexo-test
npx hexo server
```

打开浏览器访问 `http://localhost:4000`，检查：

- [ ] 首页文章列表正常显示
- [ ] 点击文章进入详情页，右侧 TOC 显示
- [ ] 数学公式正确渲染（行内 $E=mc^2$ 和块级公式）
- [ ] 代码块有语法高亮
- [ ] 点击 🌙 切换暗色模式，刷新后仍保持暗色
- [ ] 缩小窗口至 1100px 以下，TOC 自动隐藏
