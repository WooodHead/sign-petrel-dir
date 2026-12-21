import { useEffect, useState } from "react";
import { Link } from "@tanstack/react-router";
import type { SiteLocale } from "../lib/i18n-prefix-seo";
import type { GuideMeta } from "../data/collections";
import { labels } from "../lib/labels";
import { createWindseedAccountHook } from "../lib/shared-kit/directory-account-client";
import { trackEvent } from "../lib/telemetry";

const useSignAccount = createWindseedAccountHook("sign-petrel-dir", "https://windseed.app");

export interface GuideDoc {
  slug: string;
  title: string;
  summary: string;
  updatedAt: string;
  readMinutes: number;
  intro: string[];
  sections: Array<{ heading: string; paragraphs: string[]; bullets?: string[] }>;
  tables: Array<{ title: string; headers: string[]; rows: string[][] }>;
  caseStudy: { title: string; summary: string; rows: string[][] };
  faqs: Array<{ q: string; a: string }>;
  sources: Array<{ label: string; url: string }>;
}

export function GuidesIndex({ locale, metas }: { locale: SiteLocale; metas: GuideMeta[] }) {
  const t = labels(locale);
  const zh = locale === "zh" || locale === "zh-tw";
  return (
    <main className="sp-wrap">
      <Link to="/" className="sp-back">← {t.back}</Link>
      <h1>{t.guidesPageTitle}</h1>
      <p className="sp-lead">{t.guidesPageSub}</p>
      <div className="sp-grid-3">
        {metas.map((g) => (
          <Link key={g.slug} to="/$" params={{ _splat: `guides/${g.slug}` }} className="sp-card">
            <h3>{zh ? g.titleZh : g.titleEn}</h3>
            <p>{zh ? g.summaryZh : g.summaryEn}</p>
            <p className="sp-mono" style={{ marginTop: 10, fontSize: 12 }}>{g.updatedAt} · {g.readMinutes} {t.guidesReadMin}</p>
          </Link>
        ))}
      </div>
    </main>
  );
}

export function GuideView({ locale, guide }: { locale: SiteLocale; guide: GuideDoc }) {
  const t = labels(locale);
  return (
    <main className="sp-wrap" style={{ maxWidth: 920 }}>
      <Link to="/$" params={{ _splat: "guides" }} className="sp-back">← {t.guidesBack}</Link>
      <p className="sp-muted sp-mono" style={{ margin: "0 0 8px" }}>{guide.updatedAt} · {guide.readMinutes} {t.guidesReadMin}</p>
      <h1>{guide.title}</h1>
      <p className="sp-lead">{guide.summary}</p>
      {guide.intro.map((p, i) => <p key={i}>{p}</p>)}

      {guide.sections.map((s, si) => (
        <section key={si} className="sp-section">
          <h2>{s.heading}</h2>
          {s.paragraphs.map((p, pi) => <p key={pi}>{p}</p>)}
          {s.bullets && s.bullets.length > 0 && (
            <ul className="sp-list">{s.bullets.map((b, bi) => <li key={bi}>{b}</li>)}</ul>
          )}
        </section>
      ))}

      {guide.tables.length > 0 && (
        <section className="sp-section">
          <h2>{t.keyTables}</h2>
          {guide.tables.map((tbl, ti) => (
            <div key={ti} className="sp-table-wrap">
              <h3>{tbl.title}</h3>
              <table>
                <thead><tr>{tbl.headers.map((h, hi) => <th key={hi}>{h}</th>)}</tr></thead>
                <tbody>{tbl.rows.map((row, ri) => <tr key={ri}>{row.map((cell, ci) => <td key={ci}>{cell}</td>)}</tr>)}</tbody>
              </table>
            </div>
          ))}
        </section>
      )}

      <section className="sp-section sp-case">
        <h2 style={{ marginTop: 0 }}>{guide.caseStudy.title}</h2>
        <p>{guide.caseStudy.summary}</p>
        <div className="sp-table-wrap">
          <table>
            <tbody>{guide.caseStudy.rows.map((r, ri) => <tr key={ri}>{r.map((c, ci) => <td key={ci}>{c}</td>)}</tr>)}</tbody>
          </table>
        </div>
      </section>

      <section className="sp-section">
        <h2>{t.faqTitle}</h2>
        {guide.faqs.map((f, fi) => (
          <div key={fi} style={{ padding: "14px 0", borderBottom: "1px solid #d7dde6" }}>
            <h3 style={{ margin: "0 0 6px", fontSize: 16 }}>{f.q}</h3>
            <p style={{ margin: 0, color: "#4c596b" }}>{f.a}</p>
          </div>
        ))}
      </section>

      <section className="sp-section">
        <h2>{t.sourcesTitle}</h2>
        <ul className="sp-list">
          {guide.sources.map((src, si) => (
            <li key={si}><a href={src.url} target="_blank" rel="noopener noreferrer">{src.label}</a></li>
          ))}
        </ul>
      </section>
    </main>
  );
}

export function PricingPage({ locale }: { locale: SiteLocale }) {
  const t = labels(locale);
  const { account, startCheckout, startGoogleSignIn } = useSignAccount();
  const [msg, setMsg] = useState("");
  const [busyPlan, setBusyPlan] = useState<"pro" | "featured" | null>(null);
  const zh = locale === "zh" || locale === "zh-tw";

  // 与线上目录价格精确一致：Pro $12 享 75 折 -> $9；Featured $29 享 7 折 -> $20.30
  const proRegular = 12;
  const proSale = "9";
  const featuredRegular = 29;
  const featuredSale = "20.30";
  const allAccessUrl = "https://windseed.app/pricing?from=sign-petrel-dir";

  useEffect(() => { trackEvent("pricing_view", "pricing"); }, []);

  // 免前置登录直接发起收银台结账
  async function handleBuy(plan: "pro" | "featured") {
    setMsg("");
    setBusyPlan(plan);
    trackEvent("checkout_started", plan);
    const res = await startCheckout(plan);
    if (!res.ok) {
      setMsg(res.error ?? "Checkout unavailable.");
      setBusyPlan(null);
    }
  }

  return (
    <main className="sp-wrap">
      <Link to="/" className="sp-back">← {t.back}</Link>
      <h1>{t.pricingTitle}</h1>
      <p className="sp-lead">{t.pricingSub}</p>

      {/* 未登录用户保留次级 Google 登录入口，便于已购用户恢复权限 */}
      {!account.loggedIn && (
        <section className="sp-signin-strip">
          <span>
            {zh
              ? "已购买 Pro 工作簿？用 Google 登录即可恢复下载权限；新买家可直接免登录结账。"
              : "Already own Pro? Sign in with Google to restore access. New buyers can check out directly below."}
          </span>
          <button type="button" className="sp-btn-outline" style={{ whiteSpace: "nowrap" }} onClick={() => startGoogleSignIn()}>
            {t.googleSignIn}
          </button>
        </section>
      )}

      <div className="sp-pricing-grid">
        <section className="sp-tier">
          <div className="sp-tier-head">
            <span className="sp-tier-tag">{t.tierFreeTag}</span>
          </div>
          <div className="sp-price-row">
            <div className="sp-tier-price sp-mono">$0</div>
          </div>
          <p className="sp-tier-sub">{t.tierFreeSub}</p>
          <ul>
            <li>{t.tierFreeF1}</li>
            <li>{t.tierFreeF2}</li>
            <li>{t.tierFreeF3}</li>
          </ul>
          <div className="sp-tier-foot">
            <a className="sp-btn-outline" href="/api/export/sample" onClick={() => trackEvent("sample_download", "pricing")}>
              {t.tierFreeBtn}
            </a>
          </div>
        </section>

        {/* Pro 完整工作簿：原价 $12 划线，自动套用 WELCOME25 实付 $9 */}
        <section className="sp-tier sp-tier-pro">
          <div className="sp-tier-head">
            <span className="sp-tier-tag">{zh ? "Pro 完整工作簿" : "Pro Workbook"}</span>
            <span className="sp-promo-pill sp-mono">WELCOME25 · 25% OFF</span>
          </div>
          <div className="sp-price-row">
            <div className="sp-tier-price sp-mono">${proSale}</div>
            <span className="sp-tier-strike sp-mono">${proRegular}</span>
          </div>
          <p className="sp-tier-sub">
            {zh
              ? "一次买断 · 自动套用 WELCOME25 · 免登录直达收银台"
              : "One-time · WELCOME25 auto-applied · No sign-in needed before checkout"}
          </p>
          <ul>
            <li>{t.tierProF1}</li>
            <li>{t.tierProF2}</li>
            <li>{t.tierProF3}</li>
            <li>{t.tierProF4}</li>
          </ul>
          <div className="sp-tier-foot">
            {account.active ? (
              <a className="sp-btn-primary" href="/api/export/workbook" onClick={() => trackEvent("export_download", "pricing")}>
                {t.tierProDownloadBtn}
              </a>
            ) : (
              <button type="button" className="sp-btn-primary" disabled={busyPlan === "pro"} onClick={() => handleBuy("pro")}>
                {busyPlan === "pro"
                  ? (zh ? "正在前往结账..." : "Opening checkout...")
                  : (zh ? `买断 Pro 工作簿 ($${proSale})` : `Unlock Pro — $${proSale}`)}
              </button>
            )}
            <p className="sp-tier-guarantee">
              {zh
                ? "14 天全额退款保障 · 免登录即付"
                : "14-day refund guarantee · No sign-in needed before checkout"}
            </p>
          </div>
        </section>

        {/* 厂商优先收录：原价 $29 划线，自动套用 FOUNDER30 实付 $20.30 */}
        <section className="sp-tier">
          <div className="sp-tier-head">
            <span className="sp-tier-tag">{zh ? "厂商优先精选" : "Featured Listing"}</span>
            <span className="sp-promo-pill sp-mono">FOUNDER30 · 30% OFF</span>
          </div>
          <div className="sp-price-row">
            <div className="sp-tier-price sp-mono">${featuredSale}</div>
            <span className="sp-tier-strike sp-mono">${featuredRegular}</span>
          </div>
          <p className="sp-tier-sub">
            {zh
              ? "一次买断 · 自动套用 FOUNDER30 · 免登录直接付款"
              : "One-time · FOUNDER30 auto-applied · No sign-in needed before checkout"}
          </p>
          <ul>
            <li>{t.tierVendorF1}</li>
            <li>{t.tierVendorF2}</li>
            <li>{t.tierVendorF3}</li>
          </ul>
          <div className="sp-tier-foot">
            {account.featuredActive ? (
              <Link to="/$" params={{ _splat: "submit" }} className="sp-btn-outline">
                {zh ? "已购优先精选 · 提交产品" : "Featured Active · Submit Tool"}
              </Link>
            ) : (
              <button type="button" className="sp-btn-outline" disabled={busyPlan === "featured"} onClick={() => handleBuy("featured")}>
                {busyPlan === "featured"
                  ? (zh ? "正在前往结账..." : "Opening checkout...")
                  : (zh ? `开通优先精选 ($${featuredSale})` : `Get Featured — $${featuredSale}`)}
              </button>
            )}
            <p className="sp-tier-guarantee">
              {zh
                ? "14 天退款保障 · 48 小时人工加急审核"
                : "14-day refund guarantee · 48-hour priority B2B review"}
            </p>
          </div>
        </section>
      </div>

      {msg && <p className="sp-overage sp-mt">{msg}</p>}

      {/* 无边框纯底色 WindSeed 全站会员横幅 */}
      <section className="sp-allaccess">
        <div className="sp-allaccess-copy">
          <div className="sp-tier-head" style={{ justifyContent: "flex-start" }}>
            <span className="sp-tier-tag">{zh ? "WindSeed 全站通用会员" : "WindSeed All-Access Membership"}</span>
            <span className="sp-promo-pill sp-mono">{zh ? "省 57% · WELCOME25" : "Save 57% · WELCOME25"}</span>
          </div>
          <h2>
            {zh
              ? "WindSeed All-Access Membership — $6.19/mo（年付结账套用 WELCOME25）"
              : "WindSeed All-Access Membership — $6.19/mo billed yearly with WELCOME25"}
          </h2>
          <p>
            {zh
              ? "原价 $99/yr · 省 57% · 一次解锁 128 款总价值 $2,548 的 Pro 产品，包含 SignPetrel Pro 及全线比价目录与商务工具。"
              : "$99/yr regular · Save 57% · unlocks 128 Pro products worth $2,548, including SignPetrel Pro and every WindSeed procurement directory."}
          </p>
        </div>
        <a href={allAccessUrl} target="_blank" rel="noopener noreferrer" className="sp-btn-primary" style={{ whiteSpace: "nowrap" }}>
          {zh ? "查看全站会员 ($6.19/mo)" : "Get All-Access — $6.19/mo"}
        </a>
      </section>

      <p className="sp-disclaimer">{t.detailDisclaimer}</p>
    </main>
  );
}

export function SubmitPage({ locale }: { locale: SiteLocale }) {
  const t = labels(locale);
  const { account, startGoogleSignIn, startCheckout } = useSignAccount();
  const [name, setName] = useState("");
  const [website, setWebsite] = useState("");
  const [topic, setTopic] = useState("Team e-signature");
  const [summary, setSummary] = useState("");
  const [tier, setTier] = useState<"standard" | "featured">("featured");
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState("");
  const [err, setErr] = useState("");

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setErr(""); setMsg("");
    if (!account.loggedIn) { startGoogleSignIn(); return; }
    setBusy(true);
    try {
      const res = await fetch("/api/submissions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ name, website, topic, summary, offer: "", tier }),
      });
      const data = (await res.json().catch(() => ({}))) as { ok?: boolean; id?: string; error?: string };
      if (!res.ok || !data.ok) { setErr(data.error ?? "Submission failed."); setBusy(false); return; }
      trackEvent("vendor_submitted", tier);
      if (tier === "featured" && data.id) {
        const cres = await startCheckout("featured", data.id);
        if (!cres.ok) setErr(cres.error ?? "Checkout unavailable.");
      } else {
        setMsg("Submitted for editorial review.");
      }
    } catch {
      setErr("Network error.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="sp-wrap">
      <Link to="/" className="sp-back">← {t.back}</Link>
      <h1>{t.submitTitle}</h1>
      <p className="sp-lead">{t.submitSub}</p>
      {!account.loggedIn && (
        <div className="sp-mt"><button type="button" className="sp-btn-primary" onClick={() => startGoogleSignIn()}>{t.googleSignIn}</button></div>
      )}
      <form className="sp-form" onSubmit={onSubmit}>
        <div className="sp-field"><label htmlFor="sp-s-name">{t.submitName}</label><input id="sp-s-name" required minLength={2} value={name} onChange={(e) => setName(e.target.value)} /></div>
        <div className="sp-field"><label htmlFor="sp-s-url">{t.submitWebsite}</label><input id="sp-s-url" type="url" required placeholder="https://" value={website} onChange={(e) => setWebsite(e.target.value)} /></div>
        <div className="sp-field"><label htmlFor="sp-s-topic">{t.submitTopic}</label><input id="sp-s-topic" required value={topic} onChange={(e) => setTopic(e.target.value)} /></div>
        <div className="sp-field"><label htmlFor="sp-s-sum">{t.submitSummary}</label><textarea id="sp-s-sum" required minLength={10} value={summary} onChange={(e) => setSummary(e.target.value)} /></div>
        <div className="sp-seg">
          <button type="button" style={{ flex: 1 }} className={tier === "standard" ? "is-on" : ""} onClick={() => setTier("standard")}>{t.submitTierFree}</button>
          <button type="button" style={{ flex: 1 }} className={tier === "featured" ? "is-on" : ""} onClick={() => setTier("featured")}>{t.submitTierPaid}</button>
        </div>
        {err && <p className="sp-overage">{err}</p>}
        {msg && <p style={{ color: "#166534", fontWeight: 600 }}>{msg}</p>}
        <button type="submit" className="sp-btn-primary" disabled={busy}>{t.submitBtn}</button>
      </form>
    </main>
  );
}

export function AccountPage({ locale }: { locale: SiteLocale }) {
  const t = labels(locale);
  const { account, startGoogleSignIn, signOut } = useSignAccount();
  const [presets, setPresets] = useState<Array<{ id: string; label: string; senders: number; envelopes_per_year: number }>>([]);
  const [subs, setSubs] = useState<Array<{ id: string; name: string; tier: string; status: string }>>([]);
  const [labelText, setLabelText] = useState("Q1 renewal baseline");
  const [note, setNote] = useState("");

  useEffect(() => {
    if (!account.loggedIn) return;
    fetch("/api/presets", { credentials: "include" }).then((r) => (r.ok ? r.json() : null)).then((raw) => { const d = raw as { items?: typeof presets } | null; if (d?.items) setPresets(d.items); }).catch(() => {});
    fetch("/api/submissions", { credentials: "include" }).then((r) => (r.ok ? r.json() : null)).then((raw) => { const d = raw as { items?: typeof subs } | null; if (d?.items) setSubs(d.items); }).catch(() => {});
  }, [account.loggedIn]);

  async function savePreset() {
    setNote("");
    const res = await fetch("/api/presets", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify({ label: labelText, senders: 8, envelopesPerYear: 1200, apiEnvelopesMo: 100, billingCycle: "annual", slugs: ["docusign", "boldsign"] }),
    });
    const d = (await res.json().catch(() => ({}))) as { ok?: boolean; id?: string; error?: string };
    if (!res.ok || !d.ok) { setNote(d.error ?? "Failed"); return; }
    trackEvent("budget_saved", labelText);
    setPresets((prev) => [{ id: d.id ?? "new", label: labelText, senders: 8, envelopes_per_year: 1200 }, ...prev]);
  }

  return (
    <main className="sp-wrap">
      <Link to="/" className="sp-back">← {t.back}</Link>
      <h1>{t.accountTitle}</h1>
      <p className="sp-lead">{t.accountSub}</p>

      {!account.loggedIn ? (
        <div className="sp-mt">
          <p>{t.accountSignInHint}</p>
          <button type="button" className="sp-btn-primary sp-mt" onClick={() => startGoogleSignIn()}>{t.googleSignIn}</button>
        </div>
      ) : (
        <div className="sp-section" style={{ marginTop: 28 }}>
          <p><strong>{account.email}</strong> · <button type="button" className="sp-inline-btn" onClick={() => signOut()}>{t.signOut}</button></p>
          <div className="sp-hero-cta">
            {account.active ? (
              <a className="sp-btn-primary" href="/api/export/workbook">{t.accountDownloadPro}</a>
            ) : (
              <Link to="/$" params={{ _splat: "pricing" }} className="sp-btn-primary">{t.accountBuyPro}</Link>
            )}
          </div>

          <h2 className="sp-mt">{t.accountPresets}</h2>
          <div style={{ display: "flex", gap: 10, maxWidth: 460, marginTop: 10 }}>
            <input type="text" className="sp-search" value={labelText} onChange={(e) => setLabelText(e.target.value)} aria-label={t.accountPresetLabel} />
            <button type="button" className="sp-btn-outline" onClick={savePreset}>{t.accountSavePreset}</button>
          </div>
          {note && <p className="sp-overage">{note}</p>}
          {presets.length === 0 ? <p className="sp-muted">{t.accountNoPresets}</p> : (
            <ul className="sp-list">{presets.map((p) => <li key={p.id}>{p.label} ({p.senders} senders, {p.envelopes_per_year} env/yr)</li>)}</ul>
          )}

          <h2 className="sp-mt">{t.accountSubmissions}</h2>
          {subs.length === 0 ? <p className="sp-muted">{t.accountNoSubs}</p> : (
            <ul className="sp-list">{subs.map((s) => <li key={s.id}>{s.name} · {s.tier} · {s.status}</li>)}</ul>
          )}
        </div>
      )}
    </main>
  );
}

export function PolicyPage({ locale, kind }: { locale: SiteLocale; kind: "privacy" | "terms" | "refund" }) {
  const t = labels(locale);
  const title = kind === "privacy" ? t.privacyTitle : kind === "terms" ? t.termsTitle : t.refundTitle;
  const body =
    kind === "privacy"
      ? "SignPetrel stores minimal anonymous page metrics on production only and relies on WindSeed Google sign-in for purchased workbooks and vendor submissions. We do not sell email addresses or contract data."
      : kind === "terms"
      ? "All pricing entries and annual cost estimates are for internal software budgeting only. SignPetrel does not provide legal advice or ESIGN/UETA/eIDAS compliance certification. Written vendor quotes always govern."
      : "One-time purchases of the Excel workbook ($12 regular, $9 with WELCOME25) or vendor priority review ($29 regular, $20.30 with FOUNDER30) are covered by a 14-day refund guarantee if the file is defective or review has not started. Contact support through your account email.";
  return (
    <main className="sp-wrap" style={{ maxWidth: 760 }}>
      <Link to="/" className="sp-back">← {t.back}</Link>
      <h1>{title}</h1>
      <p>{body}</p>
    </main>
  );
}

export function CreditsPage({
  locale,
  rows,
}: {
  locale: SiteLocale;
  rows: Array<{ slug: string; name: string; sourceUrl: string; hasLogo: boolean; previewSource: string }>;
}) {
  const t = labels(locale);
  return (
    <main className="sp-wrap">
      <Link to="/" className="sp-back">← {t.back}</Link>
      <h1>{t.creditsTitle}</h1>
      <div className="sp-table-wrap">
        <table>
          <thead><tr><th>Tool</th><th>Source</th><th>Preview</th><th>Logo</th></tr></thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.slug}>
                <td>{r.name}</td>
                <td><a href={r.sourceUrl} target="_blank" rel="noopener noreferrer">{r.sourceUrl}</a></td>
                <td>{r.previewSource}</td>
                <td>{r.hasLogo ? "Local icon" : "Monogram fallback"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </main>
  );
}
