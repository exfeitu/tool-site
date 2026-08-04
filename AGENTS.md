# AGENTS.md — ToolSite 开发规范

> SEO 优化的在线工具站 · Astro 5 SSG + Tailwind CSS（构建期本地编译）+ Vanilla JS · 纯客户端处理 · Vercel 部署 · 零后端零成本

## 定位

Programmatic SEO 在线工具站。每个工具页 = 一个独立 `.astro` 页面，所有功能在浏览器端用 Vanilla JS 完成（卖点：100% 私密、不上传服务器）。UI 文案全部英文（面向英文搜索流量），代码注释中文。

## 技术栈

Astro 5.x SSG（output: static）| Tailwind CSS v4（构建期本地编译，`@tailwindcss/vite`，入口 `src/styles/global.css`）| Vanilla JS（页面内 `<script>`）| JSON-LD 结构化数据（FAQPage）| GA4 + Plausible 统计 | Vercel 自动部署

## 目录结构

```
tool-site/
├── src/
│   ├── layouts/
│   │   └── Layout.astro      # 基础布局：SEO meta + GA4 + Plausible(PROD) + 引入 global.css + nav/footer
│   ├── pages/
│   │   ├── index.astro       # 首页工具卡片（每新增工具需手写一张卡片）
│   │   └── tools/*.astro     # 工具页（文件路径 = URL，kebab-case）
│   ├── styles/
│   │   └── global.css        # Tailwind v4 构建期入口（@import "tailwindcss" + 基础排版）
│   └── content/
│       └── tools.json        # 全站工具元数据（slug/title/description/keywords/category...）
├── public/                   # sitemap.xml、robots.txt、google 站点验证文件
├── scripts/                  # find_unicode.js / .cjs（排查页内非 ASCII 字符）
├── astro.config.mjs
└── package.json
```

> ⚠️ 注意：`src/content/tools.json` 里 `csv-to-json` 已在数据里，但对应页面是 `_csv-to-json.astro`（下划线前缀 = 暂不进路由），首页也无此卡片。改它前先确认是否要重新上线。

## 新增一个工具的标准流程（8 处）

1. **工具页**：`src/pages/tools/<slug>.astro` — 复制现有工具页作模板（如 `json-to-csv.astro`）
2. **元数据**：`src/content/tools.json` 追加一条记录（slug/title/shortTitle/description/icon/keywords[]/category/priority/status/url/createdDate）
3. **首页卡片**：`src/pages/index.astro` 添加一张工具卡片
4. **sitemap**：`public/sitemap.xml` 添加 URL（含 lastmod）
5. **FAQ Schema**：工具页内带 `FAQPage` JSON-LD（4-6 个 Question）
6. **构建验证**：`npm run build` 无报错
7. **robots.txt**：如有分类/路径变化需同步
8. **提交推送**：commit + push（Vercel 自动部署）

## 工具页模板要求（对照 `src/pages/tools/json-to-csv.astro`）

- frontmatter 定义 `config` 对象：`slug` / `title` / `description` / `keywords`
- `title` 格式：`<工具名> - <动作描述> Online Free`（含主关键词）
- `description` 首句 = 页面副标题素材，含主关键词，`No signup required.` 收尾
- 每个工具页一个 `<h1>`，输出 `FAQPage` JSON-LD
- 工具逻辑全部在页面 `<script>` 中实现，**禁止任何服务端处理/后端 API**
- 交互式输入 `<textarea>`/`<input>` + 按钮 + 输出区，样式用 Tailwind 工具类
- 中文注释，英文 UI 文案
- 依赖包需要 npm 安装时，优先选轻量零依赖方案（手写实现优先于引库）

## 代码规范

- 路由/文件 kebab-case（`json-to-csv.astro`）；下划线前缀 `_x.astro` = 不进路由
- 样式：Tailwind v4 工具类（构建期本地编译，新增工具类无需配置，扫描 `.astro` 源码自动生成）；基础排版在 `src/styles/global.css`
- 全站无 TypeScript（纯 .astro + JS），`src/env.d.ts` 只是 Astro 类型引用
- 每页独立 `<title>/<meta name="description">/<meta name="keywords">`（通过 Layout props 传）

## SEO 规则

- 每个工具页独立 title/description/keywords，参考 `tools.json` 里的关键词列表
- JSON-LD 结构化数据用 `FAQPage`（schema.org），提升富结果收录机会
- `public/sitemap.xml` 每次新增/下线工具必须同步
- 首页卡片文案也是关键词落地页，别用通用文案
- 中文页注释不影响英文输出（Astro 会剥离 frontmatter 注释）

## Analytics

- **GA4** `G-4CN4VLSYPY`：全环境加载（Layout 内 gtag 脚本）
- **Plausible** 域名 `tool-site-liart.vercel.app`：仅生产环境加载（`import.meta.env.PROD` 判定），本地 dev 不加载
- 修改数据域/事件需同步改 Layout.astro

## 部署

git push → Vercel 自动部署到 `tool-site-liart.vercel.app`
> ⚠️ `astro.config.mjs` 的 `site` 仍是占位符 `https://your-tool-site.vercel.app`，与真实域名不一致，`npm run build` 时 sitemap/OG 的绝对 URL 会带占位符域名。

## Git Commit

格式 `<type>: <描述>`（中文或英文均可），type: `feat|fix|style|refactor|data|seo|docs|chore|init`
历史示例：`feat: add 3 new tools (password, qr-code, lorem-ipsum)` / `feat: 添加三个新工具到网站`

## 自主运行约定（重要）

⚠️ **禁止用任何需要用户回复的方式阻塞任务**（用户可能不在场）。规则：
- 遇到抉择时直接采用最推荐的方案继续执行，不要停下来等待批准
- 只有在结果不可逆（如删除/外部发布/付费）或用户明确要求确认时才询问
- 做设计/方案类决策时，默认执行推荐方案，并在汇报里附一句"按 X 方案执行，如需调整告诉我"
- 定时任务 / 自动循环一律自主推进，不因缺用户输入而挂起

## 禁止事项

❌ 引入前端框架（React/Vue/Svelte）| ❌ 任何后端/服务端逻辑（破坏"纯客户端"卖点）
❌ 中文 UI 文案（面向英文搜索用户）| ❌ 新增工具忘记同步 sitemap/tools.json/首页

## 网络环境提示（WSL2）

本机 **HTTPS 到 github.com 被墙**（TLS 握手超时），git 操作必须走 SSH：
`git clone git@github.com:exfeitu/tool-site.git`、`git remote set-url origin git@github.com:exfeitu/tool-site.git`
npm registry（registry.npmjs.org）正常可达。

## 文档索引

`README.md`（项目结构 + Day 1-7 进度 + Plausible 配置）| `src/content/tools.json`（工具清单）| `scripts/find_unicode.js`（非 ASCII 排查）
