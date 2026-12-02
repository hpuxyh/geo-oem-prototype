const GEO_INDUSTRIES = Object.freeze({
  '工业制造': ['工业设备', '仪器仪表', '材料与零部件', '新能源装备'],
  '商务服务': ['代理', '财税代办', '法律服务', '知识产权'],
  '消费品': ['家用电器', '数码家电', '个护美妆', '食品饮料'],
  '企业服务': ['企业软件', '咨询服务', '营销服务', '云与安全'],
  '家居建材': ['装修服务', '门窗与建材', '家具定制'],
  '医疗健康': ['生物医药', '医疗器械', '健康管理'],
  '生活服务': ['餐饮服务', '教育培训', '本地生活'],
  '其他': ['综合服务']
});

function isGeoIndustryPair(primary, secondary) {
  return Object.hasOwn(GEO_INDUSTRIES, primary) && GEO_INDUSTRIES[primary].includes(secondary);
}

function readGeoIndustry(value) {
  const raw = String(value ?? '').trim();
  const aliases = { '仪器制造': '仪器仪表', '家具': '家具定制' };
  const [first, second] = raw.split(/\s*[／/]\s*/, 2);
  if (second) return { primary: first, secondary: Object.hasOwn(aliases, second) ? aliases[second] : second };
  if (Object.hasOwn(GEO_INDUSTRIES, raw)) return { primary: raw, secondary: '' };
  const secondary = Object.hasOwn(aliases, raw) ? aliases[raw] : raw;
  const primary = Object.keys(GEO_INDUSTRIES).find(key => isGeoIndustryPair(key, secondary));
  return { primary: primary ?? '', secondary };
}

function geoIndustryLabel(value) {
  const { primary, secondary } = readGeoIndustry(value);
  return primary || secondary ? `${primary || '待补全'} / ${secondary || '待补全'}` : '—';
}

function geoIndustryRows(value) {
  const { primary, secondary } = readGeoIndustry(value);
  return [['一级行业', primary || '待补全'], ['二级行业', secondary || '待补全']];
}
