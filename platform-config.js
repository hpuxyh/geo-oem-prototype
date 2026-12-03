// 全平台统一配置模块：API 实际价格、SKU 套餐、域名映射（仅超级管理员后台可编辑，全端只读同步）
const GLOBAL_API_PRICE_KEY = 'geo-oem-global-api-prices-v1';
const GLOBAL_SKU_CFG_KEY = 'geo-oem-global-sku-v1';
const GLOBAL_DOMAIN_CFG_KEY = 'geo-oem-domain-cfg-v1';

const GLOBAL_API_PRICE_ITEMS = Object.freeze([
  { key: 'keywordTool',      apiKey: 'kw_recommend',       group: '售前规划',       name: '推词 API',           path: '/v1/geo/keywords/recommend',   mode: 'unit',   unit: '次', defaultCents: 500,  desc: '按品牌与行业智能推荐高价值核心词与长尾问题词' },
  { key: 'quote',            apiKey: 'quote',              group: '售前规划',       name: '报价 API',           path: '/v1/geo/presales/quote',       mode: 'unit',   unit: '次', defaultCents: 300,  desc: '按目标词包、生效 AI 平台与投放强度生成售前参考报价' },
  { key: 'presales',         apiKey: 'diagnosis',          group: '售前规划',       name: '诊断报告 API',       path: '/v1/geo/report/diagnosis',     mode: 'unit',   unit: '份', defaultCents: 2500, desc: '生成 8 模块 GEO 品牌诊断分析结构化数据' },
  { key: 'kbMarketing',      apiKey: 'kb_marketing',       group: '知识底座',       name: '企业营销知识库 API', path: '/v1/geo/knowledge/marketing',  mode: 'unit',   unit: '次', defaultCents: 400,  desc: '结构化沉淀品牌核心卖点、竞品差异、FAQ 与合规营销口径' },
  { key: 'kwExpand',         apiKey: 'kw_expand',          group: '内容生产与分发', name: '生词 API',           path: '/v1/geo/keywords/expand',      mode: 'unit',   unit: '次', defaultCents: 200,  desc: '按核心词、句式与词类型批量生成语义拓展长尾词包' },
  { key: 'articles',         apiKey: 'content_gen',        group: '内容生产与分发', name: '生文 API',           path: '/v1/geo/content/generate',     mode: 'unit',   unit: '篇', defaultCents: 350,  desc: '结合企业营销知识库与目标 AI 引擎生成结构化文章' },
  { key: 'imageText',        apiKey: 'image_text',         group: '内容生产与分发', name: '图文 API',           path: '/v1/geo/content/image-text',   mode: 'unit',   unit: '篇', defaultCents: 600,  desc: '一键生成带商业配图、参数对比图与信息图的 GEO 图文成品' },
  { key: 'videoGen',         apiKey: 'video_gen',          group: '内容生产与分发', name: '生视频 API',         path: '/v1/geo/content/video',        mode: 'unit',   unit: '条', defaultCents: 1500, desc: '基于企业营销知识库生成短视频口播脚本与营销成片' },
  { key: 'sourceSpend',      apiKey: 'source_pub',         group: '内容生产与分发', name: '发文（信源）API',     path: '/v1/geo/source/publish',       mode: 'factor', unit: '倍', defaultCents: 120,  desc: '提交稿件发布至第三方权威信源媒体，按媒体实际标价结算' },
  { key: 'crawlCount',       apiKey: 'crawler',            group: '监测复盘',       name: '爬虫 API',           path: '/v1/geo/crawler/rank',         mode: 'unit',   unit: '次', defaultCents: 200,  desc: '实时抓取指定 AI 平台回答并判定在榜/掉榜与占位结果（不返回爬虫明细数据）' },
  { key: 'baseline',         apiKey: 'baseline',           group: '监测复盘',       name: '基线 API',           path: '/v1/geo/baseline/check',       mode: 'unit',   unit: '次', defaultCents: 1500, desc: '多 AI 平台品牌提及率、排名位次与竞品对比基线测算' },
  { key: 'afterSalesReport', apiKey: 'after_sales_report', group: '监测复盘',       name: '售后报告 API',       path: '/v1/geo/report/after-sales',   mode: 'unit',   unit: '份', defaultCents: 2500, desc: '根据客户订单生成周期交付总结报告（须绑定订单，按份独立扣费）' },
  { key: 'weeklyReport',     apiKey: 'weekly_report',      group: '监测复盘',       name: '周报 API',           path: '/v1/geo/report/weekly',        mode: 'free',   unit: '份', defaultCents: 0,    desc: '自动汇总多平台曝光、在榜趋势与信源引用的交付周报数据（不单独收费，随爬虫计费）' }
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
