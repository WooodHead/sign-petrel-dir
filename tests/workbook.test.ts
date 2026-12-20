import test from "node:test";
import assert from "node:assert/strict";
import { unzipSync } from "fflate";
import { buildEsignWorkbook } from "../src/lib/workbook";

test("sample and pro workbooks produce valid 5-sheet XLSX zips with formulas", () => {
  for (const sampleOnly of [true, false]) {
    const bytes = buildEsignWorkbook({ sampleOnly, senders: 8, envelopesPerYear: 1200, apiEnvelopesMo: 100, billingCycle: "annual" });
    assert.ok(bytes.length > 4000);
    const files = unzipSync(bytes);
    const sheets = Object.keys(files).filter((k) => /^xl\/worksheets\/sheet\d+\.xml$/.test(k));
    assert.equal(sheets.length, 5);
    const rateXml = new TextDecoder().decode(files["xl/worksheets/sheet2.xml"]);
    assert.ok(rateXml.includes("<f>"), "Rate comparison sheet must contain live formulas");
  }
});
