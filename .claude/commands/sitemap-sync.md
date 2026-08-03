# 同步 sitemap.xml

从 `src/content/tools.json`（status: live）重新生成 `public/sitemap.xml`，保证工具清单与站点地图一致。

## 流程

1. 读取 `src/content/tools.json`，收集所有 `status == "live"` 的 `url`
2. 确认首页 `/` 存在
3. 用实际部署域名 `https://tool-site-liart.vercel.app` 拼绝对 URL（不要用 astro.config.mjs 里的占位符 `https://your-tool-site.vercel.app`）
4. 重写 `public/sitemap.xml`：
   - `<urlset>` 含 `/` 与全部 live 工具 URL
   - 每个 `<url>` 含 `<loc>` 和 `<lastmod>`（新工具用当天日期，已有的尽量保留原 lastmod）
   - `<changefreq>weekly</changefreq>` + `<priority>`（首页 1.0，工具 0.8）
5. 验证 XML 格式合法（`xmllint --noout` 或 node 解析）

## 注意

- **跳过停用工具**：`_csv-to-json` 页面（下划线前缀不进路由）不应出现在 sitemap，历史遗留的该条目应删除
- 若 tools.json 有但页面文件缺失的 slug，报告出来（数据不同步）
- 若页面存在但 tools.json 缺失，报告出来
- 参考当前 sitemap 已有条目保留 `<lastmod>`，避免不必要重爬
