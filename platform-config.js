// 全平台统一配置模块：API 实际价格、SKU 套餐、域名映射、统一 API 调用日志读取（仅超级管理员后台可编辑价格/SKU/域名，全端只读同步）
const GLOBAL_API_PRICE_KEY = 'geo-oem-global-api-prices-v1';
const GLOBAL_SKU_CFG_KEY = 'geo-oem-global-sku-v1';
const GLOBAL_DOMAIN_CFG_KEY = 'geo-oem-domain-cfg-v1';
const GLOBAL_API_LOG_STORAGE_KEY = 'geo-oem-api-cfg-v6';

// ============================================================================
// 演示种子数据版本：种子账务数据升级后，自动清理旧版本本地缓存（仅清理账务/订单相关键，不影响 CMS 客户端演示数据）
// ============================================================================
const GEO_SEED_VERSION = '2026-12-10-ledger-v6';
(function migrateGeoSeedData() {
  try {
    if (localStorage.getItem('geo-oem-seed-version') === GEO_SEED_VERSION) return;
    const prefixes = ['geo-oem-simple-bal-', 'geo-oem-simple-rec-', 'geo-oem-simple-seller-', 'geo-oem-tool-wallet-', 'geo-oem-api-cfg-', 'geo-oem-partner-v9'];
    Object.keys(localStorage).forEach(k => { if (prefixes.some(p => k.startsWith(p))) localStorage.removeItem(k); });
    localStorage.setItem('geo-oem-seed-version', GEO_SEED_VERSION);
  } catch {}
})();

// ============================================================================
// 全端共用账务种子（超管 / 代理商 / 销售 / 优化师同一份数据源，余额可按流水逐笔对账）
// 规则：期初 0 → CRM 充值入账 → 建单 / 划拨信源 / 扩容 / 售前工具 / 交付报告逐笔扣减；
//       套餐额度抵扣与周报 ¥0 不影响余额；信源发稿只扣订单信源钱包，不影响代理商总账户；
//       API 售前 4 项使用代理商凭证直调（不绑定销售账号），网页端销售工具记录归属对应销售。
// ============================================================================
const SHARED_DEFAULT_RECORDS = Object.freeze([
  { id:'LS-1215', time:'2026-12-04 16:20', partner:'OEM-001', type:'套餐抵扣 · 生文', modKey:'content_gen', billingMode:'套餐额度抵扣', channel:'网页端', desc:'优化师「许澄」在订单「远山智能 · GEO-261107」生成 GEO 文章 × 1 篇（扣套餐 1 篇 · 余 67）', amount:0.00, after:18219.00 },
  { id:'LS-1214', time:'2026-12-04 15:05', partner:'OEM-001', type:'套餐抵扣 · 图文', modKey:'image_text', billingMode:'套餐额度抵扣', channel:'网页端', desc:'客户「知禾软件 · GEO-261104」生成图文内容 × 1 篇（共用生文额度扣 1 篇 · 余 74）', amount:0.00, after:18219.00 },
  { id:'LS-1213', time:'2026-12-04 14:10', partner:'OEM-001', type:'套餐抵扣 · 爬虫', modKey:'crawler', billingMode:'套餐额度抵扣', channel:'网页端', desc:'优化师「周言」在订单「木石家居 · GEO-261098」发起掉榜复测 × 1 次（扣套餐 1 次 · 余 41）', amount:0.00, after:18219.00 },
  { id:'LS-1216', time:'2026-12-04 11:45', partner:'OEM-001', type:'套餐抵扣 · 生词', modKey:'kw_expand', billingMode:'套餐额度抵扣', channel:'网页端', desc:'客户「知禾软件 · GEO-261104」创建拓展词包 × 1 次（扣套餐 1 次 · 余 21）', amount:0.00, after:18219.00 },
  { id:'LS-1217', time:'2026-12-04 11:10', partner:'OEM-001', type:'套餐抵扣 · 知识库', modKey:'kb_marketing', billingMode:'套餐额度抵扣', channel:'网页端', desc:'优化师「许澄」在订单「远山智能 · GEO-261107」更新企业营销知识库 × 1 次（扣套餐 1 次 · 余 5）', amount:0.00, after:18219.00 },
  { id:'LS-1211', time:'2026-12-04 10:20', partner:'OEM-001', type:'交付报告', modKey:'after_sales_report', channel:'网页端', desc:'优化师「许澄」生成订单交付报告「远山智能 · GEO-261107」（¥25.00/份）', amount:-25.00, after:18219.00 },
  { id:'LS-1218', time:'2026-12-03 17:30', partner:'OEM-001', type:'套餐抵扣 · 视频脚本', modKey:'video_script', billingMode:'套餐额度抵扣', channel:'网页端', desc:'优化师「许澄」在订单「远山智能 · GEO-261107」生成短视频脚本 × 1 条（扣套餐 1 条 · 余 13）', amount:0.00, after:18244.00 },
  { id:'LS-1220', time:'2026-12-03 16:40', partner:'OEM-001', type:'套餐抵扣 · 视频', modKey:'video_gen', billingMode:'套餐额度抵扣', channel:'网页端', desc:'优化师「许澄」在订单「远山智能 · GEO-261107」合成短视频成片 × 1 条（扣套餐 1 条 · 余 2）', amount:0.00, after:18244.00 },
  { id:'LS-1219', time:'2026-12-03 16:00', partner:'OEM-001', type:'周报', modKey:'weekly_report', billingMode:'含于爬虫计费', channel:'网页端', desc:'订单「木石家居 · GEO-261098」自动生成监测周报 × 1 份（随爬虫计费 ¥0）', amount:0.00, after:18244.00 },
  { id:'LS-1210', time:'2026-12-03 14:25', partner:'OEM-001', type:'售前报价', modKey:'quote', channel:'网页端', desc:'销售「林佳」使用售前报价工具 × 1 次（¥3.00/次）', amount:-3.00, after:18244.00 },
  { id:'LS-1209', time:'2026-12-03 14:10', partner:'OEM-001', type:'推词', modKey:'kw_recommend', channel:'网页端', desc:'销售「陈乔」使用推词工具 × 1 次（¥5.00/次）', amount:-5.00, after:18247.00 },
  { id:'LS-1208', reqId:'REQ-883120', time:'2026-12-03 11:18', partner:'OEM-001', type:'交付报告', channel:'API', desc:'订单「远山智能 · GEO-261107」售后报告 API × 1 份（¥25.00/份）', amount:-25.00, after:18252.00 },
  { id:'LS-1212', time:'2026-12-03 10:15', partner:'OEM-002', type:'推词', channel:'网页端', desc:'销售「姚琪」使用推词工具 × 1 次（¥5.00/次）', amount:-5.00, after:3955.00 },
  { id:'LS-1207', reqId:'REQ-771208', time:'2026-12-02 15:40', partner:'OEM-002', type:'交付报告', channel:'API', desc:'订单「恒拓精密 · GEO-261092」售后报告 API × 1 份（¥25.00/份）', amount:-25.00, after:3960.00 },
  { id:'LS-1206', time:'2026-12-02 14:10', partner:'OEM-001', type:'订单扩容包', channel:'网页端', desc:'订单「远山智能 · GEO-261107」生文扩容 +20 篇、爬虫 +30 次（预扣扩容包）', amount:-130.00, after:18277.00 },
  { id:'LS-1205', reqId:'REQ-883039', time:'2026-12-01 15:30', partner:'OEM-001', type:'售前报告', channel:'API', desc:'代理商凭证直调 · 诊断报告 API × 1 份（¥25.00/份）', amount:-25.00, after:18407.00 },
  { id:'LS-1203', reqId:'REQ-883024', time:'2026-12-01 14:18', partner:'OEM-001', type:'推词', channel:'API', desc:'代理商凭证直调 · 推词 API × 1 次（¥5.00/次）', amount:-5.00, after:18432.00 },
  { id:'LS-1204', reqId:'REQ-883011', time:'2026-12-01 14:15', partner:'OEM-001', type:'售前报价', channel:'API', desc:'代理商凭证直调 · 报价 API × 1 次（¥3.00/次）', amount:-3.00, after:18437.00 },
  { id:'LS-1202', reqId:'REQ-771164', time:'2026-12-01 10:35', partner:'OEM-002', type:'售前基线测算', channel:'API', desc:'代理商凭证直调 · 基线 API × 1 次（¥15.00/次）', amount:-15.00, after:3985.00 },
  { id:'LS-1109', time:'2026-11-19 14:05', partner:'OEM-001', type:'推词', channel:'网页端', desc:'销售「陈乔」使用推词工具 × 1 次（¥5.00/次）', amount:-5.00, after:18440.00 },
  { id:'LS-1108', time:'2026-11-19 13:18', partner:'OEM-001', type:'售前基线测算', channel:'网页端', desc:'销售「陈乔」发起售前基线测算 × 1 次（¥15.00/次）', amount:-15.00, after:18445.00 },
  { id:'LS-1107', time:'2026-11-19 10:42', partner:'OEM-001', type:'售前报告', channel:'网页端', desc:'销售「陈乔」生成售前诊断报告 × 1 份（¥25.00/份）', amount:-25.00, after:18460.00 },
  { id:'LS-1106', time:'2026-11-16 15:20', partner:'OEM-001', type:'新建订单', channel:'网页端', desc:'新建服务版订单「星海精密」进阶版套餐 · 固定 3 个月（含 6 项套餐额度）', amount:-4500.00, after:18500.00 },
  { id:'LS-1111', time:'2026-11-16 11:05', partner:'OEM-001', type:'三方信源发稿', modKey:'source_pub', billingMode:'订单信源余额', isSourceWallet:true, orderId:'GEO-261104', customer:'知禾软件', orderSourceAfter:2932.00, channel:'网页端', desc:'订单「知禾软件 · GEO-261104」网页端发布三方信源 · 品牌资讯站 × 1 篇（扣本单信源余额）', amount:-68.00, after:23000.00 },
  { id:'LS-1105', time:'2026-11-15 16:30', partner:'OEM-002', type:'划拨信源花费', channel:'网页端', desc:'向订单「恒拓精密 · GEO-261092」划拨信源发稿花费（资金转入订单）', amount:-2000.00, after:4000.00 },
  { id:'LS-1110', time:'2026-11-14 11:12', partner:'OEM-001', type:'划拨信源花费', channel:'网页端', desc:'向订单「知禾软件 · GEO-261104」划拨信源发稿花费（资金转入订单）', amount:-3000.00, after:23000.00 },
  { id:'LS-1104', time:'2026-11-14 11:10', partner:'OEM-001', type:'新建订单', channel:'网页端', desc:'新建工具版订单「知禾软件」进阶版套餐 · 固定 3 个月（含 6 项套餐额度）', amount:-1500.00, after:26000.00 },
  { id:'LS-1103', time:'2026-11-01 09:30', partner:'OEM-001', type:'划拨信源花费', channel:'网页端', desc:'向订单「远山智能 · GEO-261107」划拨信源发稿花费（资金转入订单）', amount:-4000.00, after:27500.00 },
  { id:'LS-1102', time:'2026-11-01 09:20', partner:'OEM-001', type:'新建订单', channel:'网页端', desc:'新建服务版订单「远山智能」进阶版套餐 · 固定 3 个月（含 6 项套餐额度）', amount:-4500.00, after:31500.00 },
  { id:'LS-1101', time:'2026-11-01 09:00', partner:'OEM-001', type:'CRM 充值入账', channel:'CRM', desc:'CRM 签约订单充值入账（单号 CRM-202611-001）', amount:20000.00, after:36000.00 },
  { id:'LS-1020', time:'2026-10-22 15:30', partner:'OEM-003', type:'售前基线测算', channel:'网页端', desc:'销售「江禾」发起售前基线测算 × 1 次（¥15.00/次）', amount:-15.00, after:5.00 },
  { id:'LS-1012', time:'2026-10-15 11:00', partner:'OEM-002', type:'新建订单', channel:'网页端', desc:'新建服务版订单「恒拓精密」进阶版套餐 · 固定 3 个月（含 6 项套餐额度）', amount:-4500.00, after:6000.00 },
  { id:'LS-1003', time:'2026-10-14 10:40', partner:'OEM-001', type:'划拨信源花费', channel:'网页端', desc:'向订单「木石家居 · GEO-261098」划拨信源发稿花费（资金转入订单）', amount:-4500.00, after:16000.00 },
  { id:'LS-1002', time:'2026-10-14 10:30', partner:'OEM-001', type:'新建订单', channel:'网页端', desc:'新建服务版订单「木石家居」进阶版套餐 · 固定 3 个月（含 6 项套餐额度）', amount:-4500.00, after:20500.00 },
  { id:'LS-1001', time:'2026-10-12 09:00', partner:'OEM-001', type:'CRM 充值入账', channel:'CRM', desc:'CRM 签约订单充值入账（单号 CRM-202610-001）', amount:20000.00, after:25000.00 },
  { id:'LS-1011', time:'2026-10-01 10:15', partner:'OEM-002', type:'划拨信源花费', channel:'网页端', desc:'向订单「澜桥仪器 · GEO-261091」划拨信源发稿花费（资金转入订单）', amount:-2000.00, after:10500.00 },
  { id:'LS-1010', time:'2026-10-01 09:50', partner:'OEM-002', type:'新建订单', channel:'网页端', desc:'新建工具版订单「澜桥仪器」进阶版套餐 · 固定 3 个月（含 6 项套餐额度）', amount:-1500.00, after:12500.00 },
  { id:'LS-0920', time:'2026-09-28 10:00', partner:'OEM-002', type:'CRM 充值入账', channel:'CRM', desc:'CRM 签约订单充值入账（单号 CRM-202609-002）', amount:14000.00, after:14000.00 },
  { id:'LS-0904', time:'2026-09-16 15:10', partner:'OEM-001', type:'划拨信源花费', channel:'网页端', desc:'向订单「新桥门窗 · GEO-261082」划拨信源发稿花费（资金转入订单）', amount:-4000.00, after:5000.00 },
  { id:'LS-0903', time:'2026-09-16 15:00', partner:'OEM-001', type:'新建订单', channel:'网页端', desc:'新建服务版订单「新桥门窗」进阶版套餐 · 固定 3 个月（含 6 项套餐额度）', amount:-4500.00, after:9000.00 },
  { id:'LS-0907', time:'2026-09-10 10:20', partner:'OEM-003', type:'划拨信源花费', channel:'网页端', desc:'向订单「松石科技 · GEO-261086」划拨信源发稿花费（资金转入订单）', amount:-480.00, after:20.00 },
  { id:'LS-0906', time:'2026-09-10 10:00', partner:'OEM-003', type:'新建订单', channel:'网页端', desc:'新建服务版订单「松石科技」进阶版套餐 · 固定 3 个月（含 6 项套餐额度）', amount:-4500.00, after:500.00 },
  { id:'LS-0902', time:'2026-09-09 10:00', partner:'OEM-001', type:'划拨信源花费', channel:'网页端', desc:'向订单「澄川智造 · GEO-261075」划拨信源发稿花费（资金转入订单）', amount:-1500.00, after:13500.00 },
  { id:'LS-0901', time:'2026-09-09 09:50', partner:'OEM-001', type:'新建订单', channel:'网页端', desc:'新建工具版订单「澄川智造」进阶版套餐 · 固定 3 个月（含 6 项套餐额度）', amount:-1500.00, after:15000.00 },
  { id:'LS-0905', time:'2026-09-08 10:00', partner:'OEM-003', type:'CRM 充值入账', channel:'CRM', desc:'CRM 签约订单充值入账（单号 CRM-202609-003）', amount:5000.00, after:5000.00 },
  { id:'LS-0802', time:'2026-08-01 09:30', partner:'OEM-001', type:'划拨信源花费', channel:'网页端', desc:'向订单「远山智能 · GEO-261070」划拨信源发稿花费（资金转入订单）', amount:-2000.00, after:16500.00 },
  { id:'LS-0801', time:'2026-08-01 09:20', partner:'OEM-001', type:'新建订单', channel:'网页端', desc:'新建工具版订单「远山智能」进阶版套餐 · 固定 3 个月（含 6 项套餐额度）', amount:-1500.00, after:18500.00 },
  { id:'LS-0701', time:'2026-07-28 09:00', partner:'OEM-001', type:'CRM 充值入账', channel:'CRM', desc:'CRM 签约订单充值入账（单号 CRM-202607-001）', amount:20000.00, after:20000.00 }
]);

const SHARED_DEFAULT_BALANCES = Object.freeze({ 'OEM-001': 18219.00, 'OEM-002': 3955.00, 'OEM-003': 0.00 });

// 订单信源钱包（代理商划拨 → 订单发三方信源消耗）；spent 与订单 sourceSpend 保持一致
const SHARED_TOOL_WALLETS = Object.freeze({
  'GEO-261107': { tenant:'OEM-001', customer:'远山智能', allocated:4000.00, spent:3680.00, balance:320.00, logs:[
    { id:'TW-703', time:'2026-12-03 09:45', type:'三方信源发稿', desc:'发文（信源）API · REQ-883108 · 长三角城市网 × 1 篇', amount:-48.00, after:320.00 },
    { id:'TW-702', time:'2026-11-18 17:05', type:'三方信源发稿', desc:'发文（信源）API · REQ-882811 · 长三角城市网 × 1 篇', amount:-48.00, after:368.00 },
    { id:'TW-701', time:'2026-11-10 14:00', type:'三方信源发稿', desc:'首月第三方权威媒体发稿累计消耗', amount:-3584.00, after:416.00 },
    { id:'TW-700', time:'2026-11-01 09:30', type:'代理商划拨', desc:'新建服务版订单同步划拨信源花费', amount:4000.00, after:4000.00 }
  ] },
  'GEO-261104': { tenant:'OEM-001', customer:'知禾软件', allocated:3000.00, spent:620.00, balance:2380.00, logs:[
    { id:'TW-102', time:'2026-11-18 15:20', type:'三方信源发稿', desc:'环球科技新闻网 × 3 篇 + 城市商业观察 × 1 篇', amount:-552.00, after:2380.00 },
    { id:'TW-101', time:'2026-11-16 11:05', type:'三方信源发稿', desc:'品牌资讯站 × 1 篇', amount:-68.00, after:2932.00 },
    { id:'TW-100', time:'2026-11-14 11:12', type:'代理商划拨', desc:'新建工具版订单同步划拨信源花费', amount:3000.00, after:3000.00 }
  ] },
  'GEO-261098': { tenant:'OEM-001', customer:'木石家居', allocated:4500.00, spent:4120.00, balance:380.00, logs:[
    { id:'TW-901', time:'2026-11-12 16:20', type:'三方信源发稿', desc:'家居垂直媒体与地方门户发稿累计消耗', amount:-4120.00, after:380.00 },
    { id:'TW-900', time:'2026-10-14 10:40', type:'代理商划拨', desc:'新建服务版订单同步划拨信源花费', amount:4500.00, after:4500.00 }
  ] },
  'GEO-261082': { tenant:'OEM-001', customer:'新桥门窗', allocated:4000.00, spent:3890.00, balance:110.00, logs:[
    { id:'TW-801', time:'2026-11-05 10:30', type:'三方信源发稿', desc:'阶段期第三方媒体发稿累计消耗', amount:-3890.00, after:110.00 },
    { id:'TW-800', time:'2026-09-16 15:10', type:'代理商划拨', desc:'新建服务版订单同步划拨信源花费', amount:4000.00, after:4000.00 }
  ] },
  'GEO-261075': { tenant:'OEM-001', customer:'澄川智造', allocated:1500.00, spent:1360.00, balance:140.00, logs:[
    { id:'TW-201', time:'2026-11-17 16:40', type:'三方信源发稿', desc:'新浪 GEO × 2 篇 + 百家号内容频道 × 4 篇 + 地方门户 × 2 篇', amount:-1360.00, after:140.00 },
    { id:'TW-200', time:'2026-09-09 10:00', type:'代理商划拨', desc:'代理商划拨工具版信源花费', amount:1500.00, after:1500.00 }
  ] },
  'GEO-261070': { tenant:'OEM-001', customer:'远山智能', allocated:2000.00, spent:2000.00, balance:0.00, logs:[
    { id:'TW-301', time:'2026-10-20 14:15', type:'三方信源发稿', desc:'阶段期第三方权威媒体发稿累计消耗', amount:-2000.00, after:0.00 },
    { id:'TW-300', time:'2026-08-01 09:30', type:'代理商划拨', desc:'新建工具版订单同步划拨信源花费', amount:2000.00, after:2000.00 }
  ] },
  'GEO-261092': { tenant:'OEM-002', customer:'恒拓精密', allocated:2000.00, spent:540.00, balance:1460.00, logs:[
    { id:'TW-502', time:'2026-12-02 11:20', type:'三方信源发稿', desc:'发文（信源）API · REQ-771195 · 工业门户 × 1 篇', amount:-48.00, after:1460.00 },
    { id:'TW-501', time:'2026-11-20 10:10', type:'三方信源发稿', desc:'行业媒体发稿 × 3 篇', amount:-492.00, after:1508.00 },
    { id:'TW-500', time:'2026-11-15 16:30', type:'代理商划拨', desc:'代理商划拨服务版信源花费', amount:2000.00, after:2000.00 }
  ] },
  'GEO-261091': { tenant:'OEM-002', customer:'澜桥仪器', allocated:2000.00, spent:380.00, balance:1620.00, logs:[
    { id:'TW-401', time:'2026-11-15 16:30', type:'三方信源发稿', desc:'行业科技门户媒体发稿 × 2 篇', amount:-380.00, after:1620.00 },
    { id:'TW-400', time:'2026-10-01 10:15', type:'代理商划拨', desc:'代理商划拨工具版信源花费', amount:2000.00, after:2000.00 }
  ] },
  'GEO-261086': { tenant:'OEM-003', customer:'松石科技', allocated:480.00, spent:480.00, balance:0.00, logs:[
    { id:'TW-601', time:'2026-10-15 15:00', type:'三方信源发稿', desc:'企业软件媒体发稿 × 3 篇', amount:-480.00, after:0.00 },
    { id:'TW-600', time:'2026-09-10 10:20', type:'代理商划拨', desc:'代理商划拨服务版信源花费', amount:480.00, after:480.00 }
  ] }
});

// 代理商开通状态（超管后台「停用 / 恢复」实时联动代理商后台与销售端）
const DEFAULT_TENANT_STATUS = Object.freeze({ 'OEM-001': '已开通', 'OEM-002': '已开通', 'OEM-003': '已停用' });
function getTenantStatus(tid) {
  try {
    const list = JSON.parse(localStorage.getItem('geo-oem-hq-v9') || 'null');
    const p = Array.isArray(list) ? list.find(x => x && x.id === tid) : null;
    if (p && p.status) return p.status;
  } catch {}
  return DEFAULT_TENANT_STATUS[tid] || '已开通';
}
function isTenantStopped(tid) { return getTenantStatus(tid) === '已停用'; }
const TENANT_STOPPED_MSG = '代理商账号已被平台停用：当前为只读模式，暂不能新建订单、扩容、划拨或调用售前工具 / API。';

// 统一账务科目字典（全端展示口径一致）
const LEDGER_TYPE_GROUP = Object.freeze({
  'CRM 充值入账': 'recharge', 'CRM 冲正调账': 'recharge',
  '新建订单': 'base', '订单续费': 'base',
  '订单扩容包': 'expand', '订单调额扩容': 'expand',
  '划拨信源花费': 'transfer',
  '三方信源发稿': 'source',
  '推词': 'presales', '选词工具': 'presales', '售前报价': 'presales', '报价': 'presales', '售前基线测算': 'presales', '售前报告': 'presales',
  '交付报告': 'report'
});
function ledgerGroupOf(type) {
  const t = String(type || '');
  if (LEDGER_TYPE_GROUP[t]) return LEDGER_TYPE_GROUP[t];
  if (t.startsWith('套餐抵扣') || t === '周报 API' || t === '周报') return 'quota';
  return 'other';
}

// 订单信源钱包的发稿扣款（不经过代理商总账户）
function getSourceWalletDebits(wallets, partnerId = '') {
  const out = [];
  for (const [orderId, w] of Object.entries(wallets || {})) {
    if (partnerId && w.tenant !== partnerId) continue;
    for (const lg of w.logs || []) {
      if (lg.type !== '三方信源发稿' || Number(lg.amount) >= 0) continue;
      out.push({ ...lg, partner: w.tenant, orderId, customer: w.customer });
    }
  }
  return out;
}

/**
 * 统一账务汇总：所有汇总卡片 / 表格只从流水聚合，保证与明细逐笔一致。
 * @param {Array} unified getUnifiedLedgerRecords() 的结果（总账流水 + API 调用）
 * @param {Array} sourceDebits getSourceWalletDebits() 的结果（订单信源钱包发稿扣款）
 * @param {string} period 'YYYY-MM' 或 '全部账期'
 */
function summarizeLedger(unified = [], sourceDebits = [], period = '全部账期') {
  const inPeriod = t => period === '全部账期' || String(t || '').slice(0, 7) === period;
  const s = { recharge:0, base:0, baseCount:0, expand:0, transfer:0, presales:0, presalesCount:0, report:0, reportCount:0, source:0, sourceCount:0, quotaCalls:0, apiCalls:0, apiCost:0, bySeller:{} };
  const seen = new Set();
  for (const r of unified) {
    if (!inPeriod(r.time || r.billTime)) continue;
    const amt = Number(r.amount || 0);
    const g = ledgerGroupOf(r.type);
    if (r.channel === 'API') { s.apiCalls++; if (!r.isSourceWallet) s.apiCost += Math.max(0, -amt); }
    if (r.isSourceWallet || g === 'source') continue; // 信源发稿以订单钱包扣款为准
    if (g === 'recharge') { s.recharge += amt; continue; }
    if (amt > 0) continue;
    const cost = -amt;
    if (g === 'base') { s.base += cost; s.baseCount++; }
    else if (g === 'expand') s.expand += cost;
    else if (g === 'transfer') s.transfer += cost;
    else if (g === 'report') { s.report += cost; s.reportCount++; }
    else if (g === 'quota') s.quotaCalls++;
    else if (g === 'presales') {
      s.presales += cost; s.presalesCount++;
      const m = String(r.desc || '').match(/销售「([^」]+)」/);
      if (m) {
        const name = m[1];
        const key = r.modKey || LEDGER_TYPE_TO_API_MOD[r.type] || 'other';
        const b = s.bySeller[name] || (s.bySeller[name] = { total:0, count:0, kw_recommend:{n:0,c:0}, quote:{n:0,c:0}, baseline:{n:0,c:0}, diagnosis:{n:0,c:0} });
        b.total += cost; b.count++;
        if (b[key]) { b[key].n++; b[key].c += cost; }
      }
    }
  }
  for (const d of sourceDebits) {
    if (!inPeriod(d.time) || seen.has(d.orderId + d.id)) continue;
    seen.add(d.orderId + d.id);
    s.source += -Number(d.amount || 0); s.sourceCount++;
  }
  // 代理商总账户实际扣款 = 建单 + 扩容 + 划拨 + 售前 + 交付报告（信源发稿从已划拨资金中扣，不重复计）
  s.accountDebit = s.base + s.expand + s.transfer + s.presales + s.report;
  // 经营消耗口径 = 建单 + 扩容 + 信源实耗 + 售前 + 交付报告（划拨仅是资金转入订单，不计消费）
  s.consume = s.base + s.expand + s.source + s.presales + s.report;
  Object.keys(s).forEach(k => { if (typeof s[k] === 'number') s[k] = Math.round(s[k] * 100) / 100; });
  return s;
}

// 对账校验：期初 0 + Σ(总账流水) 应等于当前余额
function reconcileLedger(unified = [], balance = 0) {
  const sum = unified.filter(r => !r.isSourceWallet && ledgerGroupOf(r.type) !== 'source').reduce((a, r) => a + Number(r.amount || 0), 0);
  const expected = Math.round(sum * 100) / 100;
  return { expected, balance: Math.round(Number(balance) * 100) / 100, ok: Math.abs(expected - Number(balance)) < 0.005 };
}

const GLOBAL_API_PRICE_ITEMS = Object.freeze([
  { key: 'keywordTool',      apiKey: 'kw_recommend',       authScope: 'agency', group: '售前规划',       name: '推词 API',           path: '/v1/geo/keywords/recommend',  mode: 'unit',   unit: '次', defaultCents: 500,  desc: '代理商凭证直调：按次直接从代理商总账户余额实扣' },
  { key: 'quote',            apiKey: 'quote',              authScope: 'agency', group: '售前规划',       name: '报价 API',           path: '/v1/geo/presales/quote',      mode: 'unit',   unit: '次', defaultCents: 300,  desc: '代理商凭证直调：按次直接从代理商总账户余额实扣' },
  { key: 'baseline',         apiKey: 'baseline',           authScope: 'agency', group: '售前规划',       name: '基线 API',           path: '/v1/geo/baseline/check',      mode: 'unit',   unit: '次', defaultCents: 1500, desc: '代理商凭证直调：按次直接从代理商总账户余额实扣' },
  { key: 'presales',         apiKey: 'diagnosis',          authScope: 'agency', group: '售前规划',       name: '诊断报告 API',       path: '/v1/geo/report/diagnosis',    mode: 'unit',   unit: '份', defaultCents: 2500, desc: '代理商凭证直调：按份直接从代理商总账户余额实扣' },
  { key: 'kbMarketing',      apiKey: 'kb_marketing',       authScope: 'order', orderQuotaKey: 'kbMarketing', group: '知识底座',     name: '企业营销知识库 API', path: '/v1/geo/knowledge/marketing', mode: 'unit',   unit: '次', defaultCents: 400,  desc: '指定已授权订单调用：扣本单套餐额度 ¥0，超额走套餐扩容' },
  { key: 'kwExpand',         apiKey: 'kw_expand',          authScope: 'order', orderQuotaKey: 'kwExpand',    group: '内容生产与分发', name: '生词 API',           path: '/v1/geo/keywords/expand',     mode: 'unit',   unit: '次', defaultCents: 200,  desc: '指定已授权订单调用：扣本单套餐额度 ¥0，超额走套餐扩容' },
  { key: 'articles',         apiKey: 'content_gen',        authScope: 'order', orderQuotaKey: 'articles',    group: '内容生产与分发', name: '生文 API',           path: '/v1/geo/content/generate',    mode: 'unit',   unit: '篇', defaultCents: 350,  desc: '指定已授权订单调用：扣本单套餐额度 ¥0，超额走套餐扩容' },
  { key: 'imageText',        apiKey: 'image_text',         authScope: 'order', orderQuotaKey: 'articles',    group: '内容生产与分发', name: '图文 API',           path: '/v1/geo/content/image-text',   mode: 'unit',   unit: '篇', defaultCents: 600,  desc: '指定已授权订单调用：与生文共用生文套餐额度 ¥0，超额走生文扩容' },
  { key: 'videoScript',      apiKey: 'video_script',       authScope: 'order', orderQuotaKey: 'videoScript', group: '内容生产与分发', name: '视频脚本 API',       path: '/v1/geo/content/video-script', mode: 'unit',   unit: '条', defaultCents: 500,  desc: '指定已授权订单调用：扣本单套餐额度 ¥0，超额走套餐扩容' },
  { key: 'videoGen',         apiKey: 'video_gen',          authScope: 'order', orderQuotaKey: 'videoGen',    group: '内容生产与分发', name: '生视频 API',         path: '/v1/geo/content/video',        mode: 'unit',   unit: '条', defaultCents: 1500, desc: '指定已授权订单调用：扣本单套餐额度 ¥0，超额走套餐扩容' },
  { key: 'sourceSpend',      apiKey: 'source_pub',         authScope: 'order',                              group: '内容生产与分发', name: '发文（信源）API',     path: '/v1/geo/source/publish',       mode: 'factor', unit: '倍', defaultCents: 120,  desc: '指定已授权订单调用：按媒体标价从本单信源余额实扣' },
  { key: 'crawlCount',       apiKey: 'crawler',            authScope: 'order', orderQuotaKey: 'crawl',       group: '监测复盘',       name: '爬虫 API',           path: '/v1/geo/crawler/rank',         mode: 'unit',   unit: '次', defaultCents: 200,  desc: '指定已授权订单调用：扣本单套餐额度 ¥0（不返回爬虫明细数据）' },
  { key: 'afterSalesReport', apiKey: 'after_sales_report', authScope: 'order', orderQuotaKey: 'afterSalesReport', group: '监测复盘', name: '售后报告 API', path: '/v1/geo/report/after-sales', mode: 'unit', unit: '次', defaultCents: 2500, desc: '指定已授权订单调用：套餐默认含 1 次（额度内 ¥0），超额走套餐扩容' },
  { key: 'weeklyReport',     apiKey: 'weekly_report',      authScope: 'order',                              group: '监测复盘',       name: '周报 API',           path: '/v1/geo/report/weekly',        mode: 'free',   unit: '份', defaultCents: 0,    desc: '指定已授权订单调用：不单独收费 ¥0，随爬虫计费' }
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
      quotas: { kbMarketing: 6, kwExpand: 15, articles: 40, videoScript: 10, videoGen: 3, crawlLimit: 80, afterSalesReport: 1 }
    },
    {
      tier: 3, name: '进阶套餐', fullName: '进阶版套餐', shortBadge: '进阶套餐',
      advise: '建议优化 3 个词×平台使用', sub: '如 1 词×3 平台 或 3 词×1 平台',
      months: 3, price: 4500, enabled: true, sourceLimit: 5000,
      quotas: { kbMarketing: 10, kwExpand: 30, articles: 80, videoScript: 20, videoGen: 5, crawlLimit: 150, afterSalesReport: 1 }
    },
    {
      tier: 5, name: '顶配套餐', fullName: '顶配版套餐', shortBadge: '顶配套餐',
      advise: '建议优化 5 个词×平台使用', sub: '适合多核心词、多 AI 平台矩阵覆盖',
      months: 3, price: 6750, enabled: true, sourceLimit: 8000,
      quotas: { kbMarketing: 15, kwExpand: 50, articles: 150, videoScript: 35, videoGen: 8, crawlLimit: 240, afterSalesReport: 1 }
    }
  ],
  '工具版': [
    {
      tier: 1, name: '基础套餐', fullName: '基础版套餐', shortBadge: '基础套餐',
      advise: '建议优化 1 个词×平台使用', sub: '适合单核心词 × 单重点平台试水',
      months: 3, price: 900, enabled: true, sourceLimit: 1500,
      quotas: { kbMarketing: 4, kwExpand: 20, articles: 60, videoScript: 15, videoGen: 4, crawlLimit: 60, afterSalesReport: 1 }
    },
    {
      tier: 3, name: '进阶套餐', fullName: '进阶版套餐', shortBadge: '进阶套餐',
      advise: '建议优化 3 个词×平台使用', sub: '如 1 词×3 平台 或 3 词×1 平台',
      months: 3, price: 1500, enabled: true, sourceLimit: 3000,
      quotas: { kbMarketing: 8, kwExpand: 40, articles: 120, videoScript: 30, videoGen: 8, crawlLimit: 100, afterSalesReport: 1 }
    },
    {
      tier: 5, name: '顶配套餐', fullName: '顶配版套餐', shortBadge: '顶配套餐',
      advise: '建议优化 5 个词×平台使用', sub: '适合多核心词、多 AI 平台矩阵覆盖',
      months: 3, price: 2250, enabled: true, sourceLimit: 5000,
      quotas: { kbMarketing: 12, kwExpand: 60, articles: 200, videoScript: 50, videoGen: 12, crawlLimit: 160, afterSalesReport: 1 }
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

// 统一遵循「售前 4 项使用代理商凭证直调，交付 9 项指定已授权订单调用，与网页端共用同一套额度与扣费逻辑」
const SEED_PARTNER_API_LOGS = Object.freeze({
  'OEM-001': [
    { id: 'REQ-883120', accountType: 'order', orderId: 'GEO-261107', customer: '远山智能', version: '服务版', modKey: 'after_sales_report', mod: '售后报告 API', path: '/v1/geo/report/after-sales', billingMode: '按份收费', quotaNote: '扣代理商余额', callTime: '2026-12-03 11:18:10', billTime: '2026-12-03 11:18:12', ms: 1850, status: 200, qty: '1 份', cost: 25.00, after: 18252.00 },
    { id: 'REQ-883108', accountType: 'order', orderId: 'GEO-261107', customer: '远山智能', version: '服务版', modKey: 'source_pub', mod: '发文（信源）API', path: '/v1/geo/source/publish', billingMode: '订单信源余额', quotaNote: '扣本单信源余额', callTime: '2026-12-03 09:45:21', billTime: '2026-12-03 09:45:23', ms: 610, status: 200, qty: '1 篇', cost: 48.00, after: 18277.00, orderSourceAfter: 320.00 },
    { id: 'REQ-883095', accountType: 'order', orderId: 'GEO-261107', customer: '远山智能', version: '服务版', modKey: 'content_gen', mod: '生文 API', path: '/v1/geo/content/generate', billingMode: '套餐额度抵扣', quotaNote: '扣套餐 1 篇（余 68）', callTime: '2026-12-02 16:40:12', billTime: '2026-12-02 16:40:14', ms: 1540, status: 200, qty: '1 篇', cost: 0.00, after: 18277.00 },
    { id: 'REQ-883082', accountType: 'order', orderId: 'GEO-261104', customer: '知禾软件', version: '工具版', modKey: 'crawler', mod: '爬虫 API', path: '/v1/geo/crawler/rank', billingMode: '套餐额度抵扣', quotaNote: '扣套餐 1 次（余 18）', callTime: '2026-12-02 14:22:08', billTime: '2026-12-02 14:22:09', ms: 310, status: 200, qty: '1 次', cost: 0.00, after: 18277.00 },
    { id: 'REQ-883074', accountType: 'order', orderId: 'GEO-261107', customer: '远山智能', version: '服务版', modKey: 'video_script', mod: '视频脚本 API', path: '/v1/geo/content/video-script', billingMode: '套餐额度抵扣', quotaNote: '扣套餐 1 条（余 14）', callTime: '2026-12-02 12:20:08', billTime: '2026-12-02 12:20:10', ms: 920, status: 200, qty: '1 条', cost: 0.00, after: 18407.00 },
    { id: 'REQ-883068', accountType: 'order', orderId: 'GEO-261107', customer: '远山智能', version: '服务版', modKey: 'video_gen', mod: '生视频 API', path: '/v1/geo/content/video', billingMode: '套餐额度抵扣', quotaNote: '扣套餐 1 条（余 3）', callTime: '2026-12-02 11:05:33', billTime: '2026-12-02 11:05:37', ms: 3290, status: 200, qty: '1 条', cost: 0.00, after: 18407.00 },
    { id: 'REQ-883051', accountType: 'order', orderId: 'GEO-261104', customer: '知禾软件', version: '工具版', modKey: 'image_text', mod: '图文 API', path: '/v1/geo/content/image-text', billingMode: '套餐额度抵扣', quotaNote: '共用生文额度扣 1 篇（余 75）', callTime: '2026-12-01 17:12:40', billTime: '2026-12-01 17:12:42', ms: 1760, status: 200, qty: '1 篇', cost: 0.00, after: 18407.00 },
    { id: 'REQ-883039', accountType: 'agency', orderId: 'AGENCY', customer: '代理商直调（AppID）', version: '代理商直调', modKey: 'diagnosis', mod: '诊断报告 API', path: '/v1/geo/report/diagnosis', billingMode: '扣代理商总账户', quotaNote: '直接扣代理商余额', callTime: '2026-12-01 15:30:19', billTime: '2026-12-01 15:30:22', ms: 2210, status: 200, qty: '1 份', cost: 25.00, after: 18407.00 },
    { id: 'REQ-883011', accountType: 'agency', orderId: 'AGENCY', customer: '代理商直调（AppID）', version: '代理商直调', modKey: 'quote', mod: '报价 API', path: '/v1/geo/presales/quote', billingMode: '扣代理商总账户', quotaNote: '直接扣代理商余额', callTime: '2026-12-01 14:15:02', billTime: '2026-12-01 14:15:03', ms: 350, status: 200, qty: '1 次', cost: 3.00, after: 18437.00 },
    { id: 'REQ-883024', accountType: 'agency', orderId: 'AGENCY', customer: '代理商直调（AppID）', version: '代理商直调', modKey: 'kw_recommend', mod: '推词 API', path: '/v1/geo/keywords/recommend', billingMode: '扣代理商总账户', quotaNote: '直接扣代理商余额', callTime: '2026-12-01 14:18:04', billTime: '2026-12-01 14:18:05', ms: 480, status: 200, qty: '1 次', cost: 5.00, after: 18432.00 },
    { id: 'REQ-883002', accountType: 'order', orderId: 'GEO-261098', customer: '木石家居', version: '服务版', modKey: 'weekly_report', mod: '周报 API', path: '/v1/geo/report/weekly', billingMode: '含于爬虫计费', quotaNote: '随爬虫计费', callTime: '2026-12-01 10:00:11', billTime: '2026-12-01 10:00:13', ms: 1620, status: 200, qty: '1 份', cost: 0.00, after: 18440.00 },
    { id: 'REQ-882914', accountType: 'order', orderId: 'GEO-261107', customer: '远山智能', version: '服务版', modKey: 'kb_marketing', mod: '企业营销知识库 API', path: '/v1/geo/knowledge/marketing', billingMode: '套餐额度抵扣', quotaNote: '扣套餐 1 次（余 6）', callTime: '2026-11-19 13:52:09', billTime: '2026-11-19 13:52:10', ms: 640, status: 200, qty: '1 次', cost: 0.00, after: 18445.00 },
    { id: 'REQ-882840', accountType: 'order', orderId: 'GEO-261098', customer: '木石家居', version: '服务版', modKey: 'crawler', mod: '爬虫 API', path: '/v1/geo/crawler/rank', billingMode: '套餐额度抵扣', quotaNote: '扣套餐 1 次（余 42）', callTime: '2026-11-18 19:05:11', billTime: '2026-11-18 19:05:12', ms: 290, status: 200, qty: '1 次', cost: 0.00, after: 18485.00 },
    { id: 'REQ-882811', accountType: 'order', orderId: 'GEO-261107', customer: '远山智能', version: '服务版', modKey: 'source_pub', mod: '发文（信源）API', path: '/v1/geo/source/publish', billingMode: '订单信源余额', quotaNote: '扣本单信源余额', callTime: '2026-11-18 17:05:33', billTime: '2026-11-18 17:05:34', ms: 620, status: 200, qty: '1 篇', cost: 48.00, after: 18485.00, orderSourceAfter: 368.00 },
    { id: 'REQ-882765', accountType: 'agency', orderId: 'AGENCY', customer: '代理商直调（AppID）', version: '代理商直调', modKey: 'baseline', mod: '基线 API', path: '/v1/geo/baseline/check', billingMode: '扣代理商总账户', quotaNote: '直接扣代理商余额', callTime: '2026-11-17 15:22:04', billTime: '2026-11-17 15:22:06', ms: 1440, status: 200, qty: '1 次', cost: 15.00, after: 18485.00 },
    { id: 'REQ-882712', accountType: 'order', orderId: 'GEO-261104', customer: '知禾软件', version: '工具版', modKey: 'kw_expand', mod: '生词 API', path: '/v1/geo/keywords/expand', billingMode: '套餐额度抵扣', quotaNote: '扣套餐 1 次（余 22）', callTime: '2026-11-16 10:18:47', billTime: '2026-11-16 10:18:48', ms: 445, status: 200, qty: '1 次', cost: 0.00, after: 23000.00 }
  ],
  'OEM-002': [
    { id: 'REQ-771208', accountType: 'order', orderId: 'GEO-261092', customer: '恒拓精密', version: '服务版', modKey: 'after_sales_report', mod: '售后报告 API', path: '/v1/geo/report/after-sales', billingMode: '按份收费', quotaNote: '扣代理商余额', callTime: '2026-12-02 15:40:12', billTime: '2026-12-02 15:40:14', ms: 1790, status: 200, qty: '1 份', cost: 25.00, after: 3960.00 },
    { id: 'REQ-771195', accountType: 'order', orderId: 'GEO-261092', customer: '恒拓精密', version: '服务版', modKey: 'source_pub', mod: '发文（信源）API', path: '/v1/geo/source/publish', billingMode: '订单信源余额', quotaNote: '扣本单信源余额', callTime: '2026-12-02 11:20:05', billTime: '2026-12-02 11:20:07', ms: 590, status: 200, qty: '1 篇', cost: 48.00, after: 3985.00, orderSourceAfter: 1460.00 },
    { id: 'REQ-771182', accountType: 'order', orderId: 'GEO-261091', customer: '澜桥仪器', version: '工具版', modKey: 'kb_marketing', mod: '企业营销知识库 API', path: '/v1/geo/knowledge/marketing', billingMode: '套餐额度抵扣', quotaNote: '扣套餐 1 次（余 5）', callTime: '2026-12-01 16:08:30', billTime: '2026-12-01 16:08:31', ms: 610, status: 200, qty: '1 次', cost: 0.00, after: 3985.00 },
    { id: 'REQ-771164', accountType: 'agency', orderId: 'AGENCY', customer: '代理商直调（AppID）', version: '代理商直调', modKey: 'baseline', mod: '基线 API', path: '/v1/geo/baseline/check', billingMode: '扣代理商总账户', quotaNote: '直接扣代理商余额', callTime: '2026-12-01 10:35:18', billTime: '2026-12-01 10:35:20', ms: 1420, status: 200, qty: '1 次', cost: 15.00, after: 3985.00 },
    { id: 'REQ-771012', accountType: 'order', orderId: 'GEO-261092', customer: '恒拓精密', version: '服务版', modKey: 'content_gen', mod: '生文 API', path: '/v1/geo/content/generate', billingMode: '套餐额度抵扣', quotaNote: '扣套餐 1 篇（余 46）', callTime: '2026-11-18 16:12:40', billTime: '2026-11-18 16:12:42', ms: 1490, status: 200, qty: '1 篇', cost: 0.00, after: 4000.00 },
    { id: 'REQ-771005', accountType: 'order', orderId: 'GEO-261091', customer: '澜桥仪器', version: '工具版', modKey: 'crawler', mod: '爬虫 API', path: '/v1/geo/crawler/rank', billingMode: '套餐额度抵扣', quotaNote: '扣套餐 1 次（余 61）', callTime: '2026-11-17 11:05:22', billTime: '2026-11-17 11:05:23', ms: 305, status: 200, qty: '1 次', cost: 0.00, after: 4000.00 }
  ],
  'OEM-003': [
    { id: 'REQ-660102', accountType: 'order', orderId: 'GEO-261086', customer: '松石科技', version: '服务版', modKey: 'kw_expand', mod: '生词 API', path: '/v1/geo/keywords/expand', billingMode: '套餐额度抵扣', quotaNote: '扣套餐 1 次（余 18）', callTime: '2026-11-12 14:20:09', billTime: '2026-11-12 14:20:10', ms: 420, status: 200, qty: '1 次', cost: 0.00, after: 0.00 },
    { id: 'REQ-660101', accountType: 'agency', orderId: 'AGENCY', customer: '代理商直调（AppID）', version: '代理商直调', modKey: 'kw_recommend', mod: '推词 API', path: '/v1/geo/keywords/recommend', billingMode: '扣代理商总账户', quotaNote: '直接扣代理商余额', callTime: '2026-11-11 10:05:11', billTime: '2026-11-11 10:05:12', ms: 460, status: 200, qty: '1 次', cost: 5.00, after: 0.00 }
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
    videoScript:      c.videoScript / 100,
    videoGen:         c.videoGen / 100,
    crawl:            c.crawlCount / 100,
    crawlCount:       c.crawlCount / 100,
    baseline:         c.baseline / 100,
    afterSalesReport: c.afterSalesReport / 100,
    weeklyReport:     0,
    sourceFactor:     c.sourceSpend / 100
  };
}

function _defaultSkuFallback(version, tier = 6) {
  const isTool = version === '工具版';
  return {
    tier: Number(tier) || 6,
    name: '自定义套餐',
    fullName: '自定义套餐',
    shortBadge: '自定义套餐',
    advise: '建议按需配置词×平台规模',
    sub: isTool ? '适合客户自助运营使用' : '含优化师全程交付服务',
    months: 3,
    price: isTool ? 3000 : 8800,
    enabled: true,
    isCustom: true,
    sourceLimit: isTool ? 6000 : 10000,
    quotas: isTool
      ? { kbMarketing: 15, kwExpand: 80, articles: 260, videoScript: 60, videoGen: 15, crawlLimit: 200, afterSalesReport: 1 }
      : { kbMarketing: 20, kwExpand: 70, articles: 200, videoScript: 48, videoGen: 12, crawlLimit: 300, afterSalesReport: 1 }
  };
}

function _normalizeSkuItem(def, raw, version = '服务版') {
  const base = def || _defaultSkuFallback(version, raw?.tier);
  if (!raw || typeof raw !== 'object') return _pcClone(base);
  const qRaw = raw.quotas && typeof raw.quotas === 'object' ? raw.quotas : {};
  const qDef = base.quotas;
  const tierNum = Number.isFinite(Number(raw.tier)) && Number(raw.tier) > 0 ? Math.round(Number(raw.tier)) : base.tier;
  const fullName = String(raw.fullName || base.fullName).trim() || base.fullName;
  const shortBadge = String(raw.shortBadge || fullName.replace(/版套餐$/, '套餐')).trim() || base.shortBadge;
  return {
    tier: def ? def.tier : tierNum,
    name: shortBadge,
    fullName,
    shortBadge,
    advise: String(raw.advise ?? base.advise).trim() || base.advise,
    sub: String(raw.sub ?? base.sub).trim() || base.sub,
    months: 3,
    price: Number.isFinite(Number(raw.price)) && Number(raw.price) >= 0 ? Number(Number(raw.price).toFixed(2)) : base.price,
    enabled: typeof raw.enabled === 'boolean' ? raw.enabled : true,
    isCustom: def ? false : Boolean(raw.isCustom ?? true),
    sourceLimit: Number.isFinite(Number(raw.sourceLimit)) && Number(raw.sourceLimit) >= 0 ? Math.round(Number(raw.sourceLimit)) : base.sourceLimit,
    quotas: {
      kbMarketing: Number.isFinite(Number(qRaw.kbMarketing)) && Number(qRaw.kbMarketing) >= 0 ? Math.round(Number(qRaw.kbMarketing)) : qDef.kbMarketing,
      kwExpand:    Number.isFinite(Number(qRaw.kwExpand))    && Number(qRaw.kwExpand)    >= 0 ? Math.round(Number(qRaw.kwExpand))    : qDef.kwExpand,
      articles:    Number.isFinite(Number(qRaw.articles))    && Number(qRaw.articles)    >= 0 ? Math.round(Number(qRaw.articles))    : qDef.articles,
      videoScript: Number.isFinite(Number(qRaw.videoScript)) && Number(qRaw.videoScript) >= 0 ? Math.round(Number(qRaw.videoScript)) : qDef.videoScript,
      videoGen:         Number.isFinite(Number(qRaw.videoGen))         && Number(qRaw.videoGen)         >= 0 ? Math.round(Number(qRaw.videoGen))         : qDef.videoGen,
      crawlLimit:       Number.isFinite(Number(qRaw.crawlLimit))       && Number(qRaw.crawlLimit)       >= 0 ? Math.round(Number(qRaw.crawlLimit))       : qDef.crawlLimit,
      afterSalesReport: Number.isFinite(Number(qRaw.afterSalesReport)) && Number(qRaw.afterSalesReport) >= 0 ? Math.round(Number(qRaw.afterSalesReport)) : (qDef.afterSalesReport ?? 1)
    }
  };
}

function _normalizeSkuList(ver, rawList) {
  const defs = DEFAULT_GLOBAL_SKU_CONFIG[ver] || [];
  if (!Array.isArray(rawList) || !rawList.length) return _pcClone(defs);
  const seen = new Set();
  const out = [];
  for (const item of rawList) {
    if (!item || typeof item !== 'object') continue;
    const def = defs.find(d => d.tier === Number(item.tier)) || null;
    const norm = _normalizeSkuItem(def, item, ver);
    if (seen.has(norm.tier)) continue;
    seen.add(norm.tier);
    out.push(norm);
  }
  if (!out.length) return _pcClone(defs);
  if (!out.some(x => x.enabled)) out[0].enabled = true;
  return out;
}

function getGlobalSkuConfig() {
  const result = _pcClone(DEFAULT_GLOBAL_SKU_CONFIG);
  try {
    const raw = JSON.parse(localStorage.getItem(GLOBAL_SKU_CFG_KEY) || 'null');
    if (raw && typeof raw === 'object') {
      for (const ver of ['服务版', '工具版']) {
        result[ver] = _normalizeSkuList(ver, raw[ver]);
      }
    }
  } catch {}
  return result;
}

function saveGlobalSkuConfig(next) {
  const clean = { '服务版': [], '工具版': [] };
  for (const ver of ['服务版', '工具版']) {
    clean[ver] = _normalizeSkuList(ver, next?.[ver]);
  }
  try {
    localStorage.setItem(GLOBAL_SKU_CFG_KEY, JSON.stringify(clean));
    return true;
  } catch {
    return false;
  }
}

function addGlobalSkuItem(version, draft) {
  const ver = version === '工具版' ? '工具版' : '服务版';
  const cfg = getGlobalSkuConfig();
  const list = cfg[ver] || [];
  const nextTier = Math.max(5, ...list.map(x => Number(x.tier) || 0)) + 1;
  const norm = _normalizeSkuItem(null, { ...draft, tier: nextTier, enabled: true, isCustom: true }, ver);
  cfg[ver] = [...list, norm];
  saveGlobalSkuConfig(cfg);
  return { ok: true, item: norm };
}

function setGlobalSkuEnabled(version, tier, enabled) {
  const ver = version === '工具版' ? '工具版' : '服务版';
  const cfg = getGlobalSkuConfig();
  const list = cfg[ver] || [];
  const target = list.find(x => Number(x.tier) === Number(tier));
  if (!target) return { ok: false, msg: '未找到对应套餐档位' };
  const nextFlag = Boolean(enabled);
  if (!nextFlag && list.filter(x => x.enabled && Number(x.tier) !== Number(tier)).length === 0) {
    return { ok: false, msg: `${ver}至少需要保留 1 个已上架的套餐` };
  }
  target.enabled = nextFlag;
  saveGlobalSkuConfig(cfg);
  return { ok: true, item: target };
}

function removeGlobalSkuItem(version, tier) {
  const ver = version === '工具版' ? '工具版' : '服务版';
  const cfg = getGlobalSkuConfig();
  const list = cfg[ver] || [];
  const target = list.find(x => Number(x.tier) === Number(tier));
  if (!target) return { ok: false, msg: '未找到对应套餐档位' };
  if (!target.isCustom) return { ok: false, msg: '系统默认套餐请使用「下架」操作，暂不支持直接删除' };
  const remain = list.filter(x => Number(x.tier) !== Number(tier));
  if (!remain.some(x => x.enabled)) return { ok: false, msg: `${ver}至少需要保留 1 个已上架的套餐` };
  cfg[ver] = remain;
  saveGlobalSkuConfig(cfg);
  return { ok: true };
}

function resetGlobalSkuConfig() {
  return saveGlobalSkuConfig(_pcClone(DEFAULT_GLOBAL_SKU_CONFIG));
}

function getGlobalSkuItem(version, tier = 3) {
  const ver = version === '工具版' ? '工具版' : '服务版';
  const cfg = getGlobalSkuConfig()[ver];
  return cfg.find(x => Number(x.tier) === Number(tier)) || cfg.find(x => x.tier === 3) || cfg.find(x => x.enabled) || cfg[0];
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
      const isAgency = log.accountType === 'agency' || log.accountType === 'sales' || log.orderId === 'AGENCY' || String(log.orderId || '').startsWith('SALES-');
      const billingMode = log.billingMode === '销售月额度实扣' ? '扣代理商总账户' : log.billingMode;
      const quotaNote = isAgency && String(log.quotaNote || '').includes('月额度') ? '直接扣代理商余额' : log.quotaNote;
      merged.push({
        ...log,
        orderId: isAgency ? 'AGENCY' : log.orderId,
        customer: isAgency ? '代理商直调（AppID）' : log.customer,
        version: isAgency ? '代理商直调' : (log.version || '服务版'),
        billingMode,
        quotaNote,
        partner: pid,
        accountType: isAgency ? 'agency' : 'order'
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
  video_script:       '套餐抵扣 · 视频脚本',
  video_gen:          '套餐抵扣 · 视频',
  crawler:            '套餐抵扣 · 爬虫',
  weekly_report:      '周报 API'
});

const LEDGER_TYPE_TO_API_MOD = Object.freeze({
  '推词':          'kw_recommend',
  '选词工具':      'kw_recommend',
  '售前报价':      'quote',
  '报价':          'quote',
  '售前基线测算':  'baseline',
  '售前报告':      'diagnosis',
  '交付报告':      'after_sales_report',
  '三方信源发稿':  'source_pub',
  '信源发稿':      'source_pub',
  '套餐抵扣 · 知识库': 'kb_marketing',
  '套餐抵扣 · 生词':   'kw_expand',
  '套餐抵扣 · 生文':   'content_gen',
  '套餐抵扣 · 图文':     'image_text',
  '套餐抵扣 · 视频脚本': 'video_script',
  '套餐抵扣 · 视频':     'video_gen',
  '套餐抵扣 · 爬虫':   'crawler',
  '周报 API':      'weekly_report',
  '周报':          'weekly_report'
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
    const isAgency = log?.accountType === 'agency' || log?.accountType === 'sales' || orderId === 'AGENCY' || String(orderId).startsWith('SALES-') || String(r.desc || '').includes('代理商凭证直调') || String(r.desc || '').includes('销售账号');
    const modKey = r.modKey || log?.modKey || LEDGER_TYPE_TO_API_MOD[r.type] || '';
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
      orderId: isAgency ? 'AGENCY' : orderId,
      customer: isAgency ? '代理商直调（AppID）' : (r.customer || log?.customer || ''),
      version: isAgency ? '代理商直调' : (log?.version || r.version || '服务版'),
      accountType: isAgency ? 'agency' : 'order',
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
    const isAgency = log.accountType === 'agency' || log.accountType === 'sales' || log.orderId === 'AGENCY' || String(log.orderId || '').startsWith('SALES-');
    const isSource = log.modKey === 'source_pub' || log.billingMode === '订单信源余额';
    const cost = Number(Number(log.cost || 0).toFixed(2));
    const billingMode = log.billingMode === '销售月额度实扣'
      ? '扣代理商总账户'
      : (log.billingMode || (cost === 0 ? '套餐额度抵扣' : (isSource ? '订单信源余额' : '扣代理商总账户')));
    const quotaNote = isAgency && String(log.quotaNote || '').includes('月额度')
      ? '直接扣代理商余额'
      : (log.quotaNote || '');
    const qtyText = log.qty || '1 次';
    let desc = '';
    if (isAgency) {
      desc = `代理商凭证直调 · ${log.mod} × ${qtyText}（直接扣代理商总账户）`;
    } else if (isSource) {
      desc = `订单「${log.customer || ''} · ${log.orderId}」${log.mod} × ${qtyText}（${quotaNote || '扣本单信源余额'}）`;
    } else {
      desc = `订单「${log.customer || ''} · ${log.orderId}」${log.mod} × ${qtyText}（${quotaNote || billingMode}）`;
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
      orderId: isAgency ? 'AGENCY' : (log.orderId || ''),
      customer: isAgency ? '代理商直调（AppID）' : (log.customer || ''),
      version: isAgency ? '代理商直调' : (log.version || '服务版'),
      accountType: isAgency ? 'agency' : 'order',
      ms: log.ms || 0,
      status: log.status || 200,
      qty: qtyText,
      orderSourceAfter: typeof log.orderSourceAfter === 'number' ? log.orderSourceAfter : null,
      isSourceWallet: isSource
    });
  }

  return unified.sort((a, b) => String(b.sortTime || b.time || '').localeCompare(String(a.sortTime || a.time || '')));
}
