// 工具目录数据源：统一从 src/content/tools.json 读取并按功能域分组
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
