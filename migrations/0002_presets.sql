CREATE TABLE budget_presets (
  id TEXT PRIMARY KEY NOT NULL,
  account_id TEXT NOT NULL,
  label TEXT NOT NULL,
  senders INTEGER NOT NULL CHECK (senders >= 1 AND senders <= 500),
  envelopes_per_year INTEGER NOT NULL CHECK (envelopes_per_year >= 10 AND envelopes_per_year <= 500000),
  api_envelopes_mo INTEGER NOT NULL CHECK (api_envelopes_mo >= 0 AND api_envelopes_mo <= 100000),
  billing_cycle TEXT NOT NULL CHECK (billing_cycle IN ('annual', 'monthly')),
  slugs_json TEXT NOT NULL,
  created_at INTEGER NOT NULL DEFAULT (unixepoch()),
  updated_at INTEGER NOT NULL DEFAULT (unixepoch())
);
CREATE INDEX budget_presets_account ON budget_presets(account_id, updated_at DESC);
