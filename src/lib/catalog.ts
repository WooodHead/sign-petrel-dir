import raw from "../data/catalog.json";

export type PriceKind =
  | "per-seat"
  | "seat-capped"
  | "seat-min"
  | "seat-cap-flat"
  | "base-plus-seat"
  | "pay-per-doc"
  | "api-tier"
  | "api-metered"
  | "flat-mo"
  | "volume-tier"
  | "free-oss";

export interface VerifiedPrice {
  plan: string;
  kind: PriceKind;
  amount: number;
  unit: string;
  includedEnvelopesPerUserYr?: number;
  minSeats?: number;
  soloAmount?: number;
  capFlat?: number;
  includedSeats?: number;
  extraSeat?: number;
  freePerMo?: number;
  perDoc?: number;
  apiPerDoc?: number;
  tiers?: Array<[number, number]>;
  note: string;
}

export interface Product {
  slug: string;
  name: string;
  category: string;
  websiteUrl: string;
  sourceUrl: string;
  officialTitle: string;
  checkedAt: string;
  pricingUrl: string;
  openSource?: boolean;
  verifiedPrice?: VerifiedPrice;
}

export const items = raw as Product[];
export const pricedItems = items.filter((item) => Boolean(item.verifiedPrice));
export const categories = Array.from(new Set(items.map((item) => item.category)));

const MISSING_LOGOS = new Set(["cloudsign", "docuseal-pro"]);

export function getMedia(slug: string) {
  return {
    preview: `/media/items/previews/${slug}.jpg`,
    logo: MISSING_LOGOS.has(slug) ? null : `/media/items/logos/${slug}.png`,
  };
}

export function findProducts(
  search: string,
  category: string,
  onlyPriced: boolean,
  onlyOss: boolean,
  mode: "web" | "api",
): Product[] {
  const q = search.trim().toLowerCase();
  return items.filter((item) => {
    if (onlyPriced && !item.verifiedPrice) return false;
    if (onlyOss && !item.openSource) return false;
    if (category && item.category !== category) return false;
    if (mode === "api") {
      const apiRelevant =
        item.category === "Embedded API" ||
        item.verifiedPrice?.kind === "api-tier" ||
        item.verifiedPrice?.kind === "api-metered" ||
        item.verifiedPrice?.kind === "pay-per-doc" ||
        Boolean(item.verifiedPrice?.apiPerDoc) ||
        item.openSource;
      if (!apiRelevant && !q) return false;
    }
    if (!q) return true;
    return (
      item.name.toLowerCase().includes(q) ||
      item.category.toLowerCase().includes(q) ||
      item.officialTitle.toLowerCase().includes(q) ||
      (item.verifiedPrice?.plan.toLowerCase().includes(q) ?? false)
    );
  });
}

export interface CostBreakdown {
  baseAnnualUsd: number | null;
  overageAnnualUsd: number;
  totalAnnualUsd: number | null;
  capTriggered: boolean;
  capDetail: string;
}

export function estimateEsignCost(
  item: Product,
  senders: number,
  envelopesPerYear: number,
  apiEnvelopesMo: number,
  cycle: "annual" | "monthly",
): CostBreakdown {
  const vp = item.verifiedPrice;
  if (!vp) {
    return { baseAnnualUsd: null, overageAnnualUsd: 0, totalAnnualUsd: null, capTriggered: false, capDetail: "" };
  }
  const s = Math.max(1, Math.min(500, Math.round(senders) || 1));
  const envYr = Math.max(10, Math.min(500000, Math.round(envelopesPerYear) || 10));
  const apiMo = Math.max(0, Math.min(100000, Math.round(apiEnvelopesMo) || 0));
  const uplift = cycle === "monthly" ? 1.2 : 1;

  let base = 0;
  let overage = 0;
  let capTriggered = false;
  let capDetail = "";

  switch (vp.kind) {
    case "free-oss":
      return { baseAnnualUsd: 0, overageAnnualUsd: 0, totalAnnualUsd: 0, capTriggered: false, capDetail: "Free OSS license" };
    case "per-seat":
      base = Math.round(vp.amount * s * 12 * uplift);
      if (vp.apiPerDoc && apiMo > 0) {
        overage = Math.round(apiMo * vp.apiPerDoc * 12);
        capDetail = `API ${apiMo}/mo × $${vp.apiPerDoc.toFixed(2)}`;
      }
      break;
    case "seat-capped": {
      base = Math.round(vp.amount * s * 12 * uplift);
      const allowance = (vp.includedEnvelopesPerUserYr ?? 100) * s;
      if (envYr > allowance) {
        capTriggered = true;
        capDetail = `${envYr.toLocaleString()} > ${allowance.toLocaleString()} env/yr cap`;
      }
      break;
    }
    case "seat-min": {
      if (s === 1 && vp.soloAmount) {
        base = Math.round(vp.soloAmount * 12 * uplift);
      } else {
        const billedSeats = Math.max(vp.minSeats ?? 2, s);
        base = Math.round(vp.amount * billedSeats * 12 * uplift);
        if (billedSeats > s) capDetail = `Min ${billedSeats} seats billed`;
      }
      break;
    }
    case "seat-cap-flat": {
      const seatMo = vp.amount * s;
      const flat = vp.capFlat ?? 99;
      if (seatMo > flat) {
        base = Math.round(flat * 12 * uplift);
        capDetail = `Capped at $${flat}/mo unlimited`;
      } else {
        base = Math.round(seatMo * 12 * uplift);
      }
      break;
    }
    case "base-plus-seat": {
      const included = vp.includedSeats ?? 3;
      const extra = Math.max(0, s - included);
      const baseMo = vp.amount;
      const extraMo = extra * (vp.extraSeat ?? 10);
      base = Math.round(baseMo * 12 * uplift);
      overage = Math.round(extraMo * 12 * uplift);
      if (extra > 0) capDetail = `+${extra} extra seats`;
      break;
    }
    case "pay-per-doc": {
      const unitRate = vp.perDoc ?? vp.amount;
      base = Math.round(envYr * unitRate);
      if (apiMo > 0) overage = Math.round(apiMo * 12 * unitRate);
      break;
    }
    case "api-tier": {
      const tiers = vp.tiers ?? [[50, vp.amount]];
      const vol = apiMo > 0 ? apiMo : Math.ceil(envYr / 12);
      const chosen = tiers.find(([limit]) => vol <= limit) ?? tiers[tiers.length - 1];
      base = Math.round(chosen[1] * 12 * uplift);
      if (vol > tiers[0][0]) {
        capTriggered = true;
        capDetail = `Tier jump above ${tiers[0][0]} req/mo`;
      }
      break;
    }
    case "api-metered": {
      const vol = apiMo > 0 ? apiMo : Math.ceil(envYr / 12);
      const billable = Math.max(0, vol - (vp.freePerMo ?? 0));
      overage = Math.round(billable * (vp.perDoc ?? vp.amount) * 12);
      break;
    }
    case "flat-mo":
      base = Math.round(vp.amount * 12 * uplift);
      break;
    case "volume-tier": {
      const tiers = vp.tiers ?? [[1200, vp.amount]];
      const chosen = tiers.find(([limit]) => envYr <= limit) ?? tiers[tiers.length - 1];
      base = Math.round(chosen[1] * 12 * uplift);
      if (envYr > tiers[0][0]) {
        capTriggered = true;
        capDetail = `Tier jump above ${tiers[0][0].toLocaleString()}/yr`;
      }
      break;
    }
  }

  return {
    baseAnnualUsd: base,
    overageAnnualUsd: overage,
    totalAnnualUsd: base + overage,
    capTriggered,
    capDetail,
  };
}

export function toggleProduct(selected: string[], slug: string) {
  if (selected.includes(slug)) return selected.filter((s) => s !== slug);
  if (selected.length >= 3) return selected;
  return [...selected, slug];
}

export function relatedItems(item: Product, limit = 6) {
  return items
    .filter((i) => i.slug !== item.slug && i.category === item.category)
    .slice(0, limit);
}

export function formatUsd(value: number) {
  return `$${Math.round(value).toLocaleString("en-US")}`;
}

export function formatRate(value: number) {
  return value < 5 && value > 0 ? `$${value.toFixed(2)}` : `$${Math.round(value).toLocaleString("en-US")}`;
}

export function billingUnitKey(rate: VerifiedPrice): string {
  switch (rate.kind) {
    case "free-oss": return "unitFreeOss";
    case "pay-per-doc":
    case "api-metered": return "unitDoc";
    case "api-tier":
    case "flat-mo": return "unitApiMo";
    case "base-plus-seat": return "unitWorkspaceMo";
    case "volume-tier": return "unitFlatMo";
    default: return "unitSeatMo";
  }
}
