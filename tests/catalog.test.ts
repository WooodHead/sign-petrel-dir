import test from "node:test";
import assert from "node:assert/strict";
import { items, pricedItems, estimateEsignCost } from "../src/lib/catalog";
import { comparisonPairs, cliffScenarios, guideMetas } from "../src/data/collections";

test("catalog has 120+ live e-signature tools and valid verified models", () => {
  assert.ok(items.length >= 120, `Expected >=120 tools, got ${items.length}`);
  assert.ok(pricedItems.length >= 20, `Expected >=20 priced tools, got ${pricedItems.length}`);
  const slugs = new Set(items.map((i) => i.slug));
  assert.equal(slugs.size, items.length);
  for (const p of comparisonPairs) {
    assert.ok(slugs.has(p.a), `Missing comparison slug ${p.a}`);
    assert.ok(slugs.has(p.b), `Missing comparison slug ${p.b}`);
  }
  for (const s of cliffScenarios) {
    assert.ok(slugs.has(s.toolSlug), `Missing scenario slug ${s.toolSlug}`);
  }
  assert.equal(guideMetas.length, 4);
});

test("Docusign API 40->41 env/mo cliff jumps $600 -> $3,600", () => {
  const api = items.find((i) => i.slug === "docusign-api")!;
  const b40 = estimateEsignCost(api, 2, 480, 40, "annual");
  const b41 = estimateEsignCost(api, 2, 492, 41, "annual");
  assert.equal(b40.totalAnnualUsd, 600);
  assert.equal(b41.totalAnnualUsd, 3600);
  assert.equal(b41.capTriggered, true);
});

test("Dropbox Sign API 50->51 req/mo cliff jumps $900 -> $3,000", () => {
  const api = items.find((i) => i.slug === "dropbox-sign-api")!;
  assert.equal(estimateEsignCost(api, 2, 600, 50, "annual").totalAnnualUsd, 900);
  assert.equal(estimateEsignCost(api, 2, 612, 51, "annual").totalAnnualUsd, 3000);
});

test("BoldSign Business caps at $99/mo unlimited users ($1,188/yr)", () => {
  const bs = items.find((i) => i.slug === "boldsign")!;
  assert.equal(estimateEsignCost(bs, 6, 1200, 0, "annual").totalAnnualUsd, 1080);
  assert.equal(estimateEsignCost(bs, 10, 1200, 0, "annual").totalAnnualUsd, 1188);
  assert.equal(estimateEsignCost(bs, 25, 1200, 0, "annual").totalAnnualUsd, 1188);
});

test("Docusign Standard flags envelope cap over 100 env/user/yr", () => {
  const ds = items.find((i) => i.slug === "docusign")!;
  const ok = estimateEsignCost(ds, 5, 500, 0, "annual");
  const over = estimateEsignCost(ds, 5, 600, 0, "annual");
  assert.equal(ok.capTriggered, false);
  assert.equal(over.capTriggered, true);
  assert.equal(over.totalAnnualUsd, 1800);
});

test("eSignatures.com pay-per-document scales linearly at entry $0.49", () => {
  const es = items.find((i) => i.slug === "esignatures")!;
  assert.equal(estimateEsignCost(es, 20, 1000, 0, "annual").totalAnnualUsd, 490);
});
