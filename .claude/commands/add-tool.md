# 新增一个工具页

按 AGENTS.md 的"新增工具标准流程（8 处）"创建一个新工具。需要你提供（或让我从 args 推断）：工具 slug、名称、图标、功能描述。

## 流程

1. 确认/拟定 `slug`（kebab-case，如 `html-escape`）
2. 新建 `src/pages/tools/<slug>.astro`，以 `src/pages/tools/json-to-csv.astro` 为模板：
   - frontmatter `config` 对象（slug / title / description / keywords）
   - `title` 格式 `<名称> - <动作> Online Free`，description 首句含主关键词、以 `No signup required.` 收尾
   - 页面内 `<script type="application/ld+json">` 输出 `FAQPage` JSON-LD（4-6 条 Q&A）
   - 工具逻辑全部 Vanilla JS 纯客户端实现（无后端、无 fetch 到服务器）
   - 中文注释、英文 UI 文案、Tailwind 工具类样式
3. `src/content/tools.json` 追加元数据（icon/category/priority/status/url/createdDate 参考现有条目）
4. `src/pages/index.astro` 添加一张首页卡片（emoji + 标题 + 描述）
5. `public/sitemap.xml` 添加 URL 与 lastmod
6. `npm run build` 验证无报错
7. 汇报改动文件清单 + 关键词建议，经确认后 `git commit` + `git push`

## 验收标准

- [ ] 新页面可路由访问，含独立 title/description/keywords
- [ ] FAQPage JSON-LD 存在且字段合法（`@type: Question` / `acceptedAnswer`）
- [ ] tools.json、index.astro、sitemap.xml 三处同步
- [ ] 纯客户端，无服务器请求（除 GA4/Plausible 外）
- [ ] `npm run build` 通过
