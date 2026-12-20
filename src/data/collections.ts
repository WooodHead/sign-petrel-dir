import { items } from "../lib/catalog";

export interface ComparisonPair {
  slug: string;
  a: string;
  b: string;
  focusEn: string;
  focusZh: string;
}

export interface CliffScenario {
  slug: string;
  toolSlug: string;
  titleEn: string;
  titleZh: string;
  beforeSenders: number;
  beforeEnvYr: number;
  beforeApiMo: number;
  afterSenders: number;
  afterEnvYr: number;
  afterApiMo: number;
  noteEn: string;
  noteZh: string;
}

export interface GuideMeta {
  slug: string;
  titleEn: string;
  titleZh: string;
  summaryEn: string;
  summaryZh: string;
  readMinutes: number;
  updatedAt: string;
}

export const comparisonPairs: ComparisonPair[] = [
  { slug: "docusign-vs-dropbox-sign", a: "docusign", b: "dropbox-sign", focusEn: "100 env/user/yr cap vs unlimited team sends", focusZh: "每人年 100 份上限与团队不限份对比" },
  { slug: "docusign-vs-boldsign", a: "docusign", b: "boldsign", focusEn: "$30/user capped vs $99/mo flat unlimited users", focusZh: "按坐席限额与 99 美元不限人数封顶对比" },
  { slug: "docusign-vs-signwell", a: "docusign", b: "signwell", focusEn: "$30/user/mo vs $30/mo including 3 senders", focusZh: "每人 30 美元与含 3 人团队价对比" },
  { slug: "docusign-vs-signnow", a: "docusign", b: "signnow", focusEn: "Standard $30/user vs signNow Business $8/user", focusZh: "Standard 30 美元与 Business 8 美元对比" },
  { slug: "docusign-vs-esignatures", a: "docusign", b: "esignatures", focusEn: "Seat subscriptions vs $0.49 pay-per-contract", focusZh: "按席位订阅与按份 0.49 美元预付对比" },
  { slug: "docusign-vs-documenso", a: "docusign", b: "documenso", focusEn: "Closed-source seats vs open-source Teams $40/mo", focusZh: "闭源席位与开源团队 40 美元对比" },
  { slug: "docusign-vs-docuseal", a: "docusign", b: "docuseal", focusEn: "Per-seat capped vs OSS self-hosted or $0.20 API", focusZh: "按席位限额与开源自托管/接口对比" },
  { slug: "dropbox-sign-vs-signwell", a: "dropbox-sign", b: "signwell", focusEn: "2-seat $50/mo floor vs 3-seat $30/mo bundle", focusZh: "2 人起购 50 美元与含 3 人 30 美元对比" },
  { slug: "dropbox-sign-vs-boldsign", a: "dropbox-sign", b: "boldsign", focusEn: "Per-seat $25 vs flat $99/mo unlimited ceiling", focusZh: "每人 25 美元与 99 美元无限人数对比" },
  { slug: "boldsign-vs-signwell", a: "boldsign", b: "signwell", focusEn: "Flat unlimited cap vs $30 base + $12/extra seat", focusZh: "99 美元封顶与 30 美元加超额坐席对比" },
  { slug: "boldsign-vs-signnow", a: "boldsign", b: "signnow", focusEn: "Business $15/user capped at $99 vs $8/user", focusZh: "15 美元封顶 99 与 8 美元坐席对比" },
  { slug: "signwell-vs-zoho-sign", a: "signwell", b: "zoho-sign", focusEn: "3-seat bundle unlimited vs 25 env/user/mo", focusZh: "3 人不限份与每人月 25 份对比" },
  { slug: "signnow-vs-zoho-sign", a: "signnow", b: "zoho-sign", focusEn: "Unlimited Business $8 vs Zoho Standard $10", focusZh: "8 美元不限与 10 美元限额对比" },
  { slug: "signeasy-vs-signnow", a: "signeasy", b: "signnow", focusEn: "Signeasy Business $14 vs signNow $8/user", focusZh: "Signeasy 14 美元与 signNow 8 美元对比" },
  { slug: "signeasy-vs-xodo-sign", a: "signeasy", b: "xodo-sign", focusEn: "Unlimited Business $14 vs Xodo Essentials $10", focusZh: "Signeasy 14 美元与 Xodo 10 美元对比" },
  { slug: "signaturely-vs-signwell", a: "signaturely", b: "signwell", focusEn: "Signaturely $40/user vs SignWell $30/3 seats", focusZh: "每人 40 美元与含 3 人 30 美元对比" },
  { slug: "blueink-vs-docusign", a: "blueink", b: "docusign", focusEn: "Blueink $15 (120 env/yr) vs Docusign $30 (100 env/yr)", focusZh: "Blueink 15 美元 120 份与 Docusign 30 美元对比" },
  { slug: "documenso-vs-docuseal", a: "documenso", b: "docuseal", focusEn: "Teams $40 (5 users) vs Pro $200/yr per user", focusZh: "Documenso 5 人包与 DocuSeal 按坐席对比" },
  { slug: "documenso-vs-opensign", a: "documenso", b: "opensign", focusEn: "Managed cloud tiers vs pure AGPL self-hosting", focusZh: "托管云方案与纯开源自托管对比" },
  { slug: "docuseal-vs-opensign", a: "docuseal", b: "opensign", focusEn: "Cloud $0.20 API option vs self-hosted OpenSign", focusZh: "云接口按份计费与自托管对比" },
  { slug: "docusign-api-vs-dropbox-sign-api", a: "docusign-api", b: "dropbox-sign-api", focusEn: "Starter $50 (40 env) vs Essentials $75 (50 req)", focusZh: "月 40 份 50 美元与月 50 份 75 美元对比" },
  { slug: "docusign-api-vs-signwell-api", a: "docusign-api", b: "signwell-api", focusEn: "$50/$300 tier jumps vs 25 free + $0.85/doc", focusZh: "阶梯跃升接口与按份递增接口对比" },
  { slug: "docusign-api-vs-docuseal-api", a: "docusign-api", b: "docuseal-api", focusEn: "Upfront $600–$5,760/yr vs $0.20 per doc", focusZh: "年付阶梯价与每份 0.20 美元对比" },
  { slug: "dropbox-sign-api-vs-signwell-api", a: "dropbox-sign-api", b: "signwell-api", focusEn: "50-req $75 tier vs metered $0.85/doc", focusZh: "50 份固定档与按份 0.85 美元对比" },
  { slug: "signwell-api-vs-esignatures", a: "signwell-api", b: "esignatures", focusEn: "25 free + $0.85/doc vs $0.49 prepaid credits", focusZh: "月赠 25 份与 0.49 美元预付对比" },
  { slug: "docuseal-api-vs-esignatures", a: "docuseal-api", b: "esignatures", focusEn: "Metered $0.20/doc vs $0.49–$0.20 prepaid tiers", focusZh: "每份 0.20 美元与阶梯预付对比" },
  { slug: "proposify-vs-qwilr", a: "proposify", b: "qwilr", focusEn: "Proposify Build $39/user vs Qwilr Starter $35/user", focusZh: "Proposify 39 美元与 Qwilr 35 美元对比" },
  { slug: "documenso-api-vs-docusign-api", a: "documenso-api", b: "docusign-api", focusEn: "Flat $250/mo whitelabel vs $300/mo 100 env cap", focusZh: "250 美元白标不限与 300 美元限 100 份对比" },
];

export const cliffScenarios: CliffScenario[] = [
  { slug: "docusign-api-40-to-41-env", toolSlug: "docusign-api", titleEn: "Docusign API: 40 → 41 envelopes/mo", titleZh: "Docusign API：月 40 份升至 41 份", beforeSenders: 2, beforeEnvYr: 480, beforeApiMo: 40, afterSenders: 2, afterEnvYr: 492, afterApiMo: 41, noteEn: "Crossing 40 API envelopes/mo forces a jump from Starter ($600/yr) to Intermediate ($3,600/yr).", noteZh: "月 API 信封从 40 份跨到 41 份，年费从 600 美元跳至 3,600 美元。" },
  { slug: "docusign-api-100-to-101-env", toolSlug: "docusign-api", titleEn: "Docusign API: 100 → 101 envelopes/mo", titleZh: "Docusign API：月 100 份升至 101 份", beforeSenders: 3, beforeEnvYr: 1200, beforeApiMo: 100, afterSenders: 3, afterEnvYr: 1212, afterApiMo: 101, noteEn: "Crossing 100 API envelopes/mo moves billing from Intermediate ($3,600/yr) to Advanced ($5,760/yr).", noteZh: "超过月 100 份接口额度，年费从 3,600 美元升至 5,760 美元。" },
  { slug: "dropbox-sign-api-50-to-51-req", toolSlug: "dropbox-sign-api", titleEn: "Dropbox Sign API: 50 → 51 requests/mo", titleZh: "Dropbox Sign API：月 50 份升至 51 份", beforeSenders: 2, beforeEnvYr: 600, beforeApiMo: 50, afterSenders: 2, afterEnvYr: 612, afterApiMo: 51, noteEn: "Crossing 50 requests/mo jumps from Essentials ($900/yr) to Standard ($3,000/yr).", noteZh: "突破月 50 份请求，年费从 900 美元跳到 3,000 美元。" },
  { slug: "docusign-5-senders-500-to-600-env", toolSlug: "docusign", titleEn: "Docusign Standard: 5 senders hit 600 env/yr", titleZh: "Docusign Standard：5 人团队超 500 份上限", beforeSenders: 5, beforeEnvYr: 500, beforeApiMo: 0, afterSenders: 5, afterEnvYr: 600, afterApiMo: 0, noteEn: "5 senders include 500 envelopes/yr; sending 600 triggers an extra-envelope quote or seat bump.", noteZh: "5 个坐席含 500 份年额度；发到 600 份将触发加购信封或增开坐席。" },
  { slug: "docusign-1-to-2-senders", toolSlug: "docusign", titleEn: "Docusign Standard: 1 → 5 senders", titleZh: "Docusign Standard：1 人扩至 5 人", beforeSenders: 1, beforeEnvYr: 100, beforeApiMo: 0, afterSenders: 5, afterEnvYr: 500, afterApiMo: 0, noteEn: "Linear seat expansion at $360/user/yr ($360 → $1,800/yr).", noteZh: "按每年每人 360 美元线性增长至 1,800 美元。" },
  { slug: "docusign-10-to-15-senders", toolSlug: "docusign", titleEn: "Docusign Standard: 10 → 15 senders", titleZh: "Docusign Standard：10 人扩至 15 人", beforeSenders: 10, beforeEnvYr: 1000, beforeApiMo: 0, afterSenders: 15, afterEnvYr: 1500, afterApiMo: 0, noteEn: "Adding 5 senders raises annual base commitment from $3,600 to $5,400.", noteZh: "新增 5 位发件人，基础年费从 3,600 美元升至 5,400 美元。" },
  { slug: "dropbox-sign-1-to-2-senders", toolSlug: "dropbox-sign", titleEn: "Dropbox Sign: 1 → 2 senders minimum floor", titleZh: "Dropbox Sign：1 人升 2 人触发团队最低价", beforeSenders: 1, beforeEnvYr: 200, beforeApiMo: 0, afterSenders: 2, afterEnvYr: 400, afterApiMo: 0, noteEn: "Solo Essentials ($180/yr) jumps to Standard 2-seat minimum ($600/yr) when adding a teammate.", noteZh: "从单人 180 美元切至双人团队起购价 600 美元，净增 420 美元。" },
  { slug: "dropbox-sign-5-to-10-senders", toolSlug: "dropbox-sign", titleEn: "Dropbox Sign Standard: 5 → 10 senders", titleZh: "Dropbox Sign Standard：5 人扩至 10 人", beforeSenders: 5, beforeEnvYr: 1000, beforeApiMo: 0, afterSenders: 10, afterEnvYr: 2000, afterApiMo: 0, noteEn: "Unlimited envelopes scale strictly by seat ($1,500 → $3,000/yr).", noteZh: "不限信封但按人数计费，年费从 1,500 美元升至 3,000 美元。" },
  { slug: "boldsign-6-to-10-users-cap", toolSlug: "boldsign", titleEn: "BoldSign: 6 → 10 users hits $99 flat cap", titleZh: "BoldSign：6 人扩至 10 人触发 99 美元封顶", beforeSenders: 6, beforeEnvYr: 1500, beforeApiMo: 0, afterSenders: 10, afterEnvYr: 2500, afterApiMo: 0, noteEn: "Business ($15/user) hits Premium flat $99/mo unlimited users at seat #7 ($1,080 → $1,188/yr).", noteZh: "超过 6 人后切至不限人数 99 美元一口价，10 人仅增 108 美元。" },
  { slug: "boldsign-10-to-25-users-flat", toolSlug: "boldsign", titleEn: "BoldSign Premium: 10 → 25 users ($0 increase)", titleZh: "BoldSign Premium：10 人扩至 25 人零加价", beforeSenders: 10, beforeEnvYr: 3000, beforeApiMo: 0, afterSenders: 25, afterEnvYr: 5000, afterApiMo: 0, noteEn: "Flat $1,188/yr ceiling absorbs 15 extra senders with zero marginal seat cost.", noteZh: "1,188 美元年费封顶，再加 15 人也不增加席位费。" },
  { slug: "signwell-3-to-6-senders", toolSlug: "signwell", titleEn: "SignWell Business: 3 → 6 senders", titleZh: "SignWell Business：3 人扩至 6 人", beforeSenders: 3, beforeEnvYr: 600, beforeApiMo: 0, afterSenders: 6, afterEnvYr: 1200, afterApiMo: 0, noteEn: "Base $30/mo includes 3 senders; adding 3 more adds $36/mo ($360 → $792/yr).", noteZh: "含 3 人后每多 1 人加收 12 美元/月，年费从 360 美元升至 792 美元。" },
  { slug: "signwell-10-to-20-senders", toolSlug: "signwell", titleEn: "SignWell Business: 10 → 20 senders", titleZh: "SignWell Business：10 人扩至 20 人", beforeSenders: 10, beforeEnvYr: 2400, beforeApiMo: 0, afterSenders: 20, afterEnvYr: 4800, afterApiMo: 0, noteEn: "Above 3 senders, each new sender costs $144/yr ($1,368 → $2,808/yr).", noteZh: "超出 3 人后按每人年 144 美元叠加。" },
  { slug: "signwell-api-25-to-250-docs", toolSlug: "signwell-api", titleEn: "SignWell API: 25 → 250 docs/mo", titleZh: "SignWell API：月 25 份免费增至 250 份", beforeSenders: 1, beforeEnvYr: 300, beforeApiMo: 25, afterSenders: 1, afterEnvYr: 3000, afterApiMo: 250, noteEn: "First 25 docs/mo are free; 225 billable docs at entry $0.85/doc adds ~$2,295/yr before volume discounts.", noteZh: "前 25 份免费，按入门价 0.85 美元估算新增约 2,295 美元（未计阶梯折扣）。" },
  { slug: "documenso-5-to-12-users", toolSlug: "documenso", titleEn: "Documenso Teams: 5 → 12 users", titleZh: "Documenso Teams：5 人扩至 12 人", beforeSenders: 5, beforeEnvYr: 1000, beforeApiMo: 0, afterSenders: 12, afterEnvYr: 2000, afterApiMo: 0, noteEn: "Teams covers 5 seats ($480/yr) + 7 extra at $8/mo ($672/yr) = $1,152/yr.", noteZh: "基础 5 人年费 480 美元，新增 7 人另加 672 美元。" },
  { slug: "docuseal-api-100-to-1000-mo", toolSlug: "docuseal-api", titleEn: "DocuSeal API: 100 → 1,000 docs/mo", titleZh: "DocuSeal API：月 100 份增至 1,000 份", beforeSenders: 1, beforeEnvYr: 1200, beforeApiMo: 100, afterSenders: 1, afterEnvYr: 12000, afterApiMo: 1000, noteEn: "Flat $0.20/doc scales linearly from $240/yr to $2,400/yr with zero seat fee.", noteZh: "每份固定 0.20 美元，年费从 240 美元升至 2,400 美元。" },
  { slug: "esignatures-500-to-3000-yr", toolSlug: "esignatures", titleEn: "eSignatures.com: 500 → 3,000 contracts/yr", titleZh: "eSignatures.com：年 500 份增至 3,000 份", beforeSenders: 20, beforeEnvYr: 500, beforeApiMo: 0, afterSenders: 20, afterEnvYr: 3000, afterApiMo: 0, noteEn: "Unlimited senders at zero seat cost; $0.49 entry rate estimates $245 → $1,470/yr before credit bonuses.", noteZh: "不限坐席，按 0.49 美元估算年费从 245 美元升至 1,470 美元（未计充值加赠）。" },
  { slug: "signnow-5-to-15-senders", toolSlug: "signnow", titleEn: "signNow Business: 5 → 15 senders", titleZh: "signNow Business：5 人扩至 15 人", beforeSenders: 5, beforeEnvYr: 1000, beforeApiMo: 0, afterSenders: 15, afterEnvYr: 3000, afterApiMo: 0, noteEn: "$8/user/mo annual scales from $480 to $1,440/yr.", noteZh: "每人月 8 美元，年费从 480 美元升至 1,440 美元。" },
  { slug: "zoho-sign-5-senders-1500-to-2000", toolSlug: "zoho-sign", titleEn: "Zoho Sign Standard: 5 senders exceed 1,500 env/yr", titleZh: "Zoho Sign Standard：5 人团队超年 1,500 份", beforeSenders: 5, beforeEnvYr: 1500, beforeApiMo: 0, afterSenders: 5, afterEnvYr: 2000, afterApiMo: 0, noteEn: "25 env/user/mo = 1,500 env/yr for 5 seats; crossing 1,500 requires upgrade or add-on.", noteZh: "5 人每年合计 1,500 份，超出后需升级套餐或加购额度。" },
  { slug: "blueink-3-senders-360-to-500", toolSlug: "blueink", titleEn: "Blueink Standard: 3 senders exceed 360 env/yr", titleZh: "Blueink Standard：3 人团队超年 360 份", beforeSenders: 3, beforeEnvYr: 360, beforeApiMo: 0, afterSenders: 3, afterEnvYr: 500, afterApiMo: 0, noteEn: "120 env/user/yr covers 360/yr across 3 seats; higher volume requires upgrade or Business Pro.", noteZh: "3 人合计年 360 份上限，超额需升级档位。" },
  { slug: "signeasy-4-to-12-senders", toolSlug: "signeasy", titleEn: "Signeasy Business: 4 → 12 senders", titleZh: "Signeasy Business：4 人扩至 12 人", beforeSenders: 4, beforeEnvYr: 800, beforeApiMo: 0, afterSenders: 12, afterEnvYr: 2400, afterApiMo: 0, noteEn: "$14/user/mo annual scales from $672 to $2,016/yr.", noteZh: "每人月 14 美元，年费从 672 美元升至 2,016 美元。" },
  { slug: "signaturely-3-to-8-senders", toolSlug: "signaturely", titleEn: "Signaturely Business: 3 → 8 senders", titleZh: "Signaturely Business：3 人扩至 8 人", beforeSenders: 3, beforeEnvYr: 600, beforeApiMo: 0, afterSenders: 8, afterEnvYr: 1600, afterApiMo: 0, noteEn: "$40/user/mo annual jumps from $1,440 to $3,840/yr.", noteZh: "每人月 40 美元，年费从 1,440 美元升至 3,840 美元。" },
  { slug: "proposify-4-to-10-senders", toolSlug: "proposify", titleEn: "Proposify Build: 4 → 10 senders", titleZh: "Proposify Build：4 人扩至 10 人", beforeSenders: 4, beforeEnvYr: 500, beforeApiMo: 0, afterSenders: 10, afterEnvYr: 1200, afterApiMo: 0, noteEn: "Annual $39/user/mo scales from $1,872 to $4,680/yr.", noteZh: "每人月 39 美元，年费从 1,872 美元升至 4,680 美元。" },
  { slug: "qwilr-5-to-12-senders", toolSlug: "qwilr", titleEn: "Qwilr Starter: 5 → 12 senders", titleZh: "Qwilr Starter：5 人扩至 12 人", beforeSenders: 5, beforeEnvYr: 600, beforeApiMo: 0, afterSenders: 12, afterEnvYr: 1500, afterApiMo: 0, noteEn: "Annual $35/user/mo scales from $2,100 to $5,040/yr.", noteZh: "每人月 35 美元，年费从 2,100 美元升至 5,040 美元。" },
  { slug: "smartwaiver-100-to-101-mo", toolSlug: "smartwaiver", titleEn: "Smartwaiver: 100 → 101 waivers/mo", titleZh: "Smartwaiver：月 100 份升至 101 份", beforeSenders: 2, beforeEnvYr: 1200, beforeApiMo: 0, afterSenders: 2, afterEnvYr: 1212, afterApiMo: 0, noteEn: "Crossing 100/mo jumps from Basic $22/mo ($264/yr) to Starter $60/mo ($720/yr).", noteZh: "突破月 100 份后年费从 264 美元跳至 720 美元。" },
];

export const guideMetas: GuideMeta[] = [
  {
    slug: "esignature-pricing-models-2026",
    titleEn: "2026 E-Signature Software Pricing Models Explained",
    titleZh: "2026 电子签名软件计费模式详解",
    summaryEn: "Verified per-seat, flat unlimited cap, pay-per-document, embedded API, and open-source signing rates.",
    summaryZh: "横向比较按坐席、不限人数封顶、按份预付、嵌入接口与开源自托管五类收费方式。",
    readMinutes: 10,
    updatedAt: "2026-12-20",
  },
  {
    slug: "envelope-caps-vs-pay-per-document",
    titleEn: "Envelope Caps vs Unlimited Sends vs Pay-Per-Contract",
    titleZh: "信封限额、不限份数与按份计费怎么选",
    summaryEn: "When Docusign's 100 env/user/yr cap hurts occasional-volume teams—and when prepaid credits win.",
    summaryZh: "算清每人每年 100 份限额的触发时机，以及低频多坐席团队何时适合按份付。",
    readMinutes: 9,
    updatedAt: "2026-12-20",
  },
  {
    slug: "esignature-api-pricing-comparison",
    titleEn: "Embedded E-Signature API Pricing: Tier Jumps vs Metered Docs",
    titleZh: "嵌入电子签名接口计费：固定阶梯与按份计费对比",
    summaryEn: "Exact math comparing Docusign API ($50/$300/$480), Dropbox Sign API ($75/$250), SignWell, DocuSeal, and Documenso.",
    summaryZh: "实算五大主流嵌入接口在月 25、50、100 与 500 份量级下的真实年费。",
    readMinutes: 9,
    updatedAt: "2026-12-20",
  },
  {
    slug: "esignature-rfp-security-migration-checklist",
    titleEn: "E-Signature RFP, Security & Migration Evaluation Checklist",
    titleZh: "电子签名选型招标、安全与迁移核对清单",
    summaryEn: "30-day pilot scorecard covering signed PDF export, audit trails, SSO gating, and renewal caps.",
    summaryZh: "覆盖历史合同导出、审计日志、单点登录限制与续费涨幅上限的 30 天试用清单。",
    readMinutes: 10,
    updatedAt: "2026-12-20",
  },
];

export const publicPaths: string[] = [
  "/",
  "/compare",
  "/budget",
  "/guides",
  "/pricing",
  "/export",
  "/submit",
  "/account",
  "/privacy",
  "/terms",
  "/refund",
  "/media-credits",
  ...items.map((i) => `/tools/${i.slug}`),
  ...comparisonPairs.map((p) => `/compare/${p.slug}`),
  ...cliffScenarios.map((s) => `/budget/${s.slug}`),
  ...guideMetas.map((g) => `/guides/${g.slug}`),
];
