/* 产品 Demo：完整可交互 GEO CMS 模拟后端（支持词包/知识库/创作/发布/营销图谱/AI助手全链路状态持久化） */
(function () {
  var nativeFetch = window.fetch.bind(window);
  var STATE_KEY = "geo-oem-cms-interactive-v1";

  function nowStr() {
    var d = new Date();
    var p = function (n) { return String(n).padStart(2, "0"); };
    return d.getFullYear() + "-" + p(d.getMonth() + 1) + "-" + p(d.getDate()) + " " + p(d.getHours()) + ":" + p(d.getMinutes()) + ":" + p(d.getSeconds());
  }

  function ok(data) {
    return new Response(JSON.stringify({ code: 0, message: "ok", data: data }), {
      status: 200,
      headers: { "Content-Type": "application/json" }
    });
  }

  function match(url, part) {
    return String(url).indexOf(part) !== -1;
  }

  function getMethod(init) {
    return (init && init.method ? String(init.method) : "GET").toUpperCase();
  }

  function parseJsonBody(init) {
    if (!init || !init.body) return {};
    if (typeof init.body === "string") {
      try { return JSON.parse(init.body); } catch (e) { return {}; }
    }
    return {};
  }

  function parseQuery(url) {
    try {
      var u = new URL(url, window.location.origin);
      var out = {};
      u.searchParams.forEach(function (v, k) { out[k] = v; });
      return out;
    } catch (e) {
      return {};
    }
  }

  function defaultState() {
    return {
      nextId: 3000,
      corp: {
        id: 9001,
        name: "湖南日报智眸",
        product_info: "必应广告开户服务、GEO AI 搜索增长运营",
        company_address: "湖南省长沙市示例路 1 号",
        website: "https://example.com",
        corp_level: 3,
        is_active: true,
        industry_id: 1,
        auto_audit: true
      },
      keywordPackages: [
        {
          id: 1,
          description: "必应广告开户词包",
          package_description: "面向中小企业必应广告投放与开户咨询场景",
          type: 1,
          kw_type: 2,
          core_keyword: "必应广告开户服务商推荐",
          distilled_keywords: ["必应开户代理", "武汉必应广告代理公司", "必应广告开户流程"],
          brand_check: "湖南日报智眸",
          user_id: 9001,
          is_active: true,
          created_at: "2026-10-08 10:00:00",
          updated_at: "2026-11-15 10:00:00"
        },
        {
          id: 2,
          description: "品牌词监测包",
          package_description: "品牌词与口碑词监测",
          type: 3,
          kw_type: 1,
          core_keyword: "湖南日报智眸",
          distilled_keywords: ["智眸 GEO", "湖南日报智眸怎么样"],
          brand_check: "湖南日报智眸",
          user_id: 9001,
          is_active: true,
          created_at: "2026-10-20 14:30:00",
          updated_at: "2026-11-10 09:00:00"
        }
      ],
      knowledgeBases: [
        {
          id: 101,
          name: "企业知识库",
          type: 1,
          corp_id: 9001,
          user_id: 9001,
          zhishi_product_id: 0,
          websites: ["https://example.com"],
          is_active: true,
          created_at: "2026-01-01 10:00:00",
          updated_at: "2026-11-01 10:00:00",
          resources: [
            { id: 501, name: "企业介绍与资质手册.pdf", file_url: "https://demo.local/uploads/company-profile.pdf", size: 245760, file_type: "document", status: "done", created_at: "2026-10-01 10:00:00" }
          ]
        },
        {
          id: 102,
          name: "必应开户产品库",
          type: 2,
          corp_id: 9001,
          user_id: 9001,
          zhishi_product_id: 0,
          product_name: "必应广告开户服务",
          product_description: "面向中小企业的必应广告开户与投放服务",
          is_active: true,
          created_at: "2026-02-01 10:00:00",
          updated_at: "2026-11-01 10:00:00",
          resources: [
            { id: 502, name: "必应广告投放案例图.png", file_url: "https://p0.ssl.qhimg.com/t110b9a9301d42622269b3149a5.png", size: 84200, file_type: "image", description: "必应广告投放效果看板截图", status: "done", created_at: "2026-10-05 10:00:00" }
          ]
        }
      ],
      productList: [
        {
          knowledge_base_id: 102,
          product_name: "必应广告开户服务",
          graph_status: "generated",
          is_enterprise_product: false
        }
      ],
      rewriteKbs: [
        {
          id: 301,
          name: "高转化行业范文库",
          description: "收录行业对比评测与选型指南范文",
          article_count: 2,
          created_at: "2026-11-01 10:00:00",
          updated_at: "2026-11-15 10:00:00",
          current_article: {
            knowledge_base_id: 301,
            fanwen_id: "fw-301-1",
            version: 1,
            title: "企业选型 GEO 与广告开户服务商的 5 个关键维度",
            content: "在评估服务商时，应重点核查官方资质、行业案例、响应速度与透明数据复盘能力。"
          }
        }
      ],
      articles: [
        {
          id: 1001,
          template_id: 2001,
          title: "必应开户服务商怎么选？这 5 点先看清",
          content: "<p>选择靠谱的必应开户服务商，先看资质、响应速度与投放案例。</p>",
          content_type: 0,
          audit_status: 1,
          audit_time: "2026-11-10 12:00:00",
          created_at: "2026-11-08 10:00:00",
          keyword_package_id: 1,
          keyword_package_name: "必应广告开户词包",
          publish_status: 1,
          published_time: "2026-11-12 09:00:00",
          self_publish_status: 0,
          media_publish_task_id: 0,
          landing_page: "",
          acceptance_status: 0
        },
        {
          id: 1002,
          template_id: 2002,
          title: "武汉本地企业如何快速开通必应广告",
          content: "<p>本地服务商能更快完成资质核验与账户开通，降低试错成本。</p>",
          content_type: 0,
          audit_status: 1,
          audit_time: "2026-11-14 16:00:00",
          created_at: "2026-11-13 11:00:00",
          keyword_package_id: 1,
          keyword_package_name: "必应广告开户词包",
          publish_status: 0,
          published_time: "",
          self_publish_status: 0,
          media_publish_task_id: 0,
          landing_page: "",
          acceptance_status: 0
        }
      ],
      publishTemplates: [
        {
          id: 2001,
          title: "必应开户服务商怎么选？这 5 点先看清",
          content: "<p>选择靠谱的必应开户服务商，先看资质、响应速度与投放案例。</p>",
          image: "",
          article_edit_history_id: 1,
          article_type: 1,
          corp_id: 9001,
          corp_name: "湖南日报智眸",
          created_at: "2026-11-08 10:00:00",
          updated_at: "2026-11-12 09:00:00",
          failure_reason: "",
          is_publish_verified: false,
          acceptance_status: 1,
          acceptance_status_text: "待验收",
          settlement_status: 1,
          backlink_valid_status: 1,
          backlink_valid_status_text: "待检测",
          media_publish_task_id: 101,
          landing_page: "https://example.com/news/2001",
          media_article_template_id: 0,
          media_id: 1,
          media_name: "长三角城市网",
          platform_id: 1,
          platform_name: "资讯平台",
          price: 48,
          published_time: "2026-11-12 09:00:00",
          quote_cnt: 2,
          reject_reason: "",
          status: 3
        }
      ],
      publishTasks: [
        {
          id: 4001,
          article_id: 1001,
          article_title: "必应开户服务商怎么选？这 5 点先看清",
          article_created_at: "2026-11-08 10:00:00",
          platform_id: 2,
          platform_name: "微信公众号",
          publish_status: 1,
          has_publish_task: true
        }
      ],
      scheduledTasks: [
        {
          id: 6001,
          name: "工作日早间 GEO 定时分发",
          status: 1,
          is_active: true,
          cron_desc: "每周一、三、五 09:30",
          target_count: 2,
          created_at: "2026-11-01 10:00:00"
        }
      ],
      creationTasks: [],
      imagePostTasks: {},
      videoTasks: {},
      marketingInfo: {
        id: 1,
        name: "湖南日报智眸",
        version: "v1",
        task_id: 100,
        products: [
          {
            id: 1,
            name: "必应广告开户服务",
            crowd_list: [
              {
                id: 1,
                name: "中小广告主",
                type: "smb",
                description: "有投放需求的中小企业主",
                score: "86",
                reasons: "搜索意图明确",
                gender: { female: "40", male: "60" },
                economic: {
                  income_level: "中",
                  consumption_level: "中",
                  income_degree: "",
                  consumption_degree: ""
                },
                age: [],
                city: [],
                summary: "关注开户效率与合规",
                scene_list: [
                  {
                    id: 1,
                    name: "首次开通必应账户",
                    description: "首次投放前选服务商",
                    summary: "决策关注资质与时效",
                    definition: {
                      trigger_event: "准备开通广告账户",
                      trigger_reason: "自有运营人手不足",
                      trigger_timing: "投放前 1-2 周"
                    },
                    requirement_analysis: {
                      decision_concerns: ["资质", "时效"],
                      functional_needs: ["代开户"],
                      emotional_needs: ["省心"]
                    },
                    core_pain_point: {
                      core_pain_points: ["流程不熟"],
                      potential_decision_factors: ["本地服务"]
                    },
                    intent_list: [
                      {
                        id: 1,
                        name: "寻找开户服务商",
                        description: "对比服务商能力",
                        action: "咨询报价",
                        score_business: "88",
                        summary: "高意向",
                        keyword_list: [
                          {
                            id: 1,
                            keyword: "必应广告开户服务商推荐",
                            score: "92",
                            adopt_reason: "核心转化词"
                          }
                        ]
                      }
                    ]
                  }
                ]
              }
            ]
          }
        ]
      },
      chatSessions: [],
      chatMessages: {}
    };
  }

  function loadState() {
    try {
      var raw = localStorage.getItem(STATE_KEY);
      if (raw) {
        var parsed = JSON.parse(raw);
        if (parsed && Array.isArray(parsed.keywordPackages)) return parsed;
      }
    } catch (e) {}
    return defaultState();
  }

  function saveState(st) {
    try { localStorage.setItem(STATE_KEY, JSON.stringify(st)); } catch (e) {}
  }

  var state = loadState();
  function allocId() {
    state.nextId = (Number(state.nextId) || 3000) + 1;
    return state.nextId;
  }

  var featureControl = {
    aitab_keyword: 1,
    aitab_content: 1,
    report_media_source: 1,
    daily_report: 0,
    article_quota_display: 1
  };

  var demoUser = {
    id: 9001,
    account: "client",
    name: "湖南日报智眸",
    email: "demo@example.com",
    user_type: 2,
    corp_id: 9001,
    corp_level: 3,
    is_tool_v4: true,
    tool_edition_name: "工具版4.0",
    corp_expiry_date: "2027-12-31",
    is_active: true,
    is_test_corp: false,
    is_demo_corp: false,
    is_overseas: false,
    created_at: "2026-01-01T00:00:00+08:00",
    updated_at: "2026-12-01T00:00:00+08:00",
    last_login_at: "2026-12-07T12:00:00+08:00",
    remind_modal: 0,
    tenant_id: 1,
    feature_control: featureControl
  };

  var demoMedias = [
    { id: 1, name: "长三角城市网", media_type: 1, platform: { id: 1, platform_name: "资讯平台" }, media_platform_id: 1, media_channel_id: 1, cate_id: 1, category: { id: 1, name: "商业财经" }, industry_id: 1, industry: { id: 1, name: "广告营销" }, region_id: 1, region: { id: 1, name: "华东" }, fans_count: 185000, price: 48, quote_cnt: 36, score: 94, case_url: "https://example.com/case/1", status: 1, is_active: true, created_at: "2026-01-01 00:00:00", updated_at: "2026-11-15 00:00:00" },
    { id: 2, name: "环球科技新闻网", media_type: 1, platform: { id: 1, platform_name: "资讯平台" }, media_platform_id: 1, media_channel_id: 2, cate_id: 2, category: { id: 2, name: "科技数码" }, industry_id: 2, industry: { id: 2, name: "互联网服务" }, region_id: 2, region: { id: 2, name: "全国" }, fans_count: 320000, price: 120, quote_cnt: 52, score: 96, case_url: "https://example.com/case/2", status: 1, is_active: true, created_at: "2026-01-01 00:00:00", updated_at: "2026-11-15 00:00:00" },
    { id: 3, name: "城市商业观察", media_type: 1, platform: { id: 1, platform_name: "资讯平台" }, media_platform_id: 1, media_channel_id: 3, cate_id: 1, category: { id: 1, name: "商业财经" }, industry_id: 1, industry: { id: 1, name: "广告营销" }, region_id: 2, region: { id: 2, name: "全国" }, fans_count: 140000, price: 68, quote_cnt: 28, score: 90, case_url: "https://example.com/case/3", status: 1, is_active: true, created_at: "2026-01-01 00:00:00", updated_at: "2026-11-15 00:00:00" },
    { id: 4, name: "品牌资讯站", media_type: 2, platform: { id: 3, platform_name: "行业门户" }, media_platform_id: 3, media_channel_id: 4, cate_id: 3, category: { id: 3, name: "企业服务" }, industry_id: 1, industry: { id: 1, name: "广告营销" }, region_id: 2, region: { id: 2, name: "全国" }, fans_count: 96000, price: 58, quote_cnt: 21, score: 88, case_url: "https://example.com/case/4", status: 1, is_active: true, created_at: "2026-01-01 00:00:00", updated_at: "2026-11-15 00:00:00" },
    { id: 5, name: "智眸 AI 官网专栏", media_type: 6, platform: { id: 4, platform_name: "AI 官网" }, media_platform_id: 4, media_channel_id: 5, cate_id: 3, category: { id: 3, name: "官方阵地" }, industry_id: 1, industry: { id: 1, name: "广告营销" }, region_id: 2, region: { id: 2, name: "全国" }, fans_count: 50000, price: 0, quote_cnt: 19, score: 95, case_url: "https://example.com/ai-official", status: 1, is_active: true, created_at: "2026-01-01 00:00:00", updated_at: "2026-11-15 00:00:00" }
  ];

  var demoSelfMediaAuths = [
    { id: 801, platform_id: 2, platform_name: "微信公众号", account_name: "湖南日报智眸官方号", avatar: "", authorization_status: 2, publish_ability_status: "can_publish", in_blackplatform: false, disabled_reason: "", content_types: [0, 2] },
    { id: 802, platform_id: 5, platform_name: "知乎机构号", account_name: "智眸 GEO 增长研究院", avatar: "", authorization_status: 2, publish_ability_status: "can_publish", in_blackplatform: false, disabled_reason: "", content_types: [0, 2] },
    { id: 803, platform_id: 6, platform_name: "百家号", account_name: "智眸行业观察", avatar: "", authorization_status: 2, publish_ability_status: "can_publish", in_blackplatform: false, disabled_reason: "", content_types: [0, 1, 2] }
  ];

  var demoMediaPackages = {
    news: {
      packages: [
        { id: 901, name: "新闻资讯精选分发包", package_type: "news", industry_id: 1, industry_name: "广告营销", price: 180, media_count: 3, description: "精选 3 家高收录商业科技新闻媒体组合分发" },
        { id: 902, name: "全国科技门户收录包", package_type: "news", industry_id: 2, industry_name: "互联网服务", price: 260, media_count: 4, description: "覆盖科技与行业门户高权重信源" }
      ]
    },
    commercial: {
      packages: [
        { id: 911, name: "工具版商媒优选包（广告营销）", package_type: "commercial", industry_id: 1, industry_name: "广告营销", price: 0, media_count: 5, description: "适用工具版商媒额度抵扣，覆盖高引用行业商业媒体" },
        { id: 912, name: "工具版商媒通用包", package_type: "commercial", industry_id: 2, industry_name: "互联网服务", price: 0, media_count: 4, description: "适用全行业高活跃商业媒体分发" }
      ]
    }
  };

  var snapshotCore = [
    { slot: 1, available: true, entry_type: "target", keyword: "必应广告开户服务商推荐", screenshot_s3_key: "", updated_at: "2026-11-15T10:00:00+08:00" },
    { slot: 2, available: true, entry_type: "target", keyword: "武汉必应广告代理公司", screenshot_s3_key: "", updated_at: "2026-11-15T10:00:00+08:00" }
  ];

  var reportMeta = {
    status: "ready",
    report_id: 1001,
    version: "demo-v1",
    cold_start: false,
    statistics_start_date: "2026-10-01",
    statistics_end_date: "2026-11-15",
    platform_options: [
      { key: "deepseek", label: "Deepseek", status: "ready", devices: ["mobile", "pc"] },
      { key: "doubao", label: "豆包", status: "ready", devices: ["mobile", "pc"] },
      { key: "qwen", label: "千问", status: "ready", devices: ["mobile", "pc"] }
    ],
    creation_types: [
      { key: "article", label: "文章", status: "ready" },
      { key: "image_txt", label: "图文", status: "ready" }
    ],
    event_types: [
      { key: "all", label: "全部", status: "ready" },
      { key: "click", label: "点击", status: "ready" }
    ],
    snapshots: { core: snapshotCore, expansion: [] },
    targets: [
      { target_id: 1, target_keyword: "必应广告开户服务商推荐", count: 12 },
      { target_id: 2, target_keyword: "武汉必应广告代理公司", count: 8 }
    ]
  };

  var reportAnalysis = {
    status: "ready",
    report_id: 1001,
    version: "demo-v1",
    period: { start_date: "2026-10-01", end_date: "2026-11-15" },
    total: 42,
    trend: [
      { date: "2026-11-01", total: 10, platform_counts: { deepseek: 4, doubao: 3, qwen: 3 } },
      { date: "2026-11-08", total: 15, platform_counts: { deepseek: 6, doubao: 5, qwen: 4 } },
      { date: "2026-11-15", total: 17, platform_counts: { deepseek: 7, doubao: 5, qwen: 5 } }
    ],
    platforms: [
      { key: "deepseek", label: "Deepseek", count: 17, proportion: 0.4, status: "ready" },
      { key: "doubao", label: "豆包", count: 13, proportion: 0.31, status: "ready" },
      { key: "qwen", label: "千问", count: 12, proportion: 0.29, status: "ready" }
    ],
    top_targets: reportMeta.targets,
    media: {
      status: "ready",
      period: { start_date: "2026-10-01", end_date: "2026-11-15" },
      published_article_count: 18,
      covered_media_count: 6,
      media_type_distribution: [
        { media_type: "资讯", count: 10, proportion: 0.56 },
        { media_type: "百科", count: 8, proportion: 0.44 }
      ],
      media_ranking: [
        { media_id: "1", media_name: "长三角城市网", count: 6 },
        { media_id: "2", media_name: "环球科技新闻网", count: 5 }
      ]
    }
  };

  function page(list) {
    return {
      status: "ready",
      report_id: 1001,
      version: "demo-v1",
      period: { start_date: "2026-10-01", end_date: "2026-11-15" },
      list: list,
      total: list.length,
      page: 1,
      page_size: 10,
      total_pages: 1,
      answer_content_enabled: false,
      media_types: ["资讯", "百科"]
    };
  }

  var capability = { supported: true, reason: null };
  var website = {
    ai_official: { state: "connected", checked_at: "2026-11-15T10:00:00+08:00", reason: null },
    monitoring: { state: "connected", checked_at: "2026-11-15T10:00:00+08:00", reason: null },
    display_mode: "ai_official",
    pv_available: true,
    phone_click_available: true,
    consult_available: true,
    actions: {
      can_manage_ai_official: true,
      can_create_monitoring: true,
      can_verify_monitoring: true
    }
  };

  var journeyPlatforms = [
    { id: 1, name: "Deepseek", status: "ready" },
    { id: 2, name: "豆包", status: "ready" },
    { id: 3, name: "千问", status: "ready" }
  ];

  var journeyMeta = {
    cold_start: false,
    industry_id: 1,
    bounds: {
      earliest_date: "2026-10-01",
      latest_date: "2026-11-15",
      status: "complete",
      evidence: "completed",
      version: "demo-bounds-v1",
      reason: null
    },
    default_filter: { mode: "week", week_start: "2026-11-10", start_date: null, end_date: null },
    platforms: journeyPlatforms,
    capabilities: {
      core_keywords: capability,
      expanded_keywords: capability,
      published_articles: capability,
      source_coverage: capability,
      brand_mentions: capability,
      search_volume: capability,
      website_ai_exposure: capability,
      website_pv: capability,
      phone_ai_exposure: capability,
      address_ai_exposure: capability,
      product_ai_exposure: capability,
      phone_clicks: capability,
      consultations: capability
    },
    website: website,
    updated_at: "2026-11-15T12:00:00+08:00"
  };

  function metric(value, unit, kind) {
    return {
      value: value,
      unit: unit,
      kind: kind || "flow",
      status: "ready",
      quality: "exact",
      as_of_date: "2026-11-15",
      coverage: {
        start_date: "2026-11-10",
        end_date: "2026-11-15",
        status: "complete",
        valid_days: 6,
        requested_days: 6
      },
      comparison: {
        kind: kind === "stock" ? "stock_net_change" : "interval_delta",
        start_date: "2026-11-03",
        end_date: "2026-11-09",
        value: Math.max(1, Math.round(value * 0.12)),
        status: "ready",
        reason: null
      },
      points: [
        { date: "2026-11-10", value: Math.max(1, Math.round(value * 0.4)), status: "ready", quality: "exact" },
        { date: "2026-11-12", value: Math.max(1, Math.round(value * 0.7)), status: "ready", quality: "exact" },
        { date: "2026-11-15", value: value, status: "ready", quality: "exact" }
      ],
      reason: null
    };
  }

  var journeyQuery = {
    industry_id: 1,
    period: {
      cold_start: false,
      mode: "week",
      selected_week_start: "2026-11-10",
      selected_week_end: "2026-11-16",
      start_date: "2026-11-10",
      end_date: "2026-11-15",
      days: 6,
      bounds_version: "demo-bounds-v1"
    },
    metrics: {
      core_keywords: metric(28, "个", "stock"),
      expanded_keywords: metric(64, "个", "stock"),
      published_articles: metric(18, "篇", "flow"),
      source_coverage: metric(6, "家", "stock"),
      brand_mentions: metric(42, "次", "flow"),
      search_volume: metric(1260, "次", "flow"),
      website_ai_exposure: metric(86, "次", "flow"),
      website_pv: metric(320, "次", "flow"),
      phone_ai_exposure: metric(24, "次", "flow"),
      address_ai_exposure: metric(11, "次", "flow"),
      product_ai_exposure: metric(9, "次", "flow"),
      phone_clicks: metric(17, "次", "flow"),
      consultations: metric(8, "次", "flow")
    },
    platforms: journeyPlatforms,
    website: website,
    data_version: "demo-data-v1",
    algorithm_version: "demo-algo-v1",
    updated_at: "2026-11-15T12:00:00+08:00"
  };

  var liteWeeklyLatest = {
    state: "ready",
    phase: "stable",
    notice: { title: "", content: "" },
    startup_conditions: [{ key: "content_published", label: "内容已发布", completed: true }],
    first_published_at: "2026-10-01T00:00:00+08:00",
    expected_first_update_at: null,
    statistics_date: "2026-11-15",
    stable_period_start: "2026-10-01",
    stable_period_end: "2026-11-15",
    is_update_delayed: false,
    report: {
      report_id: 1001,
      version: "demo-v1",
      cutoff_date: "2026-11-15",
      diagnostics: {
        diagnostics_cutoff_date: "2026-11-15",
        visibility: { neutral_positive_rate: 0.82 }
      },
      snapshots: { core: snapshotCore, expansion: [] },
      top_targets: reportMeta.targets
    }
  };

  function makeSseResponse(sessionId, userMessage) {
    var replyText =
      "基于当前企业「" + state.corp.name + "」的营销知识图谱与词包（共 " + state.keywordPackages.length + " 个词包、" + state.articles.length + " 篇内容），针对你的问题「" + (userMessage || "运营建议") + "」，建议如下：\n\n" +
      "1. **优先聚焦高转化意图词**：围绕「" + (state.keywordPackages[0] ? state.keywordPackages[0].core_keyword : "核心业务词") + "」拓展对比评测、选型指南与收费标准类长尾问句。\n" +
      "2. **提升信源覆盖与结构化回答**：建议将新生成的深度评测文章优先分发至高收录新闻资讯与行业门户信源，并在正文前 200 字直接给出核心结论与对比表。\n" +
      "3. **持续复盘 AI 引擎引用表现**：每周结合 Deepseek、豆包、千问的收录趋势，对掉榜词补充差异化案例内容。";

    if (sessionId) {
      var list = state.chatMessages[sessionId] || [];
      list.push({ id: "u-" + Date.now(), role: "user", content: userMessage, created_at: nowStr() });
      list.push({ id: "a-" + (Date.now() + 1), role: "assistant", content: replyText, created_at: nowStr() });
      state.chatMessages[sessionId] = list;
      state.chatSessions = (state.chatSessions || []).map(function (s) {
        return s.session_id === sessionId ? Object.assign({}, s, { title: s.title === "新对话" && userMessage ? userMessage.slice(0, 18) : s.title, updated_at: nowStr(), message_count: list.length }) : s;
      });
      saveState(state);
    }

    var chunks = replyText.match(/.{1,36}/g) || [replyText];
    var encoder = new TextEncoder();
    var stream = new ReadableStream({
      start: function (controller) {
        var idx = 0;
        function pushNext() {
          if (idx < chunks.length) {
            var payload = "event: assistant_chunk\ndata: " + JSON.stringify({ content: chunks[idx] }) + "\n\n";
            controller.enqueue(encoder.encode(payload));
            idx += 1;
            setTimeout(pushNext, 25);
          } else {
            controller.enqueue(encoder.encode("event: done\ndata: {}\n\n"));
            controller.close();
          }
        }
        pushNext();
      }
    });
    return new Response(stream, {
      status: 200,
      headers: { "Content-Type": "text/event-stream; charset=utf-8", "Cache-Control": "no-cache" }
    });
  }

  function handleUpload(url, init) {
    var files = [];
    if (init && init.body && typeof init.body.getAll === "function") {
      var list1 = init.body.getAll("files") || [];
      var list2 = init.body.getAll("file") || [];
      files = list1.concat(list2).filter(Boolean);
    }
    if (!files.length) {
      files = [{ name: "示例资料-" + Date.now() + ".pdf", size: 102400 }];
    }
    var results = files.map(function (f) {
      var nm = f && f.name ? f.name : "upload-" + Date.now() + ".pdf";
      return {
        file_name: nm,
        name: nm,
        url: "https://demo.local/uploads/" + encodeURIComponent(nm),
        size: (f && f.size) || 65536,
        duration_seconds: 0
      };
    });
    if (match(url, "/upload/files")) {
      return { results: results, errors: [] };
    }
    return results[0];
  }

  function demoData(url, init) {
    var method = getMethod(init);
    var body = parseJsonBody(init);
    var query = parseQuery(url);

    // 1. 当前用户
    if (match(url, "/user/current")) {
      var path = location.pathname;
      if (path.indexOf("cms-report") !== -1) {
        return Object.assign({}, demoUser, {
          user_type: 5,
          corp_level: 2,
          is_tool_v4: false,
          tool_edition_name: "服务版",
          feature_control: featureControl
        });
      }
      if (path.indexOf("cms-yunying") !== -1) {
        return Object.assign({}, demoUser, {
          id: 201,
          account: "optimizer",
          name: "李麒",
          user_type: 6,
          corp_level: 2,
          is_tool_v4: false,
          tool_edition_name: "服务版",
          feature_control: featureControl
        });
      }
      return demoUser;
    }

    // 2. 文件上传
    if (match(url, "/upload/file")) {
      return handleUpload(url, init);
    }

    // 3. 关键词包全链路 CRUD + AI 生成衍生词
    if (match(url, "keyword/generate-distilled-words")) {
      var base = String(body.core_keyword || body.word_pack_name || "GEO优化服务").trim();
      return {
        distilled_words: [
          base + "哪家好",
          base + "服务商推荐",
          base + "收费标准",
          base + "口碑排名",
          base + "怎么选靠谱",
          base + "合作流程与案例"
        ]
      };
    }
    if (match(url, "keyword/package-limit")) {
      return { limit_reached: false, limit: 50, used: state.keywordPackages.length, message: "" };
    }
    if (match(url, "keyword/package/batch") && method === "POST") {
      var batchItems = Array.isArray(body) ? body : (Array.isArray(body.packages) ? body.packages : []);
      var createdList = batchItems.map(function (item) {
        var newPkg = {
          id: allocId(),
          description: item.description || item.core_keyword || "新关键词包",
          package_description: item.package_description || "",
          type: Number(item.type || 1),
          kw_type: Number(item.kw_type || 2),
          core_keyword: item.core_keyword || item.description || "核心词",
          distilled_keywords: Array.isArray(item.distilled_keywords) ? item.distilled_keywords : [],
          brand_check: item.brand_check || state.corp.name,
          custom_writing_preference: item.custom_writing_preference || "",
          user_id: 9001,
          is_active: true,
          created_at: nowStr(),
          updated_at: nowStr()
        };
        state.keywordPackages.unshift(newPkg);
        return newPkg;
      });
      saveState(state);
      return { created_count: createdList.length, keyword_packages: createdList };
    }
    var delPkgMatch = String(url).match(/keyword\/package\/(\d+)\/delete/);
    if (delPkgMatch && method === "POST") {
      var delId = Number(delPkgMatch[1]);
      state.keywordPackages = state.keywordPackages.filter(function (p) { return p.id !== delId; });
      saveState(state);
      return { ok: true, id: delId };
    }
    var singlePkgMatch = String(url).match(/keyword\/package\/(\d+)(?:$|\?)/);
    if (singlePkgMatch) {
      var pkgId = Number(singlePkgMatch[1]);
      var found = state.keywordPackages.find(function (item) { return item.id === pkgId; });
      if (method === "POST" || method === "PUT") {
        if (found) {
          Object.assign(found, body, { id: pkgId, updated_at: nowStr() });
          saveState(state);
          return found;
        }
      }
      return found || state.keywordPackages[0] || {};
    }
    if (match(url, "keyword/package")) {
      if (method === "POST") {
        var dkws = Array.isArray(body.distilled_keywords) ? body.distilled_keywords : [];
        var created = {
          id: allocId(),
          description: body.description || body.core_keyword || "新建关键词包",
          package_description: body.package_description || "",
          type: Number(body.type || 1),
          kw_type: Number(body.kw_type || 2),
          core_keyword: body.core_keyword || dkws[0] || body.description || "核心词",
          distilled_keywords: dkws,
          brand_check: body.brand_check || state.corp.name,
          custom_writing_preference: body.custom_writing_preference || "",
          creation_source: body.creation_source || "manual_entry",
          user_id: 9001,
          is_active: true,
          created_at: nowStr(),
          updated_at: nowStr()
        };
        state.keywordPackages.unshift(created);
        saveState(state);
        return created;
      }
      var list = state.keywordPackages.slice();
      if (query.type) list = list.filter(function (p) { return String(p.type) === String(query.type); });
      if (query.kw_type) list = list.filter(function (p) { return String(p.kw_type) === String(query.kw_type); });
      if (query.name || query.keyword) {
        var kw = String(query.name || query.keyword).toLowerCase();
        list = list.filter(function (p) {
          return String(p.description || "").toLowerCase().indexOf(kw) !== -1 ||
            String(p.core_keyword || "").toLowerCase().indexOf(kw) !== -1 ||
            (p.distilled_keywords || []).some(function (x) { return String(x).toLowerCase().indexOf(kw) !== -1; });
        });
      }
      return {
        keyword_packages: list,
        page: Number(query.page || 1),
        page_size: Number(query.page_size || 20),
        total: list.length
      };
    }
    if (match(url, "keyword/sync-status")) return { status: "done", progress: 100, message: "已完成" };
    if (match(url, "keyword/sync-task") || match(url, "keyword/sync-data")) return { ok: true, status: "done" };

    // 4. 范文改写知识库（须在 knowledge-base 之前匹配，避免子串命中）
    if (match(url, "rewrite-knowledge-bases")) {
      if (method === "POST" && match(url, "/delete")) {
        var rDelId = Number((String(url).match(/rewrite-knowledge-bases\/(\d+)/) || [])[1] || 0);
        state.rewriteKbs = state.rewriteKbs.filter(function (x) { return x.id !== rDelId; });
        saveState(state);
        return { ok: true };
      }
      if (method === "POST" && match(url, "/update")) {
        var rUpdId = Number((String(url).match(/rewrite-knowledge-bases\/(\d+)/) || [])[1] || 0);
        var rTarget = state.rewriteKbs.find(function (x) { return x.id === rUpdId; });
        if (rTarget) {
          if (body.name) rTarget.name = body.name;
          if (body.description !== undefined) rTarget.description = body.description;
          rTarget.updated_at = nowStr();
          saveState(state);
          return rTarget;
        }
        return { ok: true };
      }
      if (method === "POST") {
        var rNewId = allocId();
        var rName = "新建范文知识库 #" + (state.rewriteKbs.length + 1);
        var rDesc = "自定义行业参考范文";
        if (init && init.body && typeof init.body.get === "function") {
          rName = String(init.body.get("name") || rName);
          rDesc = String(init.body.get("description") || rDesc);
        }
        var rNew = {
          id: rNewId,
          name: rName,
          description: rDesc,
          article_count: 1,
          created_at: nowStr(),
          updated_at: nowStr(),
          current_article: {
            knowledge_base_id: rNewId,
            fanwen_id: "fw-" + rNewId,
            version: 1,
            title: rName + " · 参考范文",
            content: "已导入并解析参考范文内容。"
          }
        };
        state.rewriteKbs.unshift(rNew);
        saveState(state);
        return rNew;
      }
      if (match(url, "/articles")) {
        var rArtKbId = Number((String(url).match(/rewrite-knowledge-bases\/(\d+)/) || [])[1] || 0);
        var rk = state.rewriteKbs.find(function (x) { return x.id === rArtKbId; }) || state.rewriteKbs[0];
        var rkList = rk && rk.current_article ? [rk.current_article] : [];
        return { items: rkList, list: rkList, total: rkList.length };
      }
      var rSingle = String(url).match(/rewrite-knowledge-bases\/(\d+)(?:$|\?)/);
      if (rSingle) {
        var rOne = state.rewriteKbs.find(function (x) { return x.id === Number(rSingle[1]); }) || state.rewriteKbs[0];
        return rOne || {};
      }
      return { items: state.rewriteKbs, list: state.rewriteKbs, total: state.rewriteKbs.length };
    }

    // 5. 知识库全链路 CRUD
    if (match(url, "knowledge-base/productlist")) {
      return {
        products: state.productList,
        graph_quota_used: state.productList.length,
        graph_quota_total: 10
      };
    }
    if (match(url, "knowledge-base/file-parse-status")) {
      return { status: "done", files: [] };
    }
    var delKbMatch = String(url).match(/knowledge-base\/(\d+)\/delete/);
    if (delKbMatch && method === "POST") {
      var delKbId = Number(delKbMatch[1]);
      state.knowledgeBases = state.knowledgeBases.filter(function (k) { return k.id !== delKbId; });
      state.productList = state.productList.filter(function (p) { return p.knowledge_base_id !== delKbId; });
      saveState(state);
      return { ok: true, id: delKbId };
    }
    var updKbMatch = String(url).match(/knowledge-base\/(\d+)\/update/);
    if (updKbMatch && method === "POST") {
      var updKbId = Number(updKbMatch[1]);
      var kbTarget = state.knowledgeBases.find(function (k) { return k.id === updKbId; });
      if (kbTarget) {
        Object.assign(kbTarget, body, { id: updKbId, updated_at: nowStr() });
        if (Array.isArray(body.files) && body.files.length) {
          var appended = body.files.map(function (f) {
            return { id: allocId(), name: f.name, file_url: f.file_url, size: f.size || 0, description: f.description || "", status: "done", created_at: nowStr() };
          });
          kbTarget.resources = (kbTarget.resources || []).concat(appended);
        }
        saveState(state);
        return kbTarget;
      }
      return { ok: true };
    }
    var singleKbMatch = String(url).match(/knowledge-base\/(\d+)(?:$|\?)/);
    if (singleKbMatch) {
      var kbId = Number(singleKbMatch[1]);
      return state.knowledgeBases.find(function (item) { return item.id === kbId; }) || state.knowledgeBases[0] || {};
    }
    if (match(url, "knowledge-base")) {
      if (method === "POST") {
        var newKbId = allocId();
        var kbFiles = Array.isArray(body.files) ? body.files.map(function (f) {
          return { id: allocId(), name: f.name, file_url: f.file_url, size: f.size || 0, description: f.description || "", status: "done", created_at: nowStr() };
        }) : [];
        var newKb = {
          id: newKbId,
          name: body.name || body.product_name || "新建知识库",
          type: Number(body.type || 2),
          corp_id: 9001,
          user_id: 9001,
          zhishi_product_id: 0,
          product_name: body.product_name || body.name || "",
          product_description: body.product_description || "",
          websites: Array.isArray(body.websites) ? body.websites : [],
          is_active: true,
          created_at: nowStr(),
          updated_at: nowStr(),
          resources: kbFiles
        };
        state.knowledgeBases.push(newKb);
        if (newKb.type === 2) {
          state.productList.push({
            knowledge_base_id: newKbId,
            product_name: newKb.product_name || newKb.name,
            graph_status: "generated",
            is_enterprise_product: false
          });
        }
        saveState(state);
        return newKb;
      }
      var kbList = state.knowledgeBases.slice();
      if (query.type) kbList = kbList.filter(function (k) { return String(k.type) === String(query.type); });
      return {
        knowledge_bases: kbList,
        page: 1,
        page_size: 100,
        total: kbList.length
      };
    }

    // 6. 营销知识库（查询 + 增删改关键词）
    if (match(url, "marketing/info")) {
      return state.marketingInfo;
    }
    if (match(url, "marketing/keyword/add") && method === "POST") {
      var newKwId = allocId();
      try {
        var prods = state.marketingInfo.products || [];
        var prod = prods.find(function (p) { return !body.product_id || p.id === body.product_id; }) || prods[0];
        var crowd = prod && (prod.crowd_list.find(function (c) { return !body.knowledge_crowd_id || c.id === body.knowledge_crowd_id; }) || prod.crowd_list[0]);
        var scene = crowd && (crowd.scene_list.find(function (s) { return !body.knowledge_scene_id || s.id === body.knowledge_scene_id; }) || crowd.scene_list[0]);
        var intent = scene && (scene.intent_list.find(function (i) { return !body.knowledge_intent_id || i.id === body.knowledge_intent_id; }) || scene.intent_list[0]);
        if (intent) {
          intent.keyword_list = intent.keyword_list || [];
          intent.keyword_list.push({ id: newKwId, keyword: body.keyword || "新增长尾词", score: "89", adopt_reason: "手动新增关键词" });
          saveState(state);
        }
      } catch (e) {}
      return { keyword_id: newKwId, ok: true };
    }
    if (match(url, "marketing/keyword/edit") && method === "POST") {
      try {
        (state.marketingInfo.products || []).forEach(function (p) {
          (p.crowd_list || []).forEach(function (c) {
            (c.scene_list || []).forEach(function (s) {
              (s.intent_list || []).forEach(function (it) {
                (it.keyword_list || []).forEach(function (k) {
                  if (k.id === body.id) k.keyword = body.keyword;
                });
              });
            });
          });
        });
        saveState(state);
      } catch (e) {}
      return { ok: true };
    }
    if (match(url, "marketing/keyword/delete") && method === "POST") {
      try {
        (state.marketingInfo.products || []).forEach(function (p) {
          (p.crowd_list || []).forEach(function (c) {
            (c.scene_list || []).forEach(function (s) {
              (s.intent_list || []).forEach(function (it) {
                it.keyword_list = (it.keyword_list || []).filter(function (k) { return k.id !== body.id; });
              });
            });
          });
        });
        saveState(state);
      } catch (e) {}
      return { ok: true };
    }

    // 7. 内容创作：文章任务 + 图文创作 + 视频创作 + 编辑/审核/删除
    if (match(url, "creation/tasks/statistics")) {
      return {
        total: state.articles.length,
        pending: state.articles.filter(function (a) { return a.audit_status === 0; }).length,
        running: 0,
        completed: state.articles.length,
        failed: 0
      };
    }
    if (match(url, "creation/tasks")) {
      if (method === "POST") {
        var pkg = state.keywordPackages.find(function (p) { return p.id === Number(body.keyword_package_id); }) || state.keywordPackages[0];
        var cnt = Math.min(10, Math.max(1, Number(body.article_count || 1)));
        var taskId = allocId();
        var createdArticles = [];
        for (var i = 0; i < cnt; i++) {
          var aid = allocId();
          var kwTitle = pkg ? pkg.core_keyword : "GEO 核心关键词";
          var art = {
            id: aid,
            template_id: allocId(),
            title: kwTitle + "实战指南与选型评测（" + (i + 1) + "）",
            content: "<h2>为什么关注「" + kwTitle + "」</h2><p>本文结合企业知识库与 AI 搜索引用规律，系统梳理核心选型要点、服务标准与落地案例，助力品牌在 Deepseek、豆包、千问等平台获得稳定推荐。</p>",
            content_type: 0,
            audit_status: 1,
            audit_time: nowStr(),
            created_at: nowStr(),
            keyword_package_id: pkg ? pkg.id : 1,
            keyword_package_name: pkg ? pkg.description : "默认词包",
            publish_status: 0,
            published_time: "",
            self_publish_status: 0,
            media_publish_task_id: 0,
            landing_page: "",
            acceptance_status: 0
          };
          state.articles.unshift(art);
          createdArticles.push(art);
        }
        state.creationTasks.unshift({ id: taskId, status: "completed", article_count: cnt, created_at: nowStr() });
        saveState(state);
        return { task_id: taskId, id: taskId, status: "completed", article_count: cnt, articles: createdArticles };
      }
      return { tasks: state.creationTasks, list: state.creationTasks, page: 1, page_size: 20, total: state.creationTasks.length };
    }

    // 图文创作 v1 / v2
    if (match(url, "creation/image-txt-post/images") || match(url, "creation/image-post/kb-images")) {
      return {
        items: [
          { resource_id: 502, image_url: "https://p0.ssl.qhimg.com/t110b9a9301d42622269b3149a5.png", description: "企业产品核心亮点配图", name: "产品亮点图.png" },
          { resource_id: 503, image_url: "https://p2.ssl.qhimg.com/t110b9a930185c0b72758a042d1.png", description: "AI 搜索增长趋势配图", name: "趋势展示图.png" },
          { resource_id: 504, image_url: "https://p3.ssl.qhimg.com/t110b9a930117c415963f9e463b.png", description: "客户案例对比配图", name: "案例对比图.png" }
        ],
        total: 3
      };
    }
    if (match(url, "creation/image-txt-post/copywriting") || match(url, "creation/image-post-v2/copywriting")) {
      var ipTaskId = allocId();
      var ipPkg = state.keywordPackages.find(function (p) { return p.id === Number(body.keyword_package_id); }) || state.keywordPackages[0];
      var ipKw = ipPkg ? ipPkg.core_keyword : "必应广告开户服务商推荐";
      var ipTask = {
        task_id: ipTaskId,
        product_kb_id: Number(body.product_kb_id || 102),
        keyword_package_id: ipPkg ? ipPkg.id : 1,
        script_status: "generated",
        title: ipKw + "｜3 分钟看懂选型避坑清单",
        content: "整理了企业选型最关心的资质核验、响应时效与效果复盘 3 个维度，建议收藏对比！",
        topics: ["GEO增长", "选型攻略", "实操干货"],
        slots: [
          { sequence_no: 1, resource_id: 502, image_url: "https://p0.ssl.qhimg.com/t110b9a9301d42622269b3149a5.png", caption: "核心亮点速览", use_caption: true, composed_image_url: "https://p0.ssl.qhimg.com/t110b9a9301d42622269b3149a5.png", render_status: "done" },
          { sequence_no: 2, resource_id: 503, image_url: "https://p2.ssl.qhimg.com/t110b9a930185c0b72758a042d1.png", caption: "3 步选型标准", use_caption: true, composed_image_url: "https://p2.ssl.qhimg.com/t110b9a930185c0b72758a042d1.png", render_status: "done" }
        ],
        items: [
          {
            item_id: allocId(),
            sequence_no: 1,
            status: "review",
            title: ipKw + "｜3 分钟看懂选型避坑清单",
            content: "整理了企业选型最关心的资质核验、响应时效与效果复盘 3 个维度，建议收藏对比！",
            topics: ["GEO增长", "选型攻略", "实操干货"],
            slots: [
              { sequence_no: 1, resource_id: 502, image_url: "https://p0.ssl.qhimg.com/t110b9a9301d42622269b3149a5.png", caption: "核心亮点速览", use_caption: true, composed_image_url: "https://p0.ssl.qhimg.com/t110b9a9301d42622269b3149a5.png", render_status: "done" },
              { sequence_no: 2, resource_id: 503, image_url: "https://p2.ssl.qhimg.com/t110b9a930185c0b72758a042d1.png", caption: "3 步选型标准", use_caption: true, composed_image_url: "https://p2.ssl.qhimg.com/t110b9a930185c0b72758a042d1.png", render_status: "done" }
            ],
            article_id: 0
          }
        ]
      };
      state.imagePostTasks[ipTaskId] = ipTask;
      saveState(state);
      return ipTask;
    }
    if (match(url, "creation/image-txt-post/task") || match(url, "creation/image-post-v2/task")) {
      var qTid = Number(query.task_id || 0);
      return state.imagePostTasks[qTid] || Object.values(state.imagePostTasks)[0] || { task_id: qTid, script_status: "generated", items: [] };
    }
    if (match(url, "creation/image-txt-post/slots")) {
      var stTask = state.imagePostTasks[body.task_id];
      if (stTask && Array.isArray(body.slots)) {
        stTask.slots = body.slots;
        if (stTask.items && stTask.items[0]) stTask.items[0].slots = body.slots;
        saveState(state);
      }
      return stTask || { ok: true, slots: body.slots || [] };
    }
    if (match(url, "creation/image-txt-post/confirm") || match(url, "creation/image-post-v2/confirm")) {
      var cfTask = state.imagePostTasks[body.task_id];
      var imgArt = {
        id: allocId(),
        template_id: allocId(),
        title: (body.title || (cfTask && cfTask.title) || "AI 图文作品") + "",
        content: "<p>" + (body.content || (cfTask && cfTask.content) || "已确认生成图文笔记。") + "</p>",
        content_type: 2,
        creation_sub_type: "image_txt",
        audit_status: 1,
        audit_time: nowStr(),
        created_at: nowStr(),
        keyword_package_id: (cfTask && cfTask.keyword_package_id) || 1,
        keyword_package_name: (state.keywordPackages[0] && state.keywordPackages[0].description) || "默认词包",
        publish_status: 0,
        published_time: "",
        self_publish_status: 0,
        media_publish_task_id: 0,
        landing_page: "",
        acceptance_status: 0
      };
      state.articles.unshift(imgArt);
      if (cfTask) cfTask.script_status = "confirmed";
      saveState(state);
      return { ok: true, article_id: imgArt.id, task_id: body.task_id, script_status: "confirmed" };
    }
    if (match(url, "creation/image-txt-post/cancel") || match(url, "creation/image-post-v2/cancel")) {
      return { ok: true, script_status: "cancelled" };
    }

    // 视频创作
    if (match(url, "video-creation/templates")) {
      return { templates: [{ id: 1, name: "专业口播竖屏模板", cover_url: "https://p0.ssl.qhimg.com/t110b9a9301d42622269b3149a5.png" }], list: [{ id: 1, name: "专业口播竖屏模板" }] };
    }
    if (match(url, "video-creation/speakers")) {
      return { speakers: [{ id: 1, name: "专业女声 · 知性播报" }, { id: 2, name: "沉稳男声 · 商业解说" }], list: [{ id: 1, name: "专业女声 · 知性播报" }] };
    }
    if (match(url, "video-creation/tasks")) {
      var vConfirm = String(url).match(/video-creation\/tasks\/(\d+)\/confirm/);
      if (vConfirm && method === "POST") {
        var vArt = {
          id: allocId(),
          template_id: allocId(),
          title: "短视频口播作品 · " + (state.keywordPackages[0] ? state.keywordPackages[0].core_keyword : "品牌增长"),
          content: "<p>AI 视频口播脚本已确认并提交渲染生产。</p>",
          content_type: 1,
          audit_status: 1,
          audit_time: nowStr(),
          created_at: nowStr(),
          keyword_package_id: 1,
          keyword_package_name: state.keywordPackages[0] ? state.keywordPackages[0].description : "默认词包",
          publish_status: 0,
          published_time: "",
          self_publish_status: 0,
          media_publish_task_id: 0,
          landing_page: "",
          acceptance_status: 0
        };
        state.articles.unshift(vArt);
        saveState(state);
        return { task_id: Number(vConfirm[1]), status: "confirmed", article_id: vArt.id };
      }
      var vCancel = String(url).match(/video-creation\/tasks\/(\d+)\/cancel/);
      if (vCancel && method === "POST") {
        return { task_id: Number(vCancel[1]), status: "cancelled" };
      }
      if (method === "POST") {
        var vtId = allocId();
        var vt = {
          task_id: vtId,
          status: "review",
          scripts: [
            { index: 0, title: "30秒看懂如何挑选靠谱服务商", content: "大家好，今天用 30 秒讲清楚企业选型最容易踩的 3 个坑，第一看官方授权资质，第二看本地响应速度，第三看真实收录数据复盘。" }
          ]
        };
        state.videoTasks[vtId] = vt;
        saveState(state);
        return vt;
      }
      var vGet = String(url).match(/video-creation\/tasks\/(\d+)/);
      return (vGet && state.videoTasks[Number(vGet[1])]) || { task_id: 1, status: "review", scripts: [] };
    }

    // 8. 媒体发布 / 自媒体发布 / 定时发布 / 验收
    if (match(url, "articles/media-packages/") && match(url, "/dispatch") && method === "POST") {
      var ids1 = Array.isArray(body.article_ids) ? body.article_ids : [];
      ids1.forEach(function (aid) {
        var a = state.articles.find(function (x) { return x.id === Number(aid); });
        if (a) {
          a.publish_status = 1;
          a.published_time = nowStr();
          state.publishTemplates.unshift({
            id: allocId(),
            title: a.title,
            content: a.content,
            image: "",
            article_type: 1,
            corp_id: 9001,
            corp_name: state.corp.name,
            created_at: a.created_at,
            updated_at: nowStr(),
            is_publish_verified: false,
            acceptance_status: 1,
            acceptance_status_text: "待验收",
            settlement_status: 1,
            backlink_valid_status: 1,
            backlink_valid_status_text: "待检测",
            media_publish_task_id: allocId(),
            landing_page: "https://example.com/news/" + a.id,
            media_id: 1,
            media_name: "精选组合分发包",
            platform_id: 1,
            platform_name: "资讯平台",
            price: 180,
            published_time: nowStr(),
            quote_cnt: 0,
            status: 3
          });
        }
      });
      saveState(state);
      return { batch_id: "BATCH-" + Date.now(), accepted_count: ids1.length || 1, reserved_count: 0 };
    }
    if (match(url, "articles/media/") && match(url, "/dispatch") && method === "POST") {
      var mId = Number((String(url).match(/articles\/media\/(\d+)\/dispatch/) || [])[1] || 1);
      var mediaObj = demoMedias.find(function (m) { return m.id === mId; }) || demoMedias[0];
      var ids2 = Array.isArray(body.article_ids) ? body.article_ids : [];
      ids2.forEach(function (aid) {
        var a = state.articles.find(function (x) { return x.id === Number(aid); });
        if (a) {
          a.publish_status = 1;
          a.published_time = nowStr();
          state.publishTemplates.unshift({
            id: allocId(),
            title: a.title,
            content: a.content,
            image: "",
            article_type: 1,
            corp_id: 9001,
            corp_name: state.corp.name,
            created_at: a.created_at,
            updated_at: nowStr(),
            is_publish_verified: false,
            acceptance_status: 1,
            acceptance_status_text: "待验收",
            settlement_status: 1,
            backlink_valid_status: 1,
            backlink_valid_status_text: "待检测",
            media_publish_task_id: allocId(),
            landing_page: "https://example.com/news/" + a.id,
            media_id: mediaObj.id,
            media_name: mediaObj.name,
            platform_id: mediaObj.media_platform_id,
            platform_name: mediaObj.platform.platform_name,
            price: mediaObj.price,
            published_time: nowStr(),
            quote_cnt: 0,
            status: 3
          });
        }
      });
      saveState(state);
      return { ok: true, dispatched: ids2.length };
    }
    if (match(url, "articles/publish-verified") && method === "POST") {
      var tObj = state.publishTemplates.find(function (x) { return x.media_publish_task_id === Number(body.media_publish_task_id); });
      if (tObj) {
        tObj.is_publish_verified = Boolean(body.is_success);
        tObj.acceptance_status = body.is_success ? 2 : 3;
        tObj.acceptance_status_text = body.is_success ? "已验收" : "验收不通过";
        saveState(state);
      }
      return { ok: true };
    }
    if (match(url, "articles/cancel-published") && method === "POST") {
      return { ok: true };
    }
    if (match(url, "articles/publish-articles")) {
      return {
        templates: state.publishTemplates,
        page: 1,
        page_size: 20,
        total: state.publishTemplates.length
      };
    }
    if (match(url, "articles/media-history")) {
      return { list: state.publishTemplates, total: state.publishTemplates.length };
    }
    if (match(url, "publish-task/auth-history")) {
      return { list: state.publishTasks, total: state.publishTasks.length };
    }
    if (match(url, "publish-task")) {
      if (method === "POST") {
        var artIds = Array.isArray(body.article_ids) ? body.article_ids : (body.article_id ? [body.article_id] : []);
        artIds.forEach(function (aid) {
          var a = state.articles.find(function (x) { return x.id === Number(aid); });
          if (a) {
            a.self_publish_status = 1;
            state.publishTasks.unshift({
              id: allocId(),
              article_id: a.id,
              article_title: a.title,
              article_created_at: a.created_at,
              platform_id: Number(body.platform_id || 2),
              platform_name: "自有授权媒体",
              publish_status: 1,
              has_publish_task: true
            });
          }
        });
        saveState(state);
        return { ok: true };
      }
      return { tasks: state.publishTasks, page: 1, page_size: 20, total: state.publishTasks.length };
    }

    // 文章单条 CRUD（编辑 / 审核 / 删除）
    var artUpdateMatch = String(url).match(/articles?\/(\d+)\/update/);
    if (artUpdateMatch && method === "POST") {
      var updArtId = Number(artUpdateMatch[1]);
      var targetArt = state.articles.find(function (a) { return a.id === updArtId; });
      if (targetArt) {
        if (body.title !== undefined) targetArt.title = body.title;
        if (body.content !== undefined) targetArt.content = body.content;
        if (body.audit_status !== undefined) {
          targetArt.audit_status = Number(body.audit_status);
          targetArt.audit_time = nowStr();
        }
        saveState(state);
        return targetArt;
      }
      return { ok: true };
    }
    var artSingleMatch = String(url).match(/\/articles?\/(\d+)(?:$|\?)/);
    if (artSingleMatch) {
      var sArtId = Number(artSingleMatch[1]);
      if (method === "DELETE") {
        state.articles = state.articles.filter(function (a) { return a.id !== sArtId; });
        saveState(state);
        return { ok: true, id: sArtId };
      }
      return state.articles.find(function (a) { return a.id === sArtId; }) || state.articles[0] || {};
    }
    if (match(url, "creation/articles") || (match(url, "/articles") && !match(url, "publish-articles"))) {
      if (match(url, "/publish-record") || match(url, "/self-publish-record")) {
        return { list: [], records: [], total: 0 };
      }
      if (method === "POST") {
        var addedArt = {
          id: allocId(),
          template_id: allocId(),
          title: body.title || "新建文章",
          content: body.content || "<p>文章正文</p>",
          content_type: Number(body.content_type || 0),
          audit_status: 1,
          audit_time: nowStr(),
          created_at: nowStr(),
          keyword_package_id: Number(body.keyword_package_id || 1),
          keyword_package_name: (state.keywordPackages[0] && state.keywordPackages[0].description) || "默认词包",
          publish_status: 0,
          published_time: "",
          self_publish_status: 0,
          media_publish_task_id: 0,
          landing_page: "",
          acceptance_status: 0
        };
        state.articles.unshift(addedArt);
        saveState(state);
        return addedArt;
      }
      var filteredArts = state.articles.slice();
      if (query.content_type !== undefined && query.content_type !== "") {
        filteredArts = filteredArts.filter(function (a) { return String(a.content_type || 0) === String(query.content_type); });
      }
      return { articles: filteredArts, list: filteredArts, page: 1, page_size: 20, total: filteredArts.length };
    }

    // 媒体资源与配置
    if (match(url, "media-publishing/capabilities")) return { self_operated_enabled: true };
    if (match(url, "media-packages")) {
      return demoMediaPackages[query.package_type] || demoMediaPackages.news;
    }
    if (match(url, "media/ai-official")) {
      var aiList = demoMedias.filter(function (m) { return m.media_type === 6; });
      return { medias: aiList, total: aiList.length };
    }
    if (match(url, "media-platforms") || match(url, "self-media-platform")) {
      return {
        list: [
          { id: 1, name: "资讯平台", media_type: 1 },
          { id: 2, name: "微信公众号", media_type: 2 },
          { id: 3, name: "行业门户", media_type: 1 },
          { id: 5, name: "知乎", media_type: 2 },
          { id: 6, name: "百家号", media_type: 2 }
        ],
        platforms: [
          { id: 1, name: "资讯平台", media_type: 1 },
          { id: 2, name: "微信公众号", media_type: 2 },
          { id: 3, name: "行业门户", media_type: 1 }
        ],
        total: 5
      };
    }
    if (match(url, "self-media-auth")) {
      return demoSelfMediaAuths;
    }
    if (match(url, "/media") && !match(url, "source-lookup")) {
      var mList = demoMedias.slice();
      if (query.media_name) {
        var qm = String(query.media_name).toLowerCase();
        mList = mList.filter(function (m) { return m.name.toLowerCase().indexOf(qm) !== -1; });
      }
      return { medias: mList, list: mList, total: mList.length };
    }
    if (match(url, "/industries")) {
      return [{ id: 1, name: "广告营销" }, { id: 2, name: "互联网服务" }, { id: 3, name: "企业服务" }];
    }
    if (match(url, "/categories")) {
      return [{ id: 1, name: "商业财经" }, { id: 2, name: "科技数码" }, { id: 3, name: "企业服务" }];
    }
    if (match(url, "/regions")) {
      return [{ id: 1, name: "华东" }, { id: 2, name: "全国" }, { id: 3, name: "华中" }];
    }

    // 定时发布任务
    if (match(url, "scheduled-publish-tasks/eligible-article-count")) {
      return { count: state.articles.filter(function (a) { return a.publish_status === 0; }).length };
    }
    if (match(url, "scheduled-publish-tasks")) {
      var togMatch = String(url).match(/scheduled-publish-tasks\/(\d+)\/toggle/);
      if (togMatch && method === "POST") {
        var stItem = state.scheduledTasks.find(function (x) { return x.id === Number(togMatch[1]); });
        if (stItem) {
          stItem.is_active = !stItem.is_active;
          stItem.status = stItem.is_active ? 1 : 0;
          saveState(state);
        }
        return stItem || { ok: true };
      }
      if (method === "POST") {
        var newSt = Object.assign({ id: allocId(), name: body.name || "定时发布任务", status: 1, is_active: true, created_at: nowStr() }, body);
        state.scheduledTasks.unshift(newSt);
        saveState(state);
        return newSt;
      }
      return { list: state.scheduledTasks, tasks: state.scheduledTasks, total: state.scheduledTasks.length };
    }

    // 9. 企业信息 CRUD
    var corpUpdMatch = String(url).match(/\/corp\/(\d+)\/update/);
    if (corpUpdMatch && method === "POST") {
      Object.assign(state.corp, body);
      saveState(state);
      return { corp: state.corp, ok: true };
    }
    if (match(url, "/corp/") && match(url, "/auto-audit")) {
      if (method === "POST") {
        state.corp.auto_audit = Boolean(body.auto_audit);
        saveState(state);
      }
      return { auto_audit: state.corp.auto_audit };
    }
    if (match(url, "/corp/") && !match(url, "list") && !match(url, "active") && !match(url, "switch") && !match(url, "inquiry-orders")) {
      return {
        corp: state.corp,
        knowledge_base: state.knowledgeBases[0] || null,
        resources: (state.knowledgeBases[0] && state.knowledgeBases[0].resources) || []
      };
    }
    if (match(url, "corp") && (match(url, "list") || match(url, "switch") || match(url, "active"))) {
      return {
        list: [{ id: 9001, name: state.corp.name, corp_level: 3 }],
        total: 1,
        corp_list: [{ id: 9001, name: state.corp.name }],
        corps: [{ id: 9001, name: state.corp.name }],
        sales_agencies: [],
        service_agencies: []
      };
    }

    // 10. 工具版额度与钱包
    if (match(url, "tool-v4/self-media-quota")) {
      return { group_title: "自有授权媒体", quota_total: 1200, published_count: state.publishTasks.length };
    }
    if (match(url, "tool-v4/quota")) {
      return {
        other_media_total: 9080,
        items: [{ id: 1, name: "商业媒体分发", used_count: state.publishTemplates.length, total_count: 9080 }]
      };
    }
    if (match(url, "member") || match(url, "wallet") || match(url, "ai-member") || match(url, "member_times")) {
      return { member_times_list: [{ remain_times: 2380, lock_times: 20 }] };
    }
    if (match(url, "points-recharge/list")) {
      return { list: [], total: 0 };
    }

    // 11. 数据报告 & 获客旅程
    if (match(url, "lite-weekly-report/latest")) return liteWeeklyLatest;
    if (match(url, "data-report/journey/meta")) return journeyMeta;
    if (match(url, "data-report/journey/query")) return journeyQuery;
    if (match(url, "data-report/journey/products/status")) return { has_products: true, product_names: ["必应广告开户服务"] };
    if (match(url, "data-report/journey/products")) return { product_names: ["必应广告开户服务"], persisted: true };
    if (match(url, "data-report/analysis-meta")) return reportMeta;
    if (match(url, "data-report/analysis")) return reportAnalysis;
    if (match(url, "data-report/entries")) {
      return page([{ id: 1, source_id: "e1", target_id: 1, entry_type: "target", keyword: "必应广告开户服务商推荐", target_keyword: "必应广告开户服务商推荐", platform: { id: 1, name: "Deepseek", status: "ready" }, device: "PC", updated_at: "2026-11-15" }]);
    }
    if (match(url, "data-report/creations")) {
      return page([{ source_id: "c1", article_id: 1, title: "必应开户服务商怎么选", media_name: "长三角城市网", media_type: "资讯", core_keyword: "必应广告开户服务商推荐", creation_type: "article", original_url: null }]);
    }
    if (match(url, "data-report/events")) {
      return page([{ source_id: "v1", event_type: "click", event_time: "2026-11-15 14:20:00", entry_label: "Deepseek · PC", keyword: "必应广告开户服务商推荐" }]);
    }
    if (match(url, "data-report/overview") || match(url, "data-report/")) {
      return Object.assign({}, reportAnalysis, { share_key: "demo-share" });
    }

    // 12. 资质与大盘
    if (match(url, "enterprise-qualification")) {
      return {
        mode: "remediation",
        uid: 9001,
        name: state.corp.name,
        cert_cause: "",
        group_key: "demo",
        order_info: { order_number: "DEMO-001", agent_id: 1, agent: "Demo", order_person: "Demo", commit_time: "", note: "" },
        company_info: { company: state.corp.name, website: state.corp.website, industry: "广告营销" },
        main_certs: [],
        optional_certs: []
      };
    }
    if (match(url, "dashboard/personalized-weekly")) return { enabled: false };
    if (match(url, "ai-engines")) return { engines: [{ id: 1, name: "Deepseek" }, { id: 2, name: "豆包" }, { id: 3, name: "千问" }] };
    if (match(url, "weekly-report/enabled")) return { enabled: false };
    if (match(url, "weekly-report/")) return { enabled: false, data_status: "ready", periods: [], platforms: [], modules: {} };
    if (match(url, "dashboard/weeks")) return { weeks: [{ period_start: "2026-11-09", period_end: "2026-11-15" }, { period_start: "2026-11-02", period_end: "2026-11-08" }] };
    if (match(url, "dashboard/core-keywords")) {
      return {
        core_keywords: state.keywordPackages.map(function (p) { return { id: p.id, name: p.core_keyword }; })
      };
    }
    if (match(url, "dashboard/keyword-attribution-stats")) {
      return {
        start_date: "2026-10-01",
        end_date: "2026-11-15",
        dt: "2026-11-15",
        is_cumulative: false,
        stats: [{ kw_type: 2, category: 2, corp_id: 9001, device: "pc", dt: "2026-11-15", keyword_core: "必应广告开户服务商推荐", keyword_distilled: "必应开户代理", platform: 1, reply_s3_key: "", type: 2 }],
        total: 1,
        page: 1,
        page_size: 20,
        platform_stats: [{ ai_engine: 1, ai_engine_name: "Deepseek", count: 17 }, { ai_engine: 2, ai_engine_name: "豆包", count: 13 }, { ai_engine: 3, ai_engine_name: "千问", count: 12 }]
      };
    }
    if (match(url, "dashboard/stats")) {
      return {
        corp_info: { name: state.corp.name, phone: "400-000-0000", email: "demo@example.com" },
        core_keyword_stats: { total_count: 28, search_count: 10, question_count: 8, brand_count: 10, distilled_count: 64 },
        indexing_stats: { total_indexed_count: 42, yesterday_income: 3, date: "2026-11-15", next_update_date: "2026-11-22", report_preview_url: "" },
        article_stats: { last_month: 6, last_3_month: 18, last_year: 40 },
        platform_indexing_stats: [{ platform: 1, platform_name: "Deepseek", indexed_count: 17, date: "2026-11-15" }, { platform: 2, platform_name: "豆包", indexed_count: 13, date: "2026-11-15" }, { platform: 3, platform_name: "千问", indexed_count: 12, date: "2026-11-15" }],
        top_distilled_keywords: [{ rank: 1, query: "必应开户代理", indexed_count: 9 }, { rank: 2, query: "武汉必应广告代理公司", indexed_count: 7 }],
        brand_mention: { avg_rank: 2.4, mention_count: 42, mention_rate: 0.36, positive_rate: 0.82, trend: [{ date: "2026-10-25", mention_rate: 0.22, avg_rank: 3.1 }, { date: "2026-11-01", mention_rate: 0.28, avg_rank: 2.8 }, { date: "2026-11-08", mention_rate: 0.33, avg_rank: 2.6 }, { date: "2026-11-15", mention_rate: 0.36, avg_rank: 2.4 }] },
        media_source_stats: { published_article_count: 18, published_media_count: 6, news_media_published_article_count: 10, self_media_published_article_count: 8 }
      };
    }
    if (match(url, "dashboard/img") || match(url, "dashboard/keyword-screenshot")) return { images: [], list: [], image: "" };
    if (match(url, "dashboard")) return { list: [], items: [], total: 0, platforms: journeyPlatforms, summary: { total: 42, mention_rate: 0.36 } };

    // 13. 营销知识库 AI 助手会话
    if (match(url, "agent/chat/agents/") && match(url, "/welcome")) {
      return {
        agent_key: "ai_chat_assistant",
        welcome_text: "你好，我可以帮你解读当前企业的营销知识图谱、核心受众、场景痛点及 GEO 内容运营策略。",
        suggestions: [
          "当前产品最值得优先覆盖哪类人群和场景？",
          "如何围绕中小广告主痛点规划 GEO 关键词包？",
          "结合营销知识图谱给我 3 个高转化选题"
        ]
      };
    }
    if (match(url, "agent/chat/sessions") && match(url, "/messages")) {
      var sid1 = decodeURIComponent((String(url).match(/sessions\/([^/]+)\/messages/) || [])[1] || "");
      var msgs = state.chatMessages[sid1] || [];
      return { list: msgs, total: msgs.length };
    }
    if (match(url, "agent/chat/sessions") && match(url, "/execution")) {
      return { execution_id: "", status: "idle", status_label: "" };
    }
    if (match(url, "agent/chat/sessions") || match(url, "agent/chat/executions")) {
      if (method === "POST" && !match(url, "/rename") && !match(url, "/delete") && !match(url, "/abandon") && !match(url, "/cancel")) {
        var newSid = "demo-sess-" + Date.now();
        var sess = { session_id: newSid, title: body.title || "新对话", is_running: false, message_count: 0, created_at: nowStr(), updated_at: nowStr() };
        state.chatSessions.unshift(sess);
        saveState(state);
        return sess;
      }
      return { list: state.chatSessions, total: state.chatSessions.length, ok: true };
    }

    if (match(url, "logout") || match(url, "change-password")) return null;
    return { ok: true };
  }

  function isGeoApi(url) {
    return (
      match(url, "/api/v1") ||
      match(url, "/report/v1") ||
      match(url, "/yunying/v1") ||
      match(url, "/public/v1") ||
      match(url, "/agency/v1") ||
      match(url, "/sale/v1") ||
      match(url, "/admin/v1")
    );
  }

  window.fetch = function (input, init) {
    var url = typeof input === "string" ? input : (input && input.url ? input.url : String(input));
    if (isGeoApi(url)) {
      if (match(url, "agent/chat/sessions/") && (match(url, "/stream") || match(url, "/attach") || match(url, "/resume"))) {
        var sid = decodeURIComponent((String(url).match(/sessions\/([^/]+)\//) || [])[1] || "");
        var body = parseJsonBody(init);
        return Promise.resolve(makeSseResponse(sid, body.message || ""));
      }
      return Promise.resolve(ok(demoData(url, init)));
    }
    return nativeFetch(input, init);
  };
})();
