import { useState, useEffect } from "react";
import { Link } from "@tanstack/react-router";
import type { SiteLocale } from "../lib/i18n-prefix-seo";
import {
  items,
  categories,
  findProducts,
  estimateEsignCost,
  toggleProduct,
  getMedia,
  relatedItems,
  formatUsd,
  formatRate,
  billingUnitKey,
  pricedItems,
  type Product,
} from "../lib/catalog";
import type { ComparisonPair, CliffScenario } from "../data/collections";
import { labels, categoryLabel } from "../lib/labels";
import { trackEvent } from "../lib/telemetry";

const storageKey = "sign-petrel-shortlist";

const FEATURED_PAIRS: ComparisonPair[] = [
  { slug: "docusign-vs-dropbox-sign", a: "docusign", b: "dropbox-sign", focusEn: "100 env/user/yr cap vs unlimited team sends", focusZh: "每人年 100 份上限与团队不限份对比" },
  { slug: "docusign-vs-boldsign", a: "docusign", b: "boldsign", focusEn: "$30/user capped vs $99/mo flat unlimited users", focusZh: "按坐席限额与 99 美元无限人数封顶对比" },
  { slug: "docusign-vs-signwell", a: "docusign", b: "signwell", focusEn: "$30/user/mo vs $30/mo including 3 senders", focusZh: "每人 30 美元与含 3 人团队价对比" },
  { slug: "docusign-api-vs-dropbox-sign-api", a: "docusign-api", b: "dropbox-sign-api", focusEn: "Starter $50 (40 env) vs Essentials $75 (50 req)", focusZh: "月 40 份 50 美元与月 50 份 75 美元对比" },
  { slug: "documenso-vs-docuseal", a: "documenso", b: "docuseal", focusEn: "Teams $40 (5 users) vs Pro $200/yr per user", focusZh: "Documenso 5 人包与 DocuSeal 按坐席对比" },
  { slug: "docusign-vs-esignatures", a: "docusign", b: "esignatures", focusEn: "Seat subscriptions vs $0.49 pay-per-contract", focusZh: "按席位订阅与按份 0.49 美元预付对比" },
];

function useShortlist() {
  const [selected, setSelected] = useState<string[]>([]);
  useEffect(() => {
    try {
      const raw: unknown = JSON.parse(localStorage.getItem(storageKey) ?? "[]");
      if (Array.isArray(raw)) {
        setSelected(
          raw.filter((v): v is string => typeof v === "string" && items.some((i) => i.slug === v)).slice(0, 3),
        );
      }
    } catch {}
  }, []);
  function change(next: string[]) {
    setSelected(next);
    try {
      localStorage.setItem(storageKey, JSON.stringify(next));
    } catch {}
  }
  return {
    selected,
    change,
    toggle: (slug: string) => {
      const adding = !selected.includes(slug);
      change(toggleProduct(selected, slug));
      if (adding) trackEvent("compare_added", slug);
    },
  };
}

function ToolLogo({ item, size = 32 }: { item: Product; size?: number }) {
  const media = getMedia(item.slug);
  if (media.logo) {
    return (
      <img
        className="sp-logo"
        src={media.logo}
        alt=""
        width={size}
        height={size}
        loading="lazy"
        decoding="async"
      />
    );
  }
  const initials = item.name.split(/\s+/).slice(0, 2).map((w) => w[0]?.toUpperCase() ?? "").join("");
  return (
    <span className="sp-monogram" style={{ width: size, height: size }} aria-hidden="true">
      {initials}
    </span>
  );
}

function productLink(item: Product) {
  return { to: "/$" as const, params: { _splat: `tools/${item.slug}` } };
}

function RateBadge({ item, locale }: { item: Product; locale: SiteLocale }) {
  const t = labels(locale);
  if (!item.verifiedPrice) return <span className="sp-muted">{t.unreviewed}</span>;
  const key = billingUnitKey(item.verifiedPrice) as keyof typeof t;
  return (
    <span className="sp-rate">
      <span className="sp-mono">
        {item.verifiedPrice.kind === "free-oss" ? "$0" : formatRate(item.verifiedPrice.amount)}
      </span>
      <small> {t[key]}</small>
    </span>
  );
}

interface DiscoveredItem {
  slug: string;
  name: string;
  website: string;
  topic: string;
  stars: number;
  sourceUpdatedAt: string;
}

export function Directory({ locale }: { locale: SiteLocale }) {
  const t = labels(locale);
  const [mode, setMode] = useState<"web" | "api">("web");
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("");
  const [onlyPriced, setOnlyPriced] = useState(false);
  const [onlyOss, setOnlyOss] = useState(false);
  const [senders, setSenders] = useState(8);
  const [envYr, setEnvYr] = useState(1200);
  const [apiMo, setApiMo] = useState(100);
  const [cycle, setCycle] = useState<"annual" | "monthly">("annual");
  const [discovered, setDiscovered] = useState<DiscoveredItem[]>([]);
  const { selected, change, toggle } = useShortlist();

  useEffect(() => {
    fetch("/api/discovery/items")
      .then((r) => (r.ok ? r.json() : null))
      .then((raw) => {
        const d = raw as { items?: DiscoveredItem[] } | null;
        if (d?.items) setDiscovered(d.items.slice(0, 9));
      })
      .catch(() => {});
  }, []);

  const results = findProducts(search, category, onlyPriced, onlyOss, mode);
  const docusign = items.find((i) => i.slug === (mode === "api" ? "docusign-api" : "docusign"));
  const boldOrSeal = items.find((i) => i.slug === (mode === "api" ? "docuseal-api" : "boldsign"));
  const dsEst = docusign ? estimateEsignCost(docusign, senders, envYr, apiMo, cycle) : null;
  const altEst = boldOrSeal ? estimateEsignCost(boldOrSeal, senders, envYr, apiMo, cycle) : null;
  const gap = (dsEst?.totalAnnualUsd ?? 0) - (altEst?.totalAnnualUsd ?? 0);

  return (
    <main className="sp-wrap">
      <section className="sp-hero">
        <div>
          <h1>{t.heroTitle}</h1>
          <p className="sp-lead">{t.heroLead}</p>
          <div className="sp-hero-cta">
            <a
              className="sp-btn-primary"
              href={`/api/export/sample?senders=${senders}&envelopes=${envYr}&apiMo=${apiMo}&cycle=${cycle}`}
              onClick={() => trackEvent("sample_download", "hero")}
            >
              {t.ctaSample}
            </a>
            <Link to="/$" params={{ _splat: "pricing" }} className="sp-btn-outline">
              {t.ctaPro}
            </Link>
          </div>
        </div>

        <aside className="sp-snapshot" aria-label={t.snapshotTitle}>
          <h2>{t.snapshotTitle}</h2>
          <p className="sp-muted" style={{ margin: 0 }}>{t.snapshotSub}</p>
          <div className="sp-snapshot-delta sp-mono">
            {gap >= 0
              ? (locale === "zh" || locale === "zh-tw" ? `省下 ${formatUsd(gap)}/年` : `Save ${formatUsd(gap)}/yr`)
              : formatUsd(Math.abs(gap))}
          </div>
          <div className="sp-snap-rows">
            <div className="sp-snap-row">
              <span>{docusign?.name ?? "Docusign"}</span>
              <strong className="sp-mono">{dsEst?.totalAnnualUsd != null ? `${formatUsd(dsEst.totalAnnualUsd)}/yr` : "—"}</strong>
            </div>
            <div className="sp-snap-row">
              <span>{boldOrSeal?.name ?? "BoldSign"}</span>
              <strong className="sp-mono">{altEst?.totalAnnualUsd != null ? `${formatUsd(altEst.totalAnnualUsd)}/yr` : "—"}</strong>
            </div>
            <div className="sp-snap-row">
              <span>{t.inputSenders}</span>
              <span className="sp-mono">{senders} · {envYr.toLocaleString()}/yr</span>
            </div>
          </div>
        </aside>
      </section>

      <section className="sp-ledger-bar" aria-label={t.modeWeb}>
        <div className="sp-mode-row">
          <div className="sp-seg" role="tablist" aria-label="Pricing mode">
            <button
              type="button"
              role="tab"
              aria-selected={mode === "web"}
              className={mode === "web" ? "is-on" : ""}
              onClick={() => { setMode("web"); trackEvent("budget_changed", "mode_web"); }}
            >
              {t.modeWeb}
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={mode === "api"}
              className={mode === "api" ? "is-on" : ""}
              onClick={() => { setMode("api"); trackEvent("budget_changed", "mode_api"); }}
            >
              {t.modeApi}
            </button>
          </div>
          <span className="sp-muted sp-mono">{results.length} / {items.length} tools · {pricedItems.length} verified</span>
        </div>

        <div className="sp-est-grid">
          <div className="sp-field">
            <label htmlFor="sp-senders">{t.inputSenders}</label>
            <input
              id="sp-senders"
              type="number"
              min={1}
              max={500}
              value={senders}
              onChange={(e) => setSenders(Math.max(1, Number(e.target.value) || 1))}
            />
          </div>
          <div className="sp-field">
            <label htmlFor="sp-env">{t.inputEnvelopes}</label>
            <input
              id="sp-env"
              type="number"
              min={10}
              max={500000}
              value={envYr}
              onChange={(e) => setEnvYr(Math.max(10, Number(e.target.value) || 10))}
            />
          </div>
          <div className="sp-field">
            <label htmlFor="sp-api">{t.inputApiMo}</label>
            <input
              id="sp-api"
              type="number"
              min={0}
              max={100000}
              value={apiMo}
              onChange={(e) => setApiMo(Math.max(0, Number(e.target.value) || 0))}
            />
          </div>
          <div className="sp-field">
            <label>{t.inputCycle}</label>
            <div className="sp-seg" style={{ width: "100%" }}>
              <button type="button" style={{ flex: 1 }} className={cycle === "annual" ? "is-on" : ""} onClick={() => setCycle("annual")}>{t.cycleAnnual}</button>
              <button type="button" style={{ flex: 1 }} className={cycle === "monthly" ? "is-on" : ""} onClick={() => setCycle("monthly")}>{t.cycleMonthly}</button>
            </div>
          </div>
        </div>
      </section>

      <section className="sp-sheet">
        <div className="sp-toolbar">
          <div className="sp-search-row">
            <input
              type="search"
              className="sp-search"
              placeholder={t.searchPlaceholder}
              value={search}
              onChange={(e) => { setSearch(e.target.value); if (e.target.value.length === 2) trackEvent("search_used", "dir"); }}
            />
            <button type="button" className={`sp-chip ${onlyPriced ? "is-on" : ""}`} onClick={() => setOnlyPriced((v) => !v)}>
              {t.onlyPriced} ({pricedItems.length})
            </button>
            <button type="button" className={`sp-chip ${onlyOss ? "is-on" : ""}`} onClick={() => setOnlyOss((v) => !v)}>
              {t.onlyOss}
            </button>
          </div>
          <div className="sp-cats">
            <button type="button" className={`sp-chip ${category === "" ? "is-on" : ""}`} onClick={() => setCategory("")}>
              {t.allCategories}
            </button>
            {categories.map((cat) => (
              <button
                key={cat}
                type="button"
                className={`sp-chip ${category === cat ? "is-on" : ""}`}
                onClick={() => setCategory(cat)}
              >
                {categoryLabel(cat, locale)}
              </button>
            ))}
          </div>
        </div>

        <div className="sp-thead">
          <span>{t.colTool}</span>
          <span className="sp-col-plan">{t.colPlan}</span>
          <span className="sp-right sp-hide-sm">{t.colBase}</span>
          <span className="sp-right sp-hide-sm">{t.colOverage}</span>
          <span className="sp-right">{t.colTotal}</span>
          <span className="sp-center">{t.colCompare}</span>
        </div>

        {results.map((item) => {
          const est = estimateEsignCost(item, senders, envYr, apiMo, cycle);
          return (
            <article className="sp-row" key={item.slug}>
              <div className="sp-ident">
                <ToolLogo item={item} size={32} />
                <div className="sp-name">
                  <Link {...productLink(item)} onClick={() => trackEvent("tool_opened", item.slug)}>
                    {item.name}
                  </Link>
                  <span>
                    {categoryLabel(item.category, locale)}
                    {item.openSource && item.category !== "Open source" ? ` · ${t.freeOss}` : ""}
                  </span>
                </div>
              </div>
              <div className="sp-col-plan">
                <RateBadge item={item} locale={locale} />
                {est.capTriggered && <span className="sp-cap-note">{t.capHit}</span>}
              </div>
              <div className="sp-right sp-mono sp-hide-sm">
                {est.baseAnnualUsd !== null ? formatUsd(est.baseAnnualUsd) : "—"}
              </div>
              <div className="sp-right sp-mono sp-hide-sm">
                {est.overageAnnualUsd > 0 ? (
                  <span className="sp-overage">+{formatUsd(est.overageAnnualUsd)}</span>
                ) : (
                  <span className="sp-muted">$0</span>
                )}
              </div>
              <div className="sp-right sp-mono">
                {est.totalAnnualUsd !== null ? <strong>{formatUsd(est.totalAnnualUsd)}</strong> : <span className="sp-muted">—</span>}
              </div>
              <input
                type="checkbox"
                checked={selected.includes(item.slug)}
                disabled={selected.length === 3 && !selected.includes(item.slug)}
                onChange={() => toggle(item.slug)}
                aria-label={`${t.compare} ${item.name}`}
              />
            </article>
          );
        })}
      </section>

      <section className="sp-section">
        <h2>{t.compareFeatured}</h2>
        <div className="sp-grid-3">
          {FEATURED_PAIRS.map((pair) => (
            <Link key={pair.slug} to="/$" params={{ _splat: `compare/${pair.slug}` }} className="sp-card">
              <h3>{pair.slug.replace(/-/g, " ").replace(/\bvs\b/i, "vs").replace(/\b\w/g, (c) => c.toUpperCase())}</h3>
              <p>{locale === "zh" || locale === "zh-tw" ? pair.focusZh : pair.focusEn}</p>
            </Link>
          ))}
        </div>
      </section>

      {discovered.length > 0 && (
        <section className="sp-section">
          <h2>{t.ossSectionTitle}</h2>
          <p className="sp-muted" style={{ margin: 0 }}>{t.ossSectionSub}</p>
          <div className="sp-grid-3">
            {discovered.map((repo) => (
              <a key={repo.slug} href={repo.website} target="_blank" rel="noopener noreferrer" className="sp-card">
                <h3>{repo.name}</h3>
                <p>{repo.topic}</p>
                <p className="sp-mono" style={{ marginTop: 8, fontSize: 12 }}>★ {repo.stars.toLocaleString()} · {repo.sourceUpdatedAt}</p>
              </a>
            ))}
          </div>
        </section>
      )}

      {selected.length > 0 && (
        <div className="sp-compare-bar" role="status">
          <span className="sp-mono">{selected.length}/3 {t.shortlist}</span>
          <button type="button" onClick={() => change([])}>{t.clear}</button>
          <Link to="/$" params={{ _splat: "compare" }} onClick={() => trackEvent("compare_opened", selected.join(","))}>
            {t.compare} →
          </Link>
        </div>
      )}
    </main>
  );
}

export function Detail({ item, locale }: { item: Product; locale: SiteLocale }) {
  const t = labels(locale);
  const { selected, toggle } = useShortlist();
  const [senders, setSenders] = useState(8);
  const [envYr, setEnvYr] = useState(1200);
  const [apiMo, setApiMo] = useState(100);
  const [cycle, setCycle] = useState<"annual" | "monthly">("annual");
  const media = getMedia(item.slug);
  const est = estimateEsignCost(item, senders, envYr, apiMo, cycle);
  const related = relatedItems(item, 6);
  const subtitle =
    item.officialTitle.trim().toLowerCase() === item.name.trim().toLowerCase()
      ? categoryLabel(item.category, locale)
      : item.officialTitle;

  return (
    <main className="sp-wrap sp-detail">
      <Link to="/" className="sp-back">← {t.back}</Link>
      <section className="sp-detail-head">
        <div className="sp-ident-lg">
          <ToolLogo item={item} size={48} />
          <div>
            <h1>{item.name}</h1>
            <p className="sp-lead">{subtitle}</p>
          </div>
        </div>
        <div className="sp-hero-cta" style={{ marginTop: 0 }}>
          <a className="sp-btn-primary" href={item.websiteUrl} target="_blank" rel="noopener noreferrer">
            {t.visit} ↗
          </a>
          <button
            type="button"
            className="sp-btn-outline"
            disabled={selected.length === 3 && !selected.includes(item.slug)}
            onClick={() => toggle(item.slug)}
          >
            {selected.includes(item.slug) ? t.remove : t.shortlist}
          </button>
        </div>
      </section>

      <section className="sp-ledger-bar">
        <div className="sp-est-grid">
          <div className="sp-field">
            <label htmlFor="sp-d-senders">{t.inputSenders}</label>
            <input id="sp-d-senders" type="number" min={1} max={500} value={senders} onChange={(e) => setSenders(Math.max(1, Number(e.target.value) || 1))} />
          </div>
          <div className="sp-field">
            <label htmlFor="sp-d-env">{t.inputEnvelopes}</label>
            <input id="sp-d-env" type="number" min={10} max={500000} value={envYr} onChange={(e) => setEnvYr(Math.max(10, Number(e.target.value) || 10))} />
          </div>
          <div className="sp-field">
            <label htmlFor="sp-d-api">{t.inputApiMo}</label>
            <input id="sp-d-api" type="number" min={0} max={100000} value={apiMo} onChange={(e) => setApiMo(Math.max(0, Number(e.target.value) || 0))} />
          </div>
          <div>
            <span className="sp-muted sp-block">{t.colTotal}</span>
            <strong className="sp-mono" style={{ fontSize: 28, color: "#b91c1c" }}>
              {est.totalAnnualUsd !== null ? `${formatUsd(est.totalAnnualUsd)} / yr` : t.unreviewed}
            </strong>
            {est.capDetail && <span className="sp-cap-note">{est.capDetail}</span>}
          </div>
        </div>
      </section>

      <div className="sp-detail-grid">
        <img className="sp-preview" src={media.preview} alt={`${item.name} screenshot`} width={640} height={380} loading="eager" />
        <div>
          <h2 style={{ marginTop: 0 }}>{t.detailTitle}</h2>
          <dl className="sp-dl">
            <div className="sp-dl-row"><dt>{t.detailCategory}</dt><dd>{categoryLabel(item.category, locale)}</dd></div>
            <div className="sp-dl-row"><dt>{t.detailChecked}</dt><dd className="sp-mono">{item.checkedAt}</dd></div>
            <div className="sp-dl-row"><dt>{t.detailPlan}</dt><dd>{item.verifiedPrice ? item.verifiedPrice.plan : t.unreviewed}</dd></div>
            <div className="sp-dl-row">
              <dt>{t.inputCycle}</dt>
              <dd>
                <div className="sp-seg">
                  <button type="button" className={cycle === "annual" ? "is-on" : ""} onClick={() => setCycle("annual")}>{t.cycleAnnual}</button>
                  <button type="button" className={cycle === "monthly" ? "is-on" : ""} onClick={() => setCycle("monthly")}>{t.cycleMonthly}</button>
                </div>
              </dd>
            </div>
            <div className="sp-dl-row"><dt>{t.detailPriceSource}</dt><dd><a href={item.pricingUrl} target="_blank" rel="noopener noreferrer">{item.pricingUrl}</a></dd></div>
            <div className="sp-dl-row"><dt>{t.detailSource}</dt><dd><a href={item.websiteUrl} target="_blank" rel="noopener noreferrer">{item.websiteUrl}</a></dd></div>
          </dl>
          <p className="sp-disclaimer">{item.verifiedPrice?.note ? `${item.verifiedPrice.note} ` : ""}{t.detailDisclaimer}</p>
          <Link to="/$" params={{ _splat: "submit" }} className="sp-back" onClick={() => trackEvent("claim_clicked", item.slug)}>{t.claimLink} →</Link>
        </div>
      </div>

      {related.length > 0 && (
        <section className="sp-section">
          <h2>{t.relatedTools}</h2>
          <div className="sp-grid-3">
            {related.map((r) => (
              <Link key={r.slug} {...productLink(r)} className="sp-card">
                <h3>{r.name}</h3>
                <p><RateBadge item={r} locale={locale} /></p>
              </Link>
            ))}
          </div>
        </section>
      )}
    </main>
  );
}

export function Compare({ locale, pairs, pairSlug }: { locale: SiteLocale; pairs: ComparisonPair[]; pairSlug: string }) {
  const t = labels(locale);
  const { selected, toggle } = useShortlist();
  const [senders, setSenders] = useState(8);
  const [envYr, setEnvYr] = useState(1200);
  const [apiMo, setApiMo] = useState(100);
  const [cycle, setCycle] = useState<"annual" | "monthly">("annual");
  const pair = pairs.find((p) => p.slug === pairSlug);
  const slugs = pair ? [pair.a, pair.b] : selected;
  const shown = slugs.map((s) => items.find((i) => i.slug === s)).filter((x): x is Product => Boolean(x));

  return (
    <main className="sp-wrap">
      <Link to="/" className="sp-back">← {t.back}</Link>
      <h1>{pair ? `${shown.map((x) => x.name).join(" vs ")}` : t.comparePageTitle}</h1>
      <p className="sp-lead">{pair ? (locale === "zh" || locale === "zh-tw" ? pair.focusZh : pair.focusEn) : t.comparePageSub}</p>

      <section className="sp-ledger-bar sp-mt">
        <div className="sp-est-grid">
          <div className="sp-field"><label>{t.inputSenders}</label><input type="number" min={1} max={500} value={senders} onChange={(e) => setSenders(Math.max(1, Number(e.target.value) || 1))} /></div>
          <div className="sp-field"><label>{t.inputEnvelopes}</label><input type="number" min={10} max={500000} value={envYr} onChange={(e) => setEnvYr(Math.max(10, Number(e.target.value) || 10))} /></div>
          <div className="sp-field"><label>{t.inputApiMo}</label><input type="number" min={0} max={100000} value={apiMo} onChange={(e) => setApiMo(Math.max(0, Number(e.target.value) || 0))} /></div>
          <div className="sp-field">
            <label>{t.inputCycle}</label>
            <div className="sp-seg" style={{ width: "100%" }}>
              <button type="button" style={{ flex: 1 }} className={cycle === "annual" ? "is-on" : ""} onClick={() => setCycle("annual")}>{t.cycleAnnual}</button>
              <button type="button" style={{ flex: 1 }} className={cycle === "monthly" ? "is-on" : ""} onClick={() => setCycle("monthly")}>{t.cycleMonthly}</button>
            </div>
          </div>
        </div>
      </section>

      {shown.length > 0 ? (
        <section className="sp-sheet">
          {shown.map((item) => {
            const est = estimateEsignCost(item, senders, envYr, apiMo, cycle);
            return (
              <article className="sp-row" key={item.slug}>
                <div className="sp-ident">
                  <ToolLogo item={item} size={32} />
                  <div className="sp-name">
                    <Link {...productLink(item)}>{item.name}</Link>
                    <span>{categoryLabel(item.category, locale)}</span>
                  </div>
                </div>
                <div className="sp-col-plan"><RateBadge item={item} locale={locale} /></div>
                <div className="sp-right sp-mono sp-hide-sm">{est.baseAnnualUsd != null ? formatUsd(est.baseAnnualUsd) : "—"}</div>
                <div className="sp-right sp-mono sp-hide-sm">{est.overageAnnualUsd > 0 ? `+${formatUsd(est.overageAnnualUsd)}` : "$0"}</div>
                <div className="sp-right sp-mono"><strong>{est.totalAnnualUsd != null ? formatUsd(est.totalAnnualUsd) : "—"}</strong></div>
                {pair ? (
                  <a href={item.websiteUrl} target="_blank" rel="noopener noreferrer" className="sp-btn-outline" style={{ minHeight: 34, padding: "0 10px" }}>↗</a>
                ) : (
                  <button type="button" className="sp-inline-btn" onClick={() => toggle(item.slug)}>×</button>
                )}
              </article>
            );
          })}
        </section>
      ) : (
        <p className="sp-muted sp-mt">{t.compareEmpty}</p>
      )}
      <p className="sp-disclaimer">{t.detailDisclaimer}</p>

      <section className="sp-section">
        <h2>{t.compareFeatured}</h2>
        <div className="sp-grid-3">
          {pairs.map((p) => (
            <Link key={p.slug} to="/$" params={{ _splat: `compare/${p.slug}` }} className="sp-card">
              <h3>{p.slug.replace(/-/g, " ").replace(/\b\w/g, (c) => c.toUpperCase())}</h3>
              <p>{locale === "zh" || locale === "zh-tw" ? p.focusZh : p.focusEn}</p>
            </Link>
          ))}
        </div>
      </section>
    </main>
  );
}

export function CliffIndex({ locale, scenarios, focusSlug }: { locale: SiteLocale; scenarios: CliffScenario[]; focusSlug: string }) {
  const t = labels(locale);
  const zh = locale === "zh" || locale === "zh-tw";
  const ordered = focusSlug ? [scenarios.find((s) => s.slug === focusSlug)!, ...scenarios.filter((s) => s.slug !== focusSlug)].filter(Boolean) : scenarios;
  return (
    <main className="sp-wrap">
      <Link to="/" className="sp-back">← {t.back}</Link>
      <h1>{t.cliffPageTitle}</h1>
      <p className="sp-lead">{t.cliffPageSub}</p>
      <div className="sp-grid-3">
        {ordered.map((sc) => {
          const item = items.find((i) => i.slug === sc.toolSlug);
          const before = item ? estimateEsignCost(item, sc.beforeSenders, sc.beforeEnvYr, sc.beforeApiMo, "annual") : null;
          const after = item ? estimateEsignCost(item, sc.afterSenders, sc.afterEnvYr, sc.afterApiMo, "annual") : null;
          return (
            <Link key={sc.slug} to="/$" params={{ _splat: `budget/${sc.slug}` }} className="sp-card">
              <h3>{zh ? sc.titleZh : sc.titleEn}</h3>
              <p className="sp-mono" style={{ color: "#102136", fontWeight: 700, margin: "6px 0" }}>
                {before?.totalAnnualUsd != null ? formatUsd(before.totalAnnualUsd) : "—"} → {after?.totalAnnualUsd != null ? formatUsd(after.totalAnnualUsd) : "—"}
              </p>
              <p>{zh ? sc.noteZh : sc.noteEn}</p>
            </Link>
          );
        })}
      </div>
      <p className="sp-disclaimer">{t.detailDisclaimer}</p>
    </main>
  );
}

export function Missing() {
  return (
    <main className="sp-wrap">
      <h1>Page not found</h1>
      <p className="sp-lead">That e-signature listing or guide URL does not exist in SignPetrel.</p>
      <div className="sp-hero-cta">
        <Link to="/" className="sp-btn-primary">Return to directory</Link>
      </div>
    </main>
  );
}
