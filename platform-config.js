// 全平台统一配置模块：API 实际价格、SKU 套餐、域名映射、统一 API 调用日志读取（仅超级管理员后台可编辑价格/SKU/域名，全端只读同步）
const GLOBAL_API_PRICE_KEY = 'geo-oem-global-api-prices-v1';
const GLOBAL_SKU_CFG_KEY = 'geo-oem-global-sku-v1';
const GLOBAL_DOMAIN_CFG_KEY = 'geo-oem-domain-cfg-v1';
const GLOBAL_API_LOG_STORAGE_KEY = 'geo-oem-api-cfg-v5';

const GLOBAL_API_PRICE_ITEMS = Object.freeze([
  { key: 'keywordTool',      apiKey: 'kw_recommend',       authScope: 'sales', salesQuotaKey: 'keywords',  group: '售前规划',       name: '推词 API',           path: '/v1/geo/keywords/recommend',  mode: 'unit',   unit: '次', defaultCents: 500,  desc: '须登录销售账号：不单独划销售额度，按次直接从代理商总账户余额实扣' },
  { key: 'quote',            apiKey: 'quote',              authScope: 'sales', salesQuotaKey: 'quote',     group: '售前规划',       name: '报价 API',           path: '/v1/geo/presales/quote',      mode: 'unit',   unit: '次', defaultCents: 300,  desc: '须登录销售账号：不单独划销售额度，按次直接从代理商总账户余额实扣' },
  { key: 'baseline',         apiKey: 'baseline',           authScope: 'sales', salesQuotaKey: 'baseline',  group: '售前规划',       name: '基线 API',           path: '/v1/geo/baseline/check',      mode: 'unit',   unit: '次', defaultCents: 1500, desc: '须登录销售账号：不单独划销售额度，按次直接从代理商总账户余额实扣' },
  { key: 'presales',         apiKey: 'diagnosis',          authScope: 'sales', salesQuotaKey: 'diagnosis', group: '售前规划',       name: '诊断报告 API',       path: '/v1/geo/report/diagnosis',    mode: 'unit',   unit: '份', defaultCents: 2500, desc: '须登录销售账号：不单独划销售额度，按份直接从代理商总账户余额实扣' },
  { key: 'kbMarketing',      apiKey: 'kb_marketing',       authScope: 'order', orderQuotaKey: 'kbMarketing', group: '知识底座',     name: '企业营销知识库 API', path: '/v1/geo/knowledge/marketing', mode: 'unit',   unit: '次', defaultCents: 400,  desc: '须登录已授权订单账号：扣本单套餐额度 ¥0，超额走套餐扩容' },
  { key: 'kwExpand',         apiKey: 'kw_expand',          authScope: 'order', orderQuotaKey: 'kwExpand',    group: '内容生产与分发', name: '生词 API',           path: '/v1/geo/keywords/expand',     mode: 'unit',   unit: '次', defaultCents: 200,  desc: '须登录已授权订单账号：扣本单套餐额度 ¥0，超额走套餐扩容' },
  { key: 'articles',         apiKey: 'content_gen',        authScope: 'order', orderQuotaKey: 'articles',    group: '内容生产与分发', name: '生文 API',           path: '/v1/geo/content/generate',    mode: 'unit',   unit: '篇', defaultCents: 350,  desc: '须登录已授权订单账号：扣本单套餐额度 ¥0，超额走套餐扩容' },
  { key: 'imageText',        apiKey: 'image_text',         authScope: 'order', orderQuotaKey: 'imageText',   group: '内容生产与分发', name: '图文 API',           path: '/v1/geo/content/image-text',  mode: 'unit',   unit: '篇', defaultCents: 600,  desc: '须登录已授权订单账号：扣本单套餐额度 ¥0，超额走套餐扩容' },
  { key: 'videoGen',         apiKey: 'video_gen',          authScope: 'order', orderQuotaKey: 'videoGen',    group: '内容生产与分发', name: '生视频 API',         path: '/v1/geo/content/video',       mode: 'unit',   unit: '条', defaultCents: 1500, desc: '须登录已授权订单账号：扣本单套餐额度 ¥0，超额走套餐扩容' },
  { key: 'sourceSpend',      apiKey: 'source_pub',         authScope: 'order',                              group: '内容生产与分发', name: '发文（信源）API',     path: '/v1/geo/source/publish',      mode: 'factor', unit: '倍', defaultCents: 120,  desc: '须登录已授权订单账号：按媒体标价从本单信源余额实扣' },
  { key: 'crawlCount',       apiKey: 'crawler',            authScope: 'order', orderQuotaKey: 'crawl',       group: '监测复盘',       name: '爬虫 API',           path: '/v1/geo/crawler/rank',        mode: 'unit',   unit: '次', defaultCents: 200,  desc: '须登录已授权订单账号：扣本单套餐额度 ¥0（不返回爬虫明细数据）' },
  { key: 'afterSalesReport', apiKey: 'after_sales_report', authScope: 'order',                              group: '监测复盘',       name: '售后报告 API',       path: '/v1/geo/report/after-sales',  mode: 'unit',   unit: '份', defaultCents: 2500, desc: '须登录已授权订单账号：同交付报告，按份扣代理商余额' },
  { key: 'weeklyReport',     apiKey: 'weekly_report',      authScope: 'order',                              group: '监测复盘',       name: '周报 API',           path: '/v1/geo/report/weekly',       mode: 'free',   unit: '份', defaultCents: 0,    desc: '须登录已授权订单账号：不单独收费 ¥0，随爬虫计费' }
]);

const DEFAULT_GLOBAL_API_CENTS = Object.freeze(
  Object.fromEntries(GLOBAL_API_PRICE_ITEMS.map(item => [item.key, item.defaultCents]))
);

const DEFAULT_GLOBAL_SKU_CONFIG = Object.freeze({
  '服务版': [
    {
      tier: 1, name: '基础套餐', fullName: '基础版套餐', shortBadge: '基础套餐',
      advise: '建议优化 1 个词×平台使用', sub: '适合单核心词 × 单重点平台试水',
      months: 3, price: 2700, enabled: true, sourceLimit: 3000,
      quotas: { kbMarketing: 6, kwExpand: 15, articles: 40, imageText: 10, videoGen: 3, crawlLimit: 80 }
    },
    {
      tier: 3, name: '进阶套餐', fullName: '进阶版套餐', shortBadge: '进阶套餐',
      advise: '建议优化 3 个词×平台使用', sub: '如 1 词×3 平台 或 3 词×1 平台',
      months: 3, price: 4500, enabled: true, sourceLimit: 5000,
      quotas: { kbMarketing: 10, kwExpand: 30, articles: 80, imageText: 20, videoGen: 5, crawlLimit: 150 }
    },
    {
      tier: 5, name: '顶配套餐', fullName: '顶配版套餐', shortBadge: '顶配套餐',
      advise: '建议优化 5 个词×平台使用', sub: '适合多核心词、多 AI 平台矩阵覆盖',
      months: 3, price: 6750, enabled: true, sourceLimit: 8000,
      quotas: { kbMarketing: 15, kwExpand: 50, articles: 150, imageText: 35, videoGen: 8, crawlLimit: 240 }
    }
  ],
  '工具版': [
    {
      tier: 1, name: '基础套餐', fullName: '基础版套餐', shortBadge: '基础套餐',
      advise: '建议优化 1 个词×平台使用', sub: '适合单核心词 × 单重点平台试水',
      months: 3, price: 900, enabled: true, sourceLimit: 1500,
      quotas: { kbMarketing: 4, kwExpand: 20, articles: 60, imageText: 15, videoGen: 4, crawlLimit: 60 }
    },
    {
      tier: 3, name: '进阶套餐', fullName: '进阶版套餐', shortBadge: '进阶套餐',
      advise: '建议优化 3 个词×平台使用', sub: '如 1 词×3 平台 或 3 词×1 平台',
      months: 3, price: 1500, enabled: true, sourceLimit: 3000,
      quotas: { kbMarketing: 8, kwExpand: 40, articles: 120, imageText: 30, videoGen: 8, crawlLimit: 100 }
    },
    {
      tier: 5, name: '顶配套餐', fullName: '顶配版套餐', shortBadge: '顶配套餐',
      advise: '建议优化 5 个词×平台使用', sub: '适合多核心词、多 AI 平台矩阵覆盖',
      months: 3, price: 2250, enabled: true, sourceLimit: 5000,
      quotas: { kbMarketing: 12, kwExpand: 60, articles: 200, imageText: 50, videoGen: 12, crawlLimit: 160 }
    }
  ]
});

const DEFAULT_GLOBAL_DOMAIN_CFGS = Object.freeze({
  'OEM-001': {
    source: '代理商自有',
    domain: 'geo.qingyugrowth.com',
    status: '已部署生效',
    httpsEnabled: true,
    cnameTarget: 'oem-01.geo-cloud-edge.cn',
    updatedAt: '2026-11-12 14:20',
    note: '托管云端已完成专属域名映射与 HTTPS 证书绑定'
  },
  'OEM-002': {
    source: '总部代购',
    domain: 'ai.harborgrowth.cn',
    status: '待解析验证',
    httpsEnabled: false,
    cnameTarget: 'oem-02.geo-cloud-edge.cn',
    updatedAt: '2026-11-18 16:40',
    note: '已完成域名采购，待 DNS CNAME 生效并签发 SSL 证书'
  },
  'OEM-003': {
    source: '代理商自有',
    domain: '',
    status: '未配置',
    httpsEnabled: false,
    cnameTarget: 'oem-03.geo-cloud-edge.cn',
    updatedAt: '',
    note: ''
  }
});

// 统一遵循「API 调用须登录订单账号或销售账号，与网页端共用同一套额度与扣费逻辑」
const SEED_PARTNER_API_LOGS = Object.freeze({
  'OEM-001': [
    { id: 'REQ-883120', accountType: 'order', orderId: 'GEO-261107', customer: '远山智能', version: '服务版', modKey: 'after_sales_report', mod: '售后报告 API', path: '/v1/geo/report/after-sales', billingMode: '按份收费', quotaNote: '扣代理商余额', callTime: '2026-12-03 11:18:10', billTime: '2026-12-03 11:18:12', ms: 1850, status: 200, qty: '1 份', cost: 25.00, after: 18640.00 },
    { id: 'REQ-883108', accountType: 'order', orderId: 'GEO-261107', customer: '远山智能', version: '服务版', modKey: 'source_pub', mod: '发文（信源）API', path: '/v1/geo/source/publish', billingMode: '订单信源余额', quotaNote: '扣本单信源余额', callTime: '2026-12-03 09:45:21', billTime: '2026-12-03 09:45:23', ms: 610, status: 200, qty: '1 篇', cost: 48.00, after: 18665.00 },
    { id: 'REQ-883095', accountType: 'order', orderId: 'GEO-261107', customer: '远山智能', version: '服务版', modKey: 'content_gen', mod: '生文 API', path: '/v1/geo/content/generate', billingMode: '套餐额度抵扣', quotaNote: '扣套餐 1 篇（余 48）', callTime: '2026-12-02 16:40:12', billTime: '2026-12-02 16:40:14', ms: 1540, status: 200, qty: '1 篇', cost: 0.00, after: 18665.00 },
    { id: 'REQ-883082', accountType: 'order', orderId: 'GEO-261104', customer: '知禾软件', version: '工具版', modKey: 'crawler', mod: '爬虫 API', path: '/v1/geo/crawler/rank', billingMode: '套餐额度抵扣', quotaNote: '扣套餐 1 次（余 18）', callTime: '2026-12-02 14:22:08', billTime: '2026-12-02 14:22:09', ms: 310, status: 200, qty: '1 次', cost: 0.00, after: 18665.00 },
    { id: 'REQ-883068', accountType: 'order', orderId: 'GEO-261107', customer: '远山智能', version: '服务版', modKey: 'video_gen', mod: '生视频 API', path: '/v1/geo/content/video', billingMode: '套餐额度抵扣', quotaNote: '扣套餐 1 条（余 3）', callTime: '2026-12-02 11:05:33', billTime: '2026-12-02 11:05:37', ms: 3290, status: 200, qty: '1 条', cost: 0.00, after: 18795.00 },
    { id: 'REQ-883051', accountType: 'order', orderId: 'GEO-261104', customer: '知禾软件', version: '工具版', modKey: 'image_text', mod: '图文 API', path: '/v1/geo/content/image-text', billingMode: '套餐额度抵扣', quotaNote: '扣套餐 1 篇（余 19）', callTime: '2026-12-01 17:12:40', billTime: '2026-12-01 17:12:42', ms: 1760, status: 200, qty: '1 篇', cost: 0.00, after: 18795.00 },
    { id: 'REQ-883039', accountType: 'sales', orderId: 'SALES-陈乔', customer: '销售账号 · 陈乔', version: '销售账号', modKey: 'diagnosis', mod: '诊断报告 API', path: '/v1/geo/report/diagnosis', billingMode: '扣代理商总账户', quotaNote: '直接扣代理商余额', callTime: '2026-12-01 15:30:19', billTime: '2026-12-01 15:30:22', ms: 2210, status: 200, qty: '1 份', cost: 25.00, after: 18795.00 },
    { id: 'REQ-883011', accountType: 'sales', orderId: 'SALES-林佳', customer: '销售账号 · 林佳', version: '销售账号', modKey: 'quote', mod: '报价 API', path: '/v1/geo/presales/quote', billingMode: '扣代理商总账户', quotaNote: '直接扣代理商余额', callTime: '2026-12-01 14:18:22', billTime: '2026-12-01 14:18:23', ms: 350, status: 200, qty: '1 次', cost: 3.00, after: 18820.00 },
    { id: 'REQ-883024', accountType: 'sales', orderId: 'SALES-陈乔', customer: '销售账号 · 陈乔', version: '销售账号', modKey: 'kw_recommend', mod: '推词 API', path: '/v1/geo/keywords/recommend', billingMode: '扣代理商总账户', quotaNote: '直接扣代理商余额', callTime: '2026-12-01 14:15:04', billTime: '2026-12-01 14:15:05', ms: 480, status: 200, qty: '1 次', cost: 5.00, after: 18823.00 },
    { id: 'REQ-883002', accountType: 'order', orderId: 'GEO-261098', customer: '木石家居', version: '服务版', modKey: 'weekly_report', mod: '周报 API', path: '/v1/geo/report/weekly', billingMode: '含于爬虫计费', quotaNote: '随爬虫计费', callTime: '2026-12-01 10:00:11', billTime: '2026-12-01 10:00:13', ms: 1620, status: 200, qty: '1 份', cost: 0.00, after: 18828.00 },
    { id: 'REQ-882914', accountType: 'order', orderId: 'GEO-261107', customer: '远山智能', version: '服务版', modKey: 'kb_marketing', mod: '企业营销知识库 API', path: '/v1/geo/knowledge/marketing', billingMode: '套餐额度抵扣', quotaNote: '扣套餐 1 次（余 6）', callTime: '2026-11-19 13:52:09', billTime: '2026-11-19 13:52:10', ms: 640, status: 200, qty: '1 次', cost: 0.00, after: 23333.00 },
    { id: 'REQ-882840', accountType: 'order', orderId: 'GEO-261098', customer: '木石家居', version: '服务版', modKey: 'crawler', mod: '爬虫 API', path: '/v1/geo/crawler/rank', billingMode: '套餐额度抵扣', quotaNote: '扣套餐 1 次（余 42）', callTime: '2026-11-18 19:05:11', billTime: '2026-11-18 19:05:12', ms: 290, status: 200, qty: '1 次', cost: 0.00, after: 23373.00 },
    { id: 'REQ-882811', accountType: 'order', orderId: 'GEO-261107', customer: '远山智能', version: '服务版', modKey: 'source_pub', mod: '发文（信源）API', path: '/v1/geo/source/publish', billingMode: '订单信源余额', quotaNote: '扣本单信源余额', callTime: '2026-11-18 17:05:33', billTime: '2026-11-18 17:05:34', ms: 620, status: 200, qty: '1 篇', cost: 48.00, after: 23373.00 },
    { id: 'REQ-882765', accountType: 'sales', orderId: 'SALES-陈乔', customer: '销售账号 · 陈乔', version: '销售账号', modKey: 'baseline', mod: '基线 API', path: '/v1/geo/baseline/check', billingMode: '扣代理商总账户', quotaNote: '直接扣代理商余额', callTime: '2026-11-17 15:22:04', billTime: '2026-11-17 15:22:06', ms: 1440, status: 200, qty: '1 次', cost: 15.00, after: 23373.00 },
    { id: 'REQ-882712', accountType: 'order', orderId: 'GEO-261104', customer: '知禾软件', version: '工具版', modKey: 'kw_expand', mod: '生词 API', path: '/v1/geo/keywords/expand', billingMode: '套餐额度抵扣', quotaNote: '扣套餐 1 次（余 22）', callTime: '2026-11-16 10:18:47', billTime: '2026-11-16 10:18:48', ms: 445, status: 200, qty: '1 次', cost: 0.00, after: 27873.00 }
  ],
  'OEM-002': [
    { id: 'REQ-771208', accountType: 'order', orderId: 'GEO-261092', customer: '恒拓精密', version: '服务版', modKey: 'after_sales_report', mod: '售后报告 API', path: '/v1/geo/report/after-sales', billingMode: '按份收费', quotaNote: '扣代理商余额', callTime: '2026-12-02 15:40:12', billTime: '2026-12-02 15:40:14', ms: 1790, status: 200, qty: '1 份', cost: 25.00, after: 3850.00 },
    { id: 'REQ-771195', accountType: 'order', orderId: 'GEO-261092', customer: '恒拓精密', version: '服务版', modKey: 'source_pub', mod: '发文（信源）API', path: '/v1/geo/source/publish', billingMode: '订单信源余额', quotaNote: '扣本单信源余额', callTime: '2026-12-02 11:20:05', billTime: '2026-12-02 11:20:07', ms: 590, status: 200, qty: '1 篇', cost: 48.00, after: 3875.00 },
    { id: 'REQ-771182', accountType: 'order', orderId: 'GEO-261091', customer: '澜桥仪器', version: '工具版', modKey: 'kb_marketing', mod: '企业营销知识库 API', path: '/v1/geo/knowledge/marketing', billingMode: '套餐额度抵扣', quotaNote: '扣套餐 1 次（余 5）', callTime: '2026-12-01 16:08:30', billTime: '2026-12-01 16:08:31', ms: 610, status: 200, qty: '1 次', cost: 0.00, after: 3875.00 },
    { id: 'REQ-771164', accountType: 'sales', orderId: 'SALES-姚琪', customer: '销售账号 · 姚琪', version: '销售账号', modKey: 'baseline', mod: '基线 API', path: '/v1/geo/baseline/check', billingMode: '扣代理商总账户', quotaNote: '直接扣代理商余额', callTime: '2026-12-01 10:35:18', billTime: '2026-12-01 10:35:20', ms: 1420, status: 200, qty: '1 次', cost: 15.00, after: 3875.00 },
    { id: 'REQ-771012', accountType: 'order', orderId: 'GEO-261092', customer: '恒拓精密', version: '服务版', modKey: 'content_gen', mod: '生文 API', path: '/v1/geo/content/generate', billingMode: '套餐额度抵扣', quotaNote: '扣套餐 1 篇（余 46）', callTime: '2026-11-18 16:12:40', billTime: '2026-11-18 16:12:42', ms: 1490, status: 200, qty: '1 篇', cost: 0.00, after: 3890.00 },
    { id: 'REQ-771005', accountType: 'order', orderId: 'GEO-261091', customer: '澜桥仪器', version: '工具版', modKey: 'crawler', mod: '爬虫 API', path: '/v1/geo/crawler/rank', billingMode: '套餐额度抵扣', quotaNote: '扣套餐 1 次（余 61）', callTime: '2026-11-17 11:05:22', billTime: '2026-11-17 11:05:23', ms: 305, status: 200, qty: '1 次', cost: 0.00, after: 3890.00 }
  ],
  'OEM-003': [
    { id: 'REQ-660102', accountType: 'order', orderId: 'GEO-261086', customer: '松石科技', version: '服务版', modKey: 'kw_expand', mod: '生词 API', path: '/v1/geo/keywords/expand', billingMode: '套餐额度抵扣', quotaNote: '扣套餐 1 次（余 18）', callTime: '2026-11-12 14:20:09', billTime: '2026-11-12 14:20:10', ms: 420, status: 200, qty: '1 次', cost: 0.00, after: 0.00 },
    { id: 'REQ-660101', accountType: 'sales', orderId: 'SALES-江禾', customer: '销售账号 · 江禾', version: '销售账号', modKey: 'kw_recommend', mod: '推词 API', path: '/v1/geo/keywords/recommend', billingMode: '扣代理商总账户', quotaNote: '直接扣代理商余额', callTime: '2026-11-11 10:05:11', billTime: '2026-11-11 10:05:12', ms: 460, status: 200, qty: '1 次', cost: 5.00, after: 0.00 }
  ]
});

function _pcClone(obj) {
  return JSON.parse(JSON.stringify(obj));
}

function getGlobalApiPriceCents() {
  try {
    const raw = JSON.parse(localStorage.getItem(GLOBAL_API_PRICE_KEY) || 'null');
    if (raw && typeof raw === 'object') {
      const merged = { ...DEFAULT_GLOBAL_API_CENTS };
      for (const item of GLOBAL_API_PRICE_ITEMS) {
        if (item.mode === 'free') {
          merged[item.key] = 0;
        } else if (typeof raw[item.key] === 'number' && Number.isFinite(raw[item.key]) && raw[item.key] >= 0) {
          merged[item.key] = Math.round(raw[item.key]);
        }
      }
      return merged;
    }
  } catch {}
  return { ...DEFAULT_GLOBAL_API_CENTS };
}

function saveGlobalApiPriceCents(next) {
  const merged = { ...DEFAULT_GLOBAL_API_CENTS };
  for (const item of GLOBAL_API_PRICE_ITEMS) {
    if (item.mode === 'free') {
      merged[item.key] = 0;
    } else if (next && typeof next[item.key] === 'number' && Number.isFinite(next[item.key]) && next[item.key] >= 0) {
      merged[item.key] = Math.round(next[item.key]);
    }
  }
  try {
    localStorage.setItem(GLOBAL_API_PRICE_KEY, JSON.stringify(merged));
    return true;
  } catch {
    return false;
  }
}

function resetGlobalApiPriceCents() {
  return saveGlobalApiPriceCents(DEFAULT_GLOBAL_API_CENTS);
}

function getGlobalApiRates() {
  const c = getGlobalApiPriceCents();
  return {
    keywordTool:      c.keywordTool / 100,
    quote:            c.quote / 100,
    presales:         c.presales / 100,
    kbMarketing:      c.kbMarketing / 100,
    kwExpand:         c.kwExpand / 100,
    articles:         c.articles / 100,
    imageText:        c.imageText / 100,
    videoGen:         c.videoGen / 100,
    crawl:            c.crawlCount / 100,
    crawlCount:       c.crawlCount / 100,
    baseline:         c.baseline / 100,
    afterSalesReport: c.afterSalesReport / 100,
    weeklyReport:     0,
    sourceFactor:     c.sourceSpend / 100
  };
}

function _normalizeSkuItem(def, raw) {
  if (!raw || typeof raw !== 'object') return _pcClone(def);
  const qRaw = raw.quotas && typeof raw.quotas === 'object' ? raw.quotas : {};
  const qDef = def.quotas;
  const fullName = String(raw.fullName || def.fullName).trim() || def.fullName;
  const shortBadge = String(raw.shortBadge || fullName.replace(/版套餐$/, '套餐')).trim() || def.shortBadge;
  return {
    tier: def.tier,
    name: shortBadge,
    fullName,
    shortBadge,
    advise: String(raw.advise ?? def.advise).trim() || def.advise,
    sub: String(raw.sub ?? def.sub).trim() || def.sub,
    months: 3,
    price: Number.isFinite(Number(raw.price)) && Number(raw.price) >= 0 ? Number(Number(raw.price).toFixed(2)) : def.price,
    enabled: typeof raw.enabled === 'boolean' ? raw.enabled : true,
    sourceLimit: Number.isFinite(Number(raw.sourceLimit)) && Number(raw.sourceLimit) >= 0 ? Math.round(Number(raw.sourceLimit)) : def.sourceLimit,
    quotas: {
      kbMarketing: Number.isFinite(Number(qRaw.kbMarketing)) && Number(qRaw.kbMarketing) >= 0 ? Math.round(Number(qRaw.kbMarketing)) : qDef.kbMarketing,
      kwExpand:    Number.isFinite(Number(qRaw.kwExpand))    && Number(qRaw.kwExpand)    >= 0 ? Math.round(Number(qRaw.kwExpand))    : qDef.kwExpand,
      articles:    Number.isFinite(Number(qRaw.articles))    && Number(qRaw.articles)    >= 0 ? Math.round(Number(qRaw.articles))    : qDef.articles,
      imageText:   Number.isFinite(Number(qRaw.imageText))   && Number(qRaw.imageText)   >= 0 ? Math.round(Number(qRaw.imageText))   : qDef.imageText,
      videoGen:    Number.isFinite(Number(qRaw.videoGen))    && Number(qRaw.videoGen)    >= 0 ? Math.round(Number(qRaw.videoGen))    : qDef.videoGen,
      crawlLimit:  Number.isFinite(Number(qRaw.crawlLimit))  && Number(qRaw.crawlLimit)  >= 0 ? Math.round(Number(qRaw.crawlLimit))  : qDef.crawlLimit
    }
  };
}

function getGlobalSkuConfig() {
  const result = _pcClone(DEFAULT_GLOBAL_SKU_CONFIG);
  try {
    const raw = JSON.parse(localStorage.getItem(GLOBAL_SKU_CFG_KEY) || 'null');
    if (raw && typeof raw === 'object') {
      for (const ver of ['服务版', '工具版']) {
        const list = Array.isArray(raw[ver]) ? raw[ver] : [];
        result[ver] = DEFAULT_GLOBAL_SKU_CONFIG[ver].map(def => {
          const hit = list.find(x => Number(x?.tier) === def.tier);
          return _normalizeSkuItem(def, hit);
        });
        if (!result[ver].some(x => x.enabled)) result[ver][0].enabled = true;
      }
    }
  } catch {}
  return result;
}

function saveGlobalSkuConfig(next) {
  const clean = { '服务版': [], '工具版': [] };
  for (const ver of ['服务版', '工具版']) {
    const list = Array.isArray(next?.[ver]) ? next[ver] : [];
    clean[ver] = DEFAULT_GLOBAL_SKU_CONFIG[ver].map(def => {
      const hit = list.find(x => Number(x?.tier) === def.tier);
      return _normalizeSkuItem(def, hit);
    });
    if (!clean[ver].some(x => x.enabled)) clean[ver][0].enabled = true;
  }
  try {
    localStorage.setItem(GLOBAL_SKU_CFG_KEY, JSON.stringify(clean));
    return true;
  } catch {
    return false;
  }
}

function resetGlobalSkuConfig() {
  return saveGlobalSkuConfig(_pcClone(DEFAULT_GLOBAL_SKU_CONFIG));
}

function getGlobalSkuItem(version, tier = 3) {
  const ver = version === '工具版' ? '工具版' : '服务版';
  const cfg = getGlobalSkuConfig()[ver];
  return cfg.find(x => x.tier === Number(tier)) || cfg.find(x => x.tier === 3) || cfg[0];
}

function getEnabledSkuItems(version) {
  const ver = version === '工具版' ? '工具版' : '服务版';
  const list = getGlobalSkuConfig()[ver].filter(x => x.enabled);
  return list.length ? list : [getGlobalSkuConfig()[ver][0]];
}

function getGlobalTierInfo(tier = 3, version = '服务版') {
  const item = getGlobalSkuItem(version, tier);
  return {
    name: item.name,
    fullName: item.fullName,
    shortBadge: item.shortBadge,
    advise: item.advise,
    sub: item.sub
  };
}

function getGlobalDomainMap() {
  const base = _pcClone(DEFAULT_GLOBAL_DOMAIN_CFGS);
  try {
    const raw = JSON.parse(localStorage.getItem(GLOBAL_DOMAIN_CFG_KEY) || 'null');
    if (raw && typeof raw === 'object') {
      for (const [pid, cfg] of Object.entries(raw)) {
        if (!cfg || typeof cfg !== 'object') continue;
        const def = base[pid] || {
          source: '代理商自有',
          domain: '',
          status: '未配置',
          httpsEnabled: false,
          cnameTarget: `oem-${pid.toLowerCase()}.geo-cloud-edge.cn`,
          updatedAt: '',
          note: ''
        };
        const st = cfg.status === '待部署审核' ? '待解析验证' : (cfg.status || def.status);
        base[pid] = {
          ...def,
          ...cfg,
          source: cfg.source || def.source || '代理商自有',
          status: st
        };
      }
    }
  } catch {}
  return base;
}

function getGlobalDomainCfg(pid) {
  const map = getGlobalDomainMap();
  return map[pid] || {
    source: '代理商自有',
    domain: '',
    status: '未配置',
    httpsEnabled: false,
    cnameTarget: `oem-${String(pid || 'custom').toLowerCase()}.geo-cloud-edge.cn`,
    updatedAt: '',
    note: ''
  };
}

function saveGlobalDomainCfg(pid, patch) {
  const map = getGlobalDomainMap();
  const cur = getGlobalDomainCfg(pid);
  map[pid] = { ...cur, ...patch };
  try {
    localStorage.setItem(GLOBAL_DOMAIN_CFG_KEY, JSON.stringify(map));
    return map[pid];
  } catch {
    return map[pid];
  }
}

function getAllPartnerApiLogs(partnerIds = []) {
  let stored = {};
  try {
    stored = JSON.parse(localStorage.getItem(GLOBAL_API_LOG_STORAGE_KEY) || '{}') || {};
  } catch {}
  const allPids = [...new Set([...partnerIds, ...Object.keys(SEED_PARTNER_API_LOGS), ...Object.keys(stored)])];
  const merged = [];
  for (const pid of allPids) {
    const liveLogs = Array.isArray(stored?.[pid]?.logs) ? stored[pid].logs : [];
    const seedLogs = SEED_PARTNER_API_LOGS[pid] || [];
    const seen = new Set();
    for (const log of [...liveLogs, ...seedLogs]) {
      if (!log || !log.id) continue;
      const uid = pid + '::' + log.id;
      if (seen.has(uid)) continue;
      seen.add(uid);
      const isSales = log.accountType === 'sales' || String(log.orderId || '').startsWith('SALES-');
      const billingMode = log.billingMode === '销售月额度实扣' ? '扣代理商总账户' : log.billingMode;
      const quotaNote = isSales && String(log.quotaNote || '').includes('月额度') ? '直接扣代理商余额' : log.quotaNote;
      merged.push({
        ...log,
        billingMode,
        quotaNote,
        partner: pid,
        accountType: isSales ? 'sales' : 'order'
      });
    }
  }
  return merged.sort((a, b) => String(b.billTime || b.callTime || '').localeCompare(String(a.billTime || a.callTime || '')));
}

const LEGACY_SEED_REQ_MAP = Object.freeze({
  'LS-1208': 'REQ-883120',
  'LS-1207': 'REQ-771208',
  'LS-1205': 'REQ-883039',
  'LS-1204': 'REQ-883011',
  'LS-1203': 'REQ-883024',
  'LS-1202': 'REQ-771164'
});

const API_MOD_TO_LEDGER_TYPE = Object.freeze({
  kw_recommend:       '推词',
  quote:              '售前报价',
  baseline:           '售前基线测算',
  diagnosis:          '售前报告',
  after_sales_report: '交付报告',
  source_pub:         '三方信源发稿',
  kb_marketing:       '套餐抵扣 · 知识库',
  kw_expand:          '套餐抵扣 · 生词',
  content_gen:        '套餐抵扣 · 生文',
  image_text:         '套餐抵扣 · 图文',
  video_gen:          '套餐抵扣 · 视频',
  crawler:            '套餐抵扣 · 爬虫',
  weekly_report:      '周报 API'
});

const LEDGER_TYPE_TO_API_MOD = Object.freeze({
  '推词':       'kw_recommend',
  '选词工具':   'kw_recommend',
  '售前报价':   'quote',
  '报价':       'quote',
  '售前基线测算': 'baseline',
  '售前报告':   'diagnosis',
  '交付报告':   'after_sales_report',
  '三方信源发稿': 'source_pub'
});

function getUnifiedLedgerRecords(baseRecords = [], apiLogs = []) {
  const apiByReq = new Map();
  for (const log of apiLogs || []) {
    if (!log || !log.id) continue;
    apiByReq.set(log.id, log);
  }
  const seenReqIds = new Set();
  const unified = [];

  for (const r of baseRecords || []) {
    const matchedReqId = r.reqId || LEGACY_SEED_REQ_MAP[r.id] || '';
    const log = matchedReqId ? apiByReq.get(matchedReqId) : null;
    if (matchedReqId) seenReqIds.add(matchedReqId);
    const ch = r.channel || (String(r.type || '').includes('充值') ? 'CRM' : (String(r.desc || '').includes('API') ? 'API' : '网页端'));
    const rawMode = r.billingMode || log?.billingMode || (ch === 'API' ? '扣代理商总账户' : '');
    const billingMode = rawMode === '销售月额度实扣' ? '扣代理商总账户' : rawMode;
    const orderId = r.orderId || log?.orderId || '';
    const isSales = log?.accountType === 'sales' || String(orderId).startsWith('SALES-') || String(r.desc || '').includes('销售账号');
    const modKey = r.modKey || log?.modKey || (ch === 'API' ? (LEDGER_TYPE_TO_API_MOD[r.type] || '') : '');
    const callTime = log?.callTime || r.callTime || r.time || '';
    const billTime = log?.billTime || r.billTime || callTime;
    unified.push({
      ...r,
      channel: ch,
      reqId: matchedReqId || '',
      modKey,
      apiMod: r.apiMod || log?.mod || '',
      apiPath: r.apiPath || log?.path || '',
      billingMode,
      quotaNote: r.quotaNote || log?.quotaNote || '',
      orderId,
      customer: r.customer || log?.customer || '',
      version: log?.version || r.version || (isSales ? '销售账号' : '服务版'),
      accountType: isSales ? 'sales' : 'order',
      callTime,
      billTime,
      ms: log?.ms ?? r.ms ?? 0,
      status: log?.status || 200,
      qty: log?.qty || r.qty || '1 次',
      orderSourceAfter: typeof log?.orderSourceAfter === 'number' ? log.orderSourceAfter : (typeof r.orderSourceAfter === 'number' ? r.orderSourceAfter : null),
      isSourceWallet: Boolean(r.isSourceWallet || log?.modKey === 'source_pub'),
      sortTime: String(billTime || callTime || r.time || '')
    });
  }

  for (const log of apiLogs || []) {
    if (!log || !log.id || seenReqIds.has(log.id)) continue;
    seenReqIds.add(log.id);
    const isSales = log.accountType === 'sales' || String(log.orderId || '').startsWith('SALES-');
    const isSource = log.modKey === 'source_pub' || log.billingMode === '订单信源余额';
    const cost = Number(Number(log.cost || 0).toFixed(2));
    const billingMode = log.billingMode === '销售月额度实扣'
      ? '扣代理商总账户'
      : (log.billingMode || (cost === 0 ? '套餐额度抵扣' : (isSource ? '订单信源余额' : '扣代理商总账户')));
    const quotaNote = isSales && String(log.quotaNote || '').includes('月额度')
      ? '直接扣代理商余额'
      : (log.quotaNote || '');
    const qtyText = log.qty || '1 次';
    let desc = '';
    if (isSales) {
      desc = `${log.customer || log.orderId} ${log.mod} × ${qtyText}（直接扣代理商总账户）`;
    } else if (isSource) {
      desc = `订单账号「${log.customer || ''} · ${log.orderId}」${log.mod} × ${qtyText}（${quotaNote || '扣本单信源余额'}）`;
    } else {
      desc = `订单账号「${log.customer || ''} · ${log.orderId}」${log.mod} × ${qtyText}（${quotaNote || billingMode}）`;
    }
    const callTime = String(log.callTime || log.billTime || '');
    const billTime = String(log.billTime || log.callTime || '');
    unified.push({
      id: log.id,
      reqId: log.id,
      time: billTime.slice(0, 19),
      callTime,
      billTime,
      sortTime: billTime,
      partner: log.partner || '',
      type: API_MOD_TO_LEDGER_TYPE[log.modKey] || (log.mod || 'API 调用'),
      modKey: log.modKey || '',
      channel: 'API',
      desc,
      amount: cost > 0 ? -cost : 0,
      after: Number(log.after ?? 0),
      apiMod: log.mod || '',
      apiPath: log.path || '',
      billingMode,
      quotaNote,
      orderId: log.orderId || '',
      customer: log.customer || '',
      version: log.version || (isSales ? '销售账号' : '服务版'),
      accountType: isSales ? 'sales' : 'order',
      ms: log.ms || 0,
      status: log.status || 200,
      qty: qtyText,
      orderSourceAfter: typeof log.orderSourceAfter === 'number' ? log.orderSourceAfter : null,
      isSourceWallet: isSource
    });
  }

  return unified.sort((a, b) => String(b.sortTime || b.time || '').localeCompare(String(a.sortTime || a.time || '')));
}
