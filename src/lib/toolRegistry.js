// 工具目录数据源：统一从 src/content/tools.json 读取，按功能域分组并绑定统一线性 SVG 图标
import rawTools from '../content/tools.json';

// 下划线前缀页面（如 _csv-to-json.astro）不进路由，排除出导航
const EXCLUDED_SLUGS = new Set(['csv-to-json']);

// 5 个清晰的功能分组，兼顾高密度扫描与低认知负荷
export const GROUP_DEFS = [
  {
    id: 'converters',
    label: 'Data & Converters',
    shortLabel: 'Converters',
    categories: new Set(['converter', 'viewer']),
  },
  {
    id: 'encode',
    label: 'Encode & Security',
    shortLabel: 'Encode',
    categories: new Set(['encoder', 'security']),
  },
  {
    id: 'format',
    label: 'Formatters',
    shortLabel: 'Formatters',
    categories: new Set(['formatter']),
  },
  {
    id: 'inspect',
    label: 'Inspect & Compare',
    shortLabel: 'Inspect',
    categories: new Set(['validator', 'comparison', 'extractor']),
  },
  {
    id: 'generate',
    label: 'Generators & Utilities',
    shortLabel: 'Utilities',
    categories: new Set(['generator', 'design']),
  },
];

// 统一 24x24 线性图标路径（Lucide 风格，1.75px 描边）
const TOOL_ICON_PATHS = {
  'json-to-csv': '<rect x="3" y="4" width="18" height="16" rx="2"/><line x1="3" y1="10" x2="21" y2="10"/><line x1="9" y1="10" x2="9" y2="20"/><line x1="15" y1="10" x2="15" y2="20"/>',
  'jwt-decode': '<circle cx="7.5" cy="15.5" r="4.5"/><path d="m21 2-9.6 9.6"/><path d="m15.5 7.5 3 3L22 7l-3-3"/>',
  'json-beautifier': '<path d="M8 3H7a2 2 0 0 0-2 2v5a2 2 0 0 1-2 2 2 2 0 0 1 2 2v5c0 1.1.9 2 2 2h1"/><path d="M16 21h1a2 2 0 0 0 2-2v-5c0-1.1.9-2 2-2a2 2 0 0 1-2-2V5a2 2 0 0 0-2-2h-1"/>',
  'base64-encode-decode': '<rect x="14" y="14" width="4" height="6" rx="2"/><rect x="6" y="4" width="4" height="6" rx="2"/><path d="M6 20h4"/><path d="M14 10h4"/><path d="M6 14h2v6"/><path d="M14 4h2v6"/>',
  'url-encode-decode': '<path d="M9 17H7A5 5 0 0 1 7 7h2"/><path d="M15 7h2a5 5 0 1 1 0 10h-2"/><line x1="8" y1="12" x2="16" y2="12"/>',
  'json-validator': '<circle cx="12" cy="12" r="9"/><path d="m9 12 2 2 4-4"/>',
  'timestamp-converter': '<circle cx="12" cy="12" r="9"/><polyline points="12 7 12 12 15.5 14"/>',
  'md5-hash-generator': '<line x1="4" y1="9" x2="20" y2="9"/><line x1="4" y1="15" x2="20" y2="15"/><line x1="10" y1="3" x2="8" y2="21"/><line x1="16" y1="3" x2="14" y2="21"/>',
  'uuid-generator': '<path d="M12 10a2 2 0 0 0-2 2c0 1.02-.1 2.51-.26 4"/><path d="M14 13.12c0 2.38 0 6.38-1 8.88"/><path d="M17.29 21.02c.12-.6.43-2.3.5-3.02"/><path d="M2 12a10 10 0 0 1 18-6"/><path d="M2 16h.01"/><path d="M21.8 16c.2-2 .131-5.354 0-6"/><path d="M5 19.5C5.5 18 6 15 6 12a6 6 0 0 1 .34-2"/><path d="M8.65 22c.21-.66.45-1.32.57-2"/><path d="M9 6.8a6 6 0 0 1 9 5.2v2"/>',
  'json-diff': '<circle cx="6" cy="6" r="3"/><circle cx="18" cy="18" r="3"/><path d="M13 6h3a2 2 0 0 1 2 2v7"/><path d="M11 18H8a2 2 0 0 1-2-2V9"/>',
  'xml-to-json': '<polyline points="16 18 22 12 16 6"/><polyline points="8 6 2 12 8 18"/><line x1="14" y1="4" x2="10" y2="20"/>',
  'color-picker': '<circle cx="13.5" cy="6.5" r=".5" fill="currentColor"/><circle cx="17.5" cy="10.5" r=".5" fill="currentColor"/><circle cx="8.5" cy="7.5" r=".5" fill="currentColor"/><circle cx="6.5" cy="12.5" r=".5" fill="currentColor"/><path d="M12 2C6.5 2 2 6.5 2 12s4.5 10 10 10c.926 0 1.648-.746 1.648-1.688 0-.437-.18-.835-.437-1.125-.29-.289-.438-.652-.438-1.125a1.64 1.64 0 0 1 1.668-1.668h1.996c3.051 0 5.555-2.503 5.555-5.554C21.965 6.012 17.461 2 12 2z"/>',
  'password-generator': '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><path d="m9 12 2 2 4-4"/>',
  'qr-code-generator': '<rect x="3" y="3" width="6" height="6" rx="1"/><rect x="15" y="3" width="6" height="6" rx="1"/><rect x="3" y="15" width="6" height="6" rx="1"/><path d="M15 15h2v2h-2z"/><path d="M19 15h2v2h-2z"/><path d="M15 19h2v2h-2z"/><path d="M19 19h2v2h-2z"/>',
  'lorem-ipsum-generator': '<line x1="4" y1="6" x2="20" y2="6"/><line x1="4" y1="12" x2="16" y2="12"/><line x1="4" y1="18" x2="18" y2="18"/>',
  'regex-tester': '<path d="M17 3v10"/><path d="m12.67 5.5 8.66 5"/><path d="m12.67 10.5 8.66-5"/><circle cx="6" cy="18" r="2"/>',
  'hash-generator': '<rect x="4" y="11" width="16" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>',
  'json-minifier': '<polyline points="4 14 10 14 10 20"/><polyline points="20 10 14 10 14 4"/><line x1="14" y1="10" x2="21" y2="3"/><line x1="3" y1="21" x2="10" y2="14"/>',
  'html-escape': '<polyline points="16 18 22 12 16 6"/><polyline points="8 6 2 12 8 18"/>',
  'markdown-to-html': '<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="8" y1="13" x2="16" y2="13"/><line x1="8" y1="17" x2="13" y2="17"/>',
  'sql-formatter': '<ellipse cx="12" cy="5" rx="8" ry="3"/><path d="M4 5v14c0 1.66 3.58 3 8 3s8-1.34 8-3V5"/><path d="M4 12c0 1.66 3.58 3 8 3s8-1.34 8-3"/>',
  'yaml-to-json': '<path d="M8 6h13"/><path d="M8 12h13"/><path d="M8 18h13"/><path d="M3 6h.01"/><path d="M3 12h.01"/><path d="M3 18h.01"/>',
  'text-case-converter': '<polyline points="4 7 4 4 20 4 20 7"/><line x1="9" y1="20" x2="15" y2="20"/><line x1="12" y1="4" x2="12" y2="20"/>',
  'number-base-converter': '<rect x="4" y="3" width="16" height="18" rx="2"/><line x1="8" y1="7" x2="16" y2="7"/><line x1="8" y1="12" x2="10" y2="12"/><line x1="14" y1="12" x2="16" y2="12"/><line x1="8" y1="16" x2="10" y2="16"/><line x1="14" y1="16" x2="16" y2="16"/>',
  'css-formatter': '<line x1="4" y1="21" x2="4" y2="14"/><line x1="4" y1="10" x2="4" y2="3"/><line x1="12" y1="21" x2="12" y2="12"/><line x1="12" y1="8" x2="12" y2="3"/><line x1="20" y1="21" x2="20" y2="16"/><line x1="20" y1="12" x2="20" y2="3"/><line x1="2" y1="14" x2="6" y2="14"/><line x1="10" y1="8" x2="14" y2="8"/><line x1="18" y1="16" x2="22" y2="16"/>',
  'word-counter': '<path d="M13 4v16"/><path d="M17 4v16"/><path d="M19 4H9.5a4.5 4.5 0 0 0 0 9H13"/>',
  'text-diff': '<rect x="3" y="4" width="18" height="16" rx="2"/><line x1="12" y1="4" x2="12" y2="20"/>',
  'json-to-yaml': '<polygon points="12 2 2 7 12 12 22 7 12 2"/><polyline points="2 12 12 17 22 12"/><polyline points="2 17 12 22 22 17"/>',
  'html-previewer': '<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7Z"/><circle cx="12" cy="12" r="3"/>',
  'unit-converter': '<path d="M21.3 15.3a2.4 2.4 0 0 1 0 3.4l-2.6 2.6a2.4 2.4 0 0 1-3.4 0L2.7 8.7a2.41 2.41 0 0 1 0-3.4l2.6-2.6a2.41 2.41 0 0 1 3.4 0Z"/><path d="m14.5 12.5 2-2"/><path d="m11.5 9.5 2-2"/><path d="m8.5 6.5 2-2"/><path d="m17.5 15.5 2-2"/>',
  'csv-viewer': '<rect x="3" y="3" width="18" height="18" rx="2"/><line x1="3" y1="9" x2="21" y2="9"/><line x1="3" y1="15" x2="21" y2="15"/><line x1="9" y1="3" x2="9" y2="21"/>',
  'base64-image': '<rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="8.5" cy="8.5" r="1.5"/><polyline points="21 15 16 10 5 21"/>',
  'text-to-slug': '<path d="M12 2H2v10l9.29 9.29c.94.94 2.48.94 3.42 0l6.58-6.58c.94-.94.94-2.48 0-3.42L12 2Z"/><path d="M7 7h.01"/>',
  'email-extractor': '<rect x="2" y="4" width="20" height="16" rx="2"/><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/>',
  'json-flatten': '<line x1="4" y1="12" x2="20" y2="12"/><polyline points="9 6 12 3 15 6"/><polyline points="9 18 12 21 15 18"/>',
  'xml-formatter': '<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><path d="m10 13-2 2 2 2"/><path d="m14 17 2-2-2-2"/>',
  'text-sorter': '<path d="m3 16 4 4 4-4"/><path d="M7 20V4"/><path d="m21 8-4-4-4 4"/><path d="M17 4v16"/>',
  'json-to-typescript': '<polyline points="4 17 10 11 4 5"/><line x1="12" y1="19" x2="20" y2="19"/>',
  'html-to-text': '<path d="M4 7V4h16v3"/><path d="M5 20h6"/><path d="M13 4 8 20"/><path d="m15 15 5 5"/><path d="m20 15-5 5"/>',
};

const FALLBACK_ICON_PATH = '<rect x="3" y="3" width="18" height="18" rx="2"/><line x1="9" y1="9" x2="15" y2="15"/>';

// 提取简洁单句摘要，去除模板化“No signup required / online for free”噪声
function summarizeDescription(desc) {
  if (!desc) return '';
  const firstSentence = desc.split(/(?<=\.)\s+/)[0] || desc;
  return firstSentence
    .replace(/\s+online for free\.?$/i, '.')
    .replace(/\s+for free\.?$/i, '.')
    .trim();
}

function resolveGroupId(category) {
  const match = GROUP_DEFS.find((g) => g.categories.has(category));
  return match ? match.id : 'converters';
}

export const LIVE_TOOLS = rawTools
  .filter((tool) => tool.status === 'live' && !EXCLUDED_SLUGS.has(tool.slug))
  .map((tool) => ({
    slug: tool.slug,
    title: tool.title,
    shortTitle: tool.shortTitle || tool.title,
    summary: summarizeDescription(tool.description),
    category: tool.category,
    groupId: resolveGroupId(tool.category),
    url: tool.url || `/tools/${tool.slug}`,
    iconPath: TOOL_ICON_PATHS[tool.slug] || FALLBACK_ICON_PATH,
    keywords: Array.isArray(tool.keywords) ? tool.keywords : [],
    // 侧栏用紧凑索引，减少每页重复 HTML 体积
    sidebarSearchText: [tool.shortTitle, tool.slug, tool.category]
      .filter(Boolean)
      .join(' ')
      .toLowerCase(),
    searchText: [
      tool.shortTitle,
      tool.title,
      tool.slug,
      tool.category,
      ...(Array.isArray(tool.keywords) ? tool.keywords : []),
    ]
      .filter(Boolean)
      .join(' ')
      .toLowerCase(),
  }));

export const TOOL_GROUPS = GROUP_DEFS.map((group) => ({
  ...group,
  tools: LIVE_TOOLS.filter((tool) => tool.groupId === group.id),
})).filter((group) => group.tools.length > 0);

export function findToolByPath(pathname) {
  const normalized = pathname.replace(/\/+$/, '');
  return LIVE_TOOLS.find((tool) => tool.url === normalized) || null;
}
