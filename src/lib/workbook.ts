import { estimateEsignCost, items, pricedItems, type Product } from "./catalog";
import { buildXlsxBytes, type Cell, type Sheet } from "./xlsx";

export function buildEsignWorkbook(opts: {
  sampleOnly: boolean;
  senders?: number;
  envelopesPerYear?: number;
  apiEnvelopesMo?: number;
  billingCycle?: "annual" | "monthly";
}): Uint8Array {
  const senders = Math.max(1, Math.min(500, Math.round(opts.senders ?? 5) || 5));
  const envYr = Math.max(10, Math.min(500000, Math.round(opts.envelopesPerYear ?? 600) || 600));
  const apiMo = Math.max(0, Math.min(100000, Math.round(opts.apiEnvelopesMo ?? 100) || 100));
  const cycle = opts.billingCycle ?? "annual";

  const selectedPriced: Product[] = opts.sampleOnly ? pricedItems.slice(0, 10) : pricedItems;
  const selectedAll: Product[] = opts.sampleOnly ? pricedItems.slice(0, 10) : items;

  const inputsSheet: Sheet = {
    name: "Inputs",
    widths: [30, 18, 48],
    rows: [
      [{ v: "Parameter", s: 1 }, { v: "Value", s: 1 }, { v: "Notes", s: 1 }],
      [{ v: "Sender seats" }, { v: senders, s: 4 }, { v: "Change B2 to recalculate per-seat and flat-cap tiers." }],
      [{ v: "Annual envelopes (web app)" }, { v: envYr, s: 4 }, { v: "Change B3 to check pay-per-doc and envelope-cap thresholds." }],
      [{ v: "Monthly API envelopes" }, { v: apiMo, s: 4 }, { v: "Change B4 to recalculate embedded API costs." }],
      [{ v: "Monthly uplift factor" }, { v: cycle === "monthly" ? 1.2 : 1, s: 4 }, { v: "1.00 = annual billing, 1.20 = monthly uplift estimate." }],
      [{ v: "Edition" }, { v: opts.sampleOnly ? "Free Sample (10 tools)" : `Full Pro (${items.length} tools)` }, { v: "Verified public vendor pages checked 2026-12-20." }],
      [{ v: "Disclaimer" }, { v: "Estimate only" }, { v: "USD estimates exclude taxes, SMS, notarization, and add-ons. Written quotes govern. Not legal advice." }],
    ],
  };

  const rateRows: Cell[][] = [
    [
      { v: "Tool", s: 1 },
      { v: "Category", s: 1 },
      { v: "Billing Model", s: 1 },
      { v: "Unit Rate (USD)", s: 1 },
      { v: "Annual Base (Formula)", s: 1 },
      { v: "Extra / API (Formula)", s: 1 },
      { v: "Total Annual (Formula)", s: 1 },
      { v: "Cap Note", s: 1 },
      { v: "Official Pricing URL", s: 1 },
    ],
  ];

  selectedPriced.forEach((item, idx) => {
    const r = idx + 2;
    const vp = item.verifiedPrice!;
    const est = estimateEsignCost(item, senders, envYr, apiMo, cycle);

    let baseFormula = `${est.baseAnnualUsd ?? 0}`;
    let extraFormula = `${est.overageAnnualUsd}`;

    if (vp.kind === "per-seat" || vp.kind === "seat-capped") {
      baseFormula = `ROUND(D${r}*Inputs!$B$2*12*Inputs!$B$5,0)`;
      extraFormula = vp.apiPerDoc ? `ROUND(Inputs!$B$4*${vp.apiPerDoc}*12,0)` : "0";
    } else if (vp.kind === "seat-cap-flat") {
      baseFormula = `ROUND(MIN(D${r}*Inputs!$B$2,${vp.capFlat ?? 99})*12*Inputs!$B$5,0)`;
      extraFormula = "0";
    } else if (vp.kind === "base-plus-seat") {
      baseFormula = `ROUND(D${r}*12*Inputs!$B$5,0)`;
      extraFormula = `ROUND(MAX(0,Inputs!$B$2-${vp.includedSeats ?? 3})*${vp.extraSeat ?? 10}*12*Inputs!$B$5,0)`;
    } else if (vp.kind === "pay-per-doc") {
      baseFormula = `ROUND(Inputs!$B$3*D${r},0)`;
      extraFormula = `ROUND(Inputs!$B$4*12*D${r},0)`;
    } else if (vp.kind === "api-metered") {
      baseFormula = "0";
      extraFormula = `ROUND(MAX(0,Inputs!$B$4-${vp.freePerMo ?? 0})*D${r}*12,0)`;
    } else if (vp.kind === "flat-mo") {
      baseFormula = `ROUND(D${r}*12*Inputs!$B$5,0)`;
      extraFormula = "0";
    }

    rateRows.push([
      { v: item.name },
      { v: item.category },
      { v: vp.kind },
      { v: vp.amount, s: 2 },
      { v: est.baseAnnualUsd ?? 0, f: baseFormula, s: 2 },
      { v: est.overageAnnualUsd, f: extraFormula, s: 2 },
      { v: est.totalAnnualUsd ?? 0, f: `E${r}+F${r}`, s: 2 },
      { v: est.capDetail || vp.plan },
      { v: item.pricingUrl },
    ]);
  });

  const rateSheet: Sheet = {
    name: "Rate Comparison",
    widths: [20, 20, 16, 15, 18, 18, 18, 34, 42],
    rows: rateRows,
  };

  const cliffSheet: Sheet = {
    name: "Envelope & API Cliffs",
    widths: [28, 16, 16, 16, 18, 34],
    rows: [
      [
        { v: "Scenario", s: 1 },
        { v: "Before USD/yr", s: 1 },
        { v: "After USD/yr", s: 1 },
        { v: "Annual Delta", s: 1 },
        { v: "% Jump", s: 1 },
        { v: "Trigger", s: 1 },
      ],
      [{ v: "Docusign API: 40 → 41 env/mo" }, { v: 600, s: 2 }, { v: 3600, s: 2 }, { v: 3000, f: "C2-B2", s: 2 }, { v: 5, f: "IF(B2>0,(C2-B2)/B2,0)", s: 3 }, { v: "Starter $50/mo jumps to Intermediate $300/mo" }],
      [{ v: "Dropbox Sign API: 50 → 51 req/mo" }, { v: 900, s: 2 }, { v: 3000, s: 2 }, { v: 2100, f: "C3-B3", s: 2 }, { v: 2.33, f: "IF(B3>0,(C3-B3)/B3,0)", s: 3 }, { v: "Essentials $75/mo jumps to Standard $250/mo" }],
      [{ v: "Documenso Cloud: 5 → 6 users" }, { v: 480, s: 2 }, { v: 576, s: 2 }, { v: 96, f: "C4-B4", s: 2 }, { v: 0.2, f: "IF(B4>0,(C4-B4)/B4,0)", s: 3 }, { v: "Teams covers 5 seats; +$8/mo per extra seat" }],
      [{ v: "BoldSign Business: 6 → 10 users" }, { v: 1080, s: 2 }, { v: 1188, s: 2 }, { v: 108, f: "C5-B5", s: 2 }, { v: 0.1, f: "IF(B5>0,(C5-B5)/B5,0)", s: 3 }, { v: "Premium $99/mo caps unlimited seats at 7+ users" }],
      [{ v: "SignWell Business: 3 → 6 senders" }, { v: 360, s: 2 }, { v: 792, s: 2 }, { v: 432, f: "C6-B6", s: 2 }, { v: 1.2, f: "IF(B6>0,(C6-B6)/B6,0)", s: 3 }, { v: "Base $30/mo includes 3 seats; +$12/mo per extra" }],
      [{ v: "Smartwaiver: 100 → 101 waivers/mo" }, { v: 264, s: 2 }, { v: 720, s: 2 }, { v: 456, f: "C7-B7", s: 2 }, { v: 1.73, f: "IF(B7>0,(C7-B7)/B7,0)", s: 3 }, { v: "Basic $22/mo jumps to Starter $60/mo" }],
    ],
  };

  const dirRows: Cell[][] = [
    [{ v: "Tool", s: 1 }, { v: "Category", s: 1 }, { v: "Open Source", s: 1 }, { v: "Verified Price", s: 1 }, { v: "Checked", s: 1 }, { v: "Website", s: 1 }],
  ];
  for (const item of selectedAll) {
    dirRows.push([
      { v: item.name },
      { v: item.category },
      { v: item.openSource ? "Yes" : "No" },
      { v: item.verifiedPrice ? item.verifiedPrice.plan : "Quote required" },
      { v: item.checkedAt },
      { v: item.websiteUrl },
    ]);
  }
  const dirSheet: Sheet = {
    name: "Full Directory",
    widths: [24, 22, 13, 38, 13, 42],
    rows: dirRows,
  };

  const rfpSheet: Sheet = {
    name: "RFP Scorecard",
    widths: [32, 12, 12, 12, 12, 42],
    rows: [
      [{ v: "Evaluation Criterion", s: 1 }, { v: "Weight %", s: 1 }, { v: "Vendor A", s: 1 }, { v: "Vendor B", s: 1 }, { v: "Vendor C", s: 1 }, { v: "Verification Check", s: 1 }],
      [{ v: "Annual envelope cap & overage terms" }, { v: 25 }, { v: 0 }, { v: 0 }, { v: 0 }, { v: "Confirm written per-envelope overage price" }],
      [{ v: "SSO / SAML & audit trail export" }, { v: 20 }, { v: 0 }, { v: 0 }, { v: 0 }, { v: "Check whether SSO requires Enterprise tier" }],
      [{ v: "Data exit & completed PDF archive" }, { v: 20 }, { v: 0 }, { v: 0 }, { v: 0 }, { v: "Bulk export signed PDFs + tamper certificates" }],
      [{ v: "Embedded API / webhook reliability" }, { v: 20 }, { v: 0 }, { v: 0 }, { v: 0 }, { v: "Sandbox parity and rate limits documented" }],
      [{ v: "Renewal price-cap clause" }, { v: 15 }, { v: 0 }, { v: 0 }, { v: 0 }, { v: "Multi-year uplift cap <= 5% written in order form" }],
      [{ v: "Weighted Total" }, { v: 100, f: "SUM(B2:B6)" }, { v: 0, f: "SUMPRODUCT(B2:B6,C2:C6)/100" }, { v: 0, f: "SUMPRODUCT(B2:B6,D2:D6)/100" }, { v: 0, f: "SUMPRODUCT(B2:B6,E2:E6)/100" }, { v: "Score each vendor 1–5 during 30-day pilot" }],
    ],
  };

  return buildXlsxBytes([inputsSheet, rateSheet, cliffSheet, dirSheet, rfpSheet]);
}
