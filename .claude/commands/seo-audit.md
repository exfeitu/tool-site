# SEO 全站审计

对构建产物做一次 SEO 一致性检查。先 `npm run build`，再核对 `dist/` 输出。

## 检查项

1. **页面完整性**：`dist/index.html` 与 `dist/tools/*.html` 数量 = tools.json live 工具数
2. **元信息**：每个工具页有独立 `<title>` / `<meta name="description">` / `<meta name="keywords">`，且首句含主关键词
3. **结构化数据**：每个工具页含 `application/ld+json`，`@type` 为 `FAQPage`，mainEntity 4-6 条
4. **单 h1**：每页只一个 `<h1>`（用 grep 计数验证）
5. **sitemap**：`public/sitemap.xml` 的 URL 与 dist 实际页面一一对应（无死链/漏链）
6. **canonical/OG/Twitter**：Layout 已含 OG/Twitter meta，确认无缺失
7. **robots.txt**：允许抓取、sitemap 引用正确
8. **重复标题**：检查是否有两个页面 title 相同（关键词冲突）

## 输出格式

按 `[状态] 路径: 问题` 逐条列出，末尾给修复建议。状态用 ✅ 通过 / ⚠️ 警告 / ❌ 必须修复。
