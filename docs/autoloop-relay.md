# Autoloop 接力文档

> 每 2 小时（避开 DeepSeek 高峰 9:00-12:00 / 14:00-18:00，北京时区）自动运行一次。
> 每次：完成「当前 Todo」→ 写「完成日志」→ 从队列取下一个设为新「当前 Todo」→ 按规则生成新 Todo 追加队列 → 递增运行计数。
> 此文档是唯一状态源，**先读它，再动手，最后写回**。会话 compact / 中断都不丢状态。

## 运行计数

- 完成轮次：**23**

## 当前 Todo

1. **新增工具页：url-parser**（URL 解析器：协议/域名/路径/查询参数/锚点拆解成表，英文 UI，走 8 步流程）

## 待办队列

- 新增工具页：text-reverser（文本反转/倒序）
- 新增工具页：ascii-table（ASCII 码表/字符转换）
- 新增工具页：number-to-words（数字转英文单词）
- 新增工具页：unicode-escape（Unicode 转义/解码）
- 新增工具页：random-number-generator（随机数生成器）
- 首页卡片改为从 `src/content/tools.json` 用 `map()` 动态生成（消除 39 张手写卡片重复）
- Layout.astro 导航覆盖更多工具链接

## 完成日志

- [2026-08-05 22:32] 新增 html-to-text 工具页（8 步流程）：创建 `src/pages/tools/html-to-text.astro`，纯 JS HTML→纯文本（去 script/style/注释，段落/标题空行分隔、列表项单换行、`<a>` 链接文本可选附 URL、常见/数字实体解码、&nbsp; 保留为不折叠空格）；5 条 FAQ JSON-LD。同步 tools.json、首页卡片、sitemap（lastmod 2026-08-05）。验证：build 通过（40 页）、JSON-LD 5 Questions、数量核对 39 工具 = 39 卡片 = 39 工具 URL、**HTML→文本 12/12 功能测试通过** ✓。未 commit
- [2026-08-05 20:34] 新增 json-to-typescript 工具页（8 步流程）：JSON 生成 TypeScript 接口（类型推断/嵌套接口/对象数组 Item 接口/可选字段/联合类型加括号/接口名自定义）；5 条 FAQ JSON-LD。验证：build 通过（39 页）、**TS 生成 9/9 功能测试通过**。未 commit
- [autoloop 早期（已 compact）] 累计 21 轮：Tailwind 去 CDN 本地构建、README/域名修复、UI 重设计 + FAQ JSON-LD 修复、html-escape、markdown-to-html、sql-formatter、yaml-to-json、text-case-converter、number-base-converter、css-formatter、word-counter、text-diff、json-to-yaml、html-previewer、unit-converter、csv-viewer、base64-image、text-to-slug、email-extractor、json-flatten、xml-formatter、text-sorter（均 build/功能测试/数量核对验证；Tailwind 修复与 6 个新工具已 commit+push 上线）

## 新 Todo 生成规则（每次运行结束时按此生成 1 条）

优先级从高到低：
1. **新增一个 SEO 工具页**（kebab-case slug，英文 UI，关键词挖据参考 tools.json 现有条目风格）
2. **修复已知不一致**（tools.json / 首页 / sitemap 三处不同步、死链、占位符等）
3. **优化既有页面**（SEO meta、FAQ、性能）
4. **更新文档/README**（保证与真实代码一致）

生成时避免：重复已有工具、需要用户拍板的事（如"是否上线某工具"）。

## 约定

- 每条 Todo 必须**可独立完成、可验证**（build 通过 / grep 校验 / 数量核对）。
- 完成日志格式：`- [YYYY-MM-DD HH:MM] <Todo 名>：做了什么（验证结果）`，只保留最近 15 条。
- **全程自主**：不因缺少用户输入而挂起；遇到抉择用推荐方案继续，并把"按 X 方案执行"写进当日日志。
- 运行计数是 3 的倍数时：把完成日志里最早 5 条精炼成一行摘要（防止上下文膨胀），并在汇报时注明"已到 compact 轮"。
