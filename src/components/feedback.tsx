import { useState } from "react";
import type { SiteLocale } from "../lib/i18n-prefix-seo";
import { labels } from "../lib/labels";
import { trackEvent } from "../lib/telemetry";

export function FeedbackModal({ locale, onClose }: { locale: SiteLocale; onClose: () => void }) {
  const t = labels(locale);
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [sent, setSent] = useState(false);
  const [err, setErr] = useState("");

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setErr("");
    try {
      const res = await fetch("/api/feedback", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          submissionId: crypto.randomUUID(),
          email,
          message,
          locale,
          category: "feature_request",
          website: "",
        }),
      });
      if (!res.ok) {
        setErr("Could not send feedback right now.");
        return;
      }
      trackEvent("feedback_sent", "modal");
      setSent(true);
    } catch {
      setErr("Network error.");
    }
  }

  return (
    <div className="sp-backdrop" role="dialog" aria-modal="true" aria-label={t.feedbackTitle}>
      <form className="sp-modal" onSubmit={submit}>
        <h2>{t.feedbackTitle}</h2>
        {sent ? (
          <>
            <p>{t.feedbackSent}</p>
            <button type="button" className="sp-btn-outline" onClick={onClose}>OK</button>
          </>
        ) : (
          <>
            <div className="sp-field">
              <label htmlFor="sp-fb-email">{t.feedbackEmail}</label>
              <input id="sp-fb-email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} />
            </div>
            <div className="sp-field">
              <label htmlFor="sp-fb-msg">{t.feedbackMsg}</label>
              <textarea id="sp-fb-msg" required minLength={5} value={message} onChange={(e) => setMessage(e.target.value)} />
            </div>
            {err && <p className="sp-overage">{err}</p>}
            <div style={{ display: "flex", gap: 10, justifyContent: "flex-end" }}>
              <button type="button" className="sp-btn-outline" onClick={onClose}>Cancel</button>
              <button type="submit" className="sp-btn-primary">{t.feedbackSend}</button>
            </div>
          </>
        )}
      </form>
    </div>
  );
}
