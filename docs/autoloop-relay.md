# Autoloop 接力文档

> 每 2 小时（避开 DeepSeek 高峰 9:00-12:00 / 14:00-18:00，北京时区）自动运行一次。
> 每次：完成「当前 Todo」→ 写「完成日志」→ 从队列取下一个设为新「当前 Todo」→ 按规则生成新 Todo 追加队列 → 递增运行计数。
> 此文档是唯一状态源，**先读它，再动手，最后写回**。会话 compact / 中断都不丢状态。

## 运行计数

- 完成轮次：**5**

## 当前 Todo

1. **新增工具页：yaml-to-json**（YAML 转 JSON，纯客户端手写 YAML 解析器优先，英文 UI，走 8 步流程）

## 待办队列

- 新增工具页：text-case-converter（大小写/首字母转换）
- 新增工具页：number-base-converter（二进制/八进制/十进制/十六进制互转）
- 新增工具页：css-formatter（CSS 美化与压缩）
- 新增工具页：word-counter（字数/词数/字符统计）
- 新增工具页：text-diff（文本差异对比，行级高亮）
- 首页卡片改为从 `src/content/tools.json` 用 `map()` 动态生成（消除 21 张手写卡片重复）
- Layout.astro 导航覆盖更多工具链接

## 完成日志

- [2026-08-03 22:44] 新增 sql-formatter 工具页（8 步流程）：创建 `src/pages/tools/sql-formatter.astro`，手写零依赖 SQL 格式化器（分词器保留字符串/注释/转义、子句换行缩进、JOIN 内联 ON、聚合函数大写、SELECT 列表逐列换行、DELETE FROM 内联），5 条 FAQ JSON-LD；同步 tools.json、首页卡片、sitemap（lastmod 2026-08-03）。验证：build 通过（22 页）、JSON-LD 5 Questions、数量核对 21 工具 = 21 卡片 = 21 工具 URL、**格式化器 10/10 功能测试通过** ✓。⚠️ 踩坑记录：脚本字符串 `'/*'` 的字面量 `/*` 会被 Astro 编译器当注释开头吞掉后续脚本（构建静默丢弃、无报错），已改用字符索引判断 `t.raw[0]==='/' && t.raw[1]==='*'` 规避，并保留 `is:inline`。未 commit（工作区大量历史改动待批量处理）
- [2026-08-03 20:28] 新增 markdown-to-html 工具页（8 步流程）：创建 `src/pages/tools/markdown-to-html.astro`，手写零依赖解析器（标题/粗斜体/行内代码/围栏代码块/列表/引用/链接/图片/分割线/段落 + HTML 先转义防 XSS），支持实时预览 + 复制 + 下载 HTML；6 条 FAQ JSON-LD。同步 tools.json、首页卡片、sitemap（lastmod 2026-08-03）。验证：build 通过（21 页）、JSON-LD 6 Questions、数量核对 20 工具 = 20 卡片 = 20 工具 URL、**解析器 10/10 功能测试通过**（含 XSS 转义）✓。未 commit（工作区大量历史改动待批量处理）
- [2026-08-03 18:28] 新增 html-escape 工具页（8 步流程）：创建 `src/pages/tools/html-escape.astro`（转义/反转义 + 5 条 FAQ JSON-LD + 示例 + 相关工具），追加 tools.json 记录、首页卡片、sitemap URL（lastmod 2026-08-03）。验证：build 通过（20 页）、渲染页 JSON-LD 5 Questions、数量核对 19 工具 = 19 卡片 = 19 活跃页 = sitemap 20 ✓。未 commit（工作区仍有大量历史未提交改动，待批量处理）
- [autoloop 早期（已 compact）] 完成 2 轮：修正 astro.config.mjs site 域名、修复 README 过时内容（删 global.css 引用、补 18 工具清单、Day1-7 进度），均已 build/grep 验证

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
