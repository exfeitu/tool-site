# Autoloop 接力文档

> 每 2 小时（避开 DeepSeek 高峰 9:00-12:00 / 14:00-18:00，北京时区）自动运行一次。
> 每次：完成「当前 Todo」→ 写「完成日志」→ 从队列取下一个设为新「当前 Todo」→ 按规则生成新 Todo 追加队列 → 递增运行计数。
> 此文档是唯一状态源，**先读它，再动手，最后写回**。会话 compact / 中断都不丢状态。

## 运行计数

- 完成轮次：**11**

## 当前 Todo

1. **新增工具页：json-to-yaml**（JSON 转 YAML，纯客户端手写转换器，与 yaml-to-json 互补，英文 UI，走 8 步流程）

## 待办队列

- 新增工具页：html-previewer（HTML 代码实时渲染预览）
- 新增工具页：unit-converter（通用单位换算：长度/重量/温度/数据）
- 新增工具页：csv-viewer（CSV 表格预览/格式化）
- 新增工具页：base64-image（图片转 Base64 / Base64 转图片）
- 新增工具页：text-to-slug（URL slug 生成器）
- 首页卡片改为从 `src/content/tools.json` 用 `map()` 动态生成（消除 27 张手写卡片重复）
- Layout.astro 导航覆盖更多工具链接

## 完成日志

- [2026-08-04 18:0x] **Tailwind 去 CDN 改本地构建**（响应用户反馈"页面简陋"）：根因是样式依赖 `cdn.tailwindcss.com` Play CDN 运行时编译，用户网络访问不到则整站无样式。已装 `tailwindcss@4 + @tailwindcss/vite`，新建 `src/styles/global.css`（@import "tailwindcss" + 基础排版），`astro.config.mjs` 加插件，Layout 删 CDN script 与内联 `<style>` 改引 global.css。验证：build 通过（28 页）、生成静态 CSS（35KB）含全部工具类（bg-indigo-600/rounded-2xl/h-[640px] 等）、产物无 cdn.tailwindcss 残留、preview 首页 200。同步更新 AGENTS.md/README（技术栈、global.css、工具清单 27 个）
- [2026-08-04 12:45] 新增 text-diff 工具页（8 步流程）：创建 `src/pages/tools/text-diff.astro`，手写零依赖 LCS 行级 diff（最长公共子序列动态规划）+ 修改行字符级 diff（del/ins 标记高亮），双文本并排视图 + 增删改统计徽章 + 颜色图例，2000 行上限；5 条 FAQ JSON-LD。同步 tools.json、首页卡片、sitemap（lastmod 2026-08-04）。验证：build 通过（28 页）、JSON-LD 5 Questions、数量核对 27 工具 = 27 卡片 = 27 工具 URL、**diff 8/8 功能测试通过**（含 HTML 转义安全）✓。未 commit
- [2026-08-04 08:40] 新增 word-counter 工具页（8 步流程）：实时统计词/字符（含/不含空格）/行/段落/句子，阅读时长按 200 词/分钟估算，输入即更新无需按钮；5 条 FAQ JSON-LD。验证：build 通过（27 页）、**统计 7/7 + 阅读时长功能测试通过**。未 commit
- [autoloop 早期（已 compact）] 累计 9 轮：README/域名修复、UI 重设计 + FAQ JSON-LD 修复、html-escape、markdown-to-html、sql-formatter、yaml-to-json、text-case-converter、number-base-converter、css-formatter（均 build/功能测试/数量核对验证；首批已 commit+push 上线）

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
