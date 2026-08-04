# Tool Site — SEO 优化的在线工具站

> Astro 5 SSG + Tailwind CSS（构建期本地编译）+ Vanilla JS · 纯客户端处理 · 零后端零成本 · Vercel 自动部署
> 部署地址：`https://tool-site-liart.vercel.app`

## 🚀 快速开始

```bash
# 安装依赖
npm install

# 启动开发服务器（本地不加载 Plausible，避免测试噪音）
npm run dev

# 构建生产版本
npm run build

# 预览生产版本
npm run preview
```

## 📁 项目结构

```
tool-site/
├── src/
│   ├── layouts/
│   │   └── Layout.astro        # 基础布局：SEO meta + GA4 + Plausible(PROD) + 引入 global.css + nav/footer
│   ├── pages/
│   │   ├── index.astro         # 首页工具卡片
│   │   └── tools/*.astro       # 工具页（文件路径 = URL，kebab-case）
│   ├── styles/
│   │   └── global.css          # Tailwind v4 构建期入口（@import "tailwindcss" + 基础排版）
│   └── content/
│       └── tools.json          # 全站工具元数据（slug/title/description/keywords/category...）
├── public/                     # sitemap.xml、robots.txt、google 站点验证文件
├── scripts/                    # find_unicode.js/.cjs（排查页内非 ASCII 字符）
├── docs/
│   └── autoloop-relay.md       # 自动循环接力文档（唯一状态源）
├── AGENTS.md / CLAUDE.md       # 开发规范（AGENTS.md 主文件，CLAUDE.md 为其软链）
├── .claude/                    # slash 命令 + skills（如 ui-design-review）
├── astro.config.mjs
└── package.json
```

> ⚠️ 样式：**Tailwind v4 构建期本地编译**（入口 `src/styles/global.css`，经 `@tailwindcss/vite` 插件），不再依赖 Play CDN。新增工具类无需配置，构建时自动扫描 `.astro` 源码生成。

## 🛠 工具清单（27 个活跃）

| Slug | 工具 |
|---|---|
| json-to-csv | JSON 转 CSV |
| jwt-decode | JWT 解码 |
| json-beautifier | JSON 美化 |
| json-validator | JSON 校验 |
| json-diff | JSON 对比 |
| json-minifier | JSON 压缩 |
| xml-to-json | XML 转 JSON |
| base64-encode-decode | Base64 编解码 |
| url-encode-decode | URL 编解码 |
| uuid-generator | UUID 生成 |
| md5-hash-generator | MD5 哈希 |
| hash-generator | 通用哈希（SHA-256/1/512/MD5） |
| timestamp-converter | 时间戳转换 |
| color-picker | 颜色拾取（HEX/RGB/HSL） |
| password-generator | 密码生成 |
| qr-code-generator | 二维码生成 |
| lorem-ipsum-generator | Lorem Ipsum 占位文本 |
| regex-tester | 正则测试 |
| html-escape | HTML 实体转义/反转义 |
| markdown-to-html | Markdown 转 HTML |
| sql-formatter | SQL 格式化 |
| yaml-to-json | YAML 转 JSON |
| text-case-converter | 文本大小写转换（10 种） |
| number-base-converter | 进制转换 |
| css-formatter | CSS 格式化/压缩 |
| word-counter | 字数统计 |
| text-diff | 文本差异对比 |

> `csv-to-json` 在 `tools.json` 里有数据，但页面是 `_csv-to-json.astro`（下划线前缀 = 暂不进路由），首页也无卡片。改它前先确认是否要重新上线。

## 🎯 开发进度

- ✅ Day 1: 关键词挖掘（Programmatic SEO 工具词）
- ✅ Day 2: Astro 工具页模板（Layout + json-to-csv 首页，FAQPage JSON-LD）
- ✅ Day 3: 部署 + SEO 优化（Vercel + sitemap.xml + robots.txt + GA4/Plausible）
- ✅ Day 4: 新增工具页（JSON 系、编码系、生成系、转换系，逐步扩充至 27 个）
- ✅ Day 5: 内容增强（FAQ、Related Tools 互链、示例、关键词覆盖）
- ✅ Day 6: 流量监控（GA4 全环境 + Plausible 仅生产）
- ✅ Day 7: 标准化流程（AGENTS.md 开发规范 + 8 步新增工具流程 + 自动循环）

> 每新增/下线一个工具，必须同步 **4 处**：工具页 + `tools.json` + 首页卡片 + `sitemap.xml`，详见 `AGENTS.md`「新增一个工具的标准流程（8 处）」。

## 📈 Analytics

- **GA4** `G-4CN4VLSYPY`：全环境加载（Layout 内 gtag 脚本）
- **Plausible** 域名 `tool-site-liart.vercel.app`：仅生产环境加载（`import.meta.env.PROD` 判定），本地 dev 不加载
- 修改数据域/事件需同步改 `src/layouts/Layout.astro`

## 🔧 自动化约定

- 自动循环（autoloop）每 2 小时运行一次，避开 DeepSeek 高峰时段（北京 9:00-12:00 / 14:00-18:00），状态记录在 `docs/autoloop-relay.md`。
- 全程自主运行：不因缺少用户输入而挂起，抉择默认走推荐方案并写入日志。
- 开发规范（技术栈、SEO 规则、代码规范、禁止事项）见 `AGENTS.md`。
