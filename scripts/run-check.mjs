import { fileURLToPath } from "node:url";
import { spawnSync } from "node:child_process";

const mode = process.argv[2] || "verify";
const runner = fileURLToPath(new URL("../../directory-sites-docs/shared/site-verify-runner.mjs", import.meta.url));
const pw = fileURLToPath(new URL("../node_modules/playwright-core", import.meta.url));
const origin = process.env.SITE_ORIGIN || "https://signpetrel.windseed.app";

const opts =
  mode === "integration"
    ? ["--search-term", "Docusign", "--card-selector", "article.sp-row", "--compare-btn", "Compare", "--compare-bar", "Compare", "--extra-route", "/tools/docusign", "--notfound-link", "Return to directory", "--playwright-path", pw]
    : ["--product-id", "sign-petrel-dir", "--brand", "SignPetrel", "--routes", "/,/zh,/ja,/de,/compare,/compare/docusign-vs-dropbox-sign,/budget,/budget/docusign-api-40-to-41-env,/guides,/guides/esignature-pricing-models-2026,/pricing,/export,/submit,/account,/privacy,/terms,/refund,/media-credits,/tools/docusign,/tools/boldsign,/tools/signwell,/tools/documenso"];

const result = spawnSync(process.execPath, [runner, mode, "--origin", origin, ...opts, ...process.argv.slice(3)], { stdio: "inherit" });
process.exit(result.status ?? 1);
