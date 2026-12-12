"use client";
import { useCallback, useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { STATUSES, type LeadStatus } from "@/lib/messages";
import type { LeadWithActivity } from "@/lib/store";

interface Preview {
  type: string;
  label: string;
  channel: string;
  note: string;
  body: string;
  simulated: boolean;
}

function fmt(iso: string): string {
  return new Date(iso).toLocaleString(undefined, {
    month: "short", day: "numeric", hour: "numeric", minute: "2-digit",
  });
}

export default function Dashboard() {
  const router = useRouter();
  const [leads, setLeads] = useState<LeadWithActivity[]>([]);
  const [storage, setStorage] = useState("");
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [filter, setFilter] = useState<"All" | LeadStatus>("All");
  const [preview, setPreview] = useState<Preview | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState("");

  const load = useCallback(async (keepSelection = true) => {
    const res = await fetch("/api/admin/leads", { cache: "no-store" });
    if (res.status === 401) { router.push("/admin/login"); return; }
    const data = await res.json();
    setLeads(data.leads ?? []);
    setStorage(data.storage ?? "");
    if (!keepSelection || selectedId === null) {
      setSelectedId(data.leads?.[0]?.id ?? null);
    }
    setLoading(false);
  }, [router, selectedId]);

  useEffect(() => { load(false); /* first load only */ }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const selected = useMemo(
    () => leads.find((l) => l.id === selectedId) ?? leads[0] ?? null,
    [leads, selectedId],
  );
  const visible = filter === "All" ? leads : leads.filter((l) => l.status === filter);
  const counts = useMemo(() => ({
    All: leads.length,
    New: leads.filter((l) => l.status === "New").length,
    Contacted: leads.filter((l) => l.status === "Contacted").length,
    "Job Done": leads.filter((l) => l.status === "Job Done").length,
  }), [leads]);

  async function setStatus(status: LeadStatus) {
    if (!selected) return;
    setBusy(`status-${status}`);
    setError("");
    const res = await fetch(`/api/admin/leads/${selected.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });
    setBusy("");
    if (!res.ok) { setError("Could not update the status. Please try again."); return; }
    if (status === "Job Done") {
      // Show the review request preview straight away, clearly labelled.
      await runSimulation("review", true);
    } else {
      setPreview(null);
    }
    await load();
  }

  async function runSimulation(type: string, silent = false) {
    if (!selected) return;
    setBusy(`sim-${type}`);
    if (!silent) setError("");
    const res = await fetch(`/api/admin/leads/${selected.id}/simulate`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ type }),
    });
    const data = await res.json().catch(() => ({}));
    setBusy("");
    if (!res.ok) { setError(data.error ?? "Could not run that simulation."); return; }
    setPreview(data.preview);
    await load();
  }

  async function logout() {
    await fetch("/api/admin/logout", { method: "POST" });
    router.push("/admin/login");
    router.refresh();
  }

  if (loading) return <section className="dash"><h1>Lead dashboard</h1><p>Loading dashboard...</p></section>;

  return (
    <section className="dash">
      <div className="dash-head">
        <div>
          <p className="eyebrow dark">Summit Air · Demo Company</p>
          <h1>Lead dashboard</h1>
          <p className="muted">
            Every quote request in one place. Sample leads are labelled.
            {storage === "memory-local-only" ? " Local demo storage, resets when the server restarts." : ""}
          </p>
        </div>
        <div className="dash-head-actions">
          <button className="btn btn-ghost" onClick={() => load()} type="button">Refresh</button>
          <button className="btn btn-ghost" onClick={logout} type="button">Sign out</button>
        </div>
      </div>

      {error ? <p className="form-error" role="alert">{error}</p> : null}

      <div className="stat-row" role="tablist" aria-label="Filter leads by status">
        {(["All", ...STATUSES] as const).map((s) => (
          <button
            key={s}
            role="tab"
            aria-selected={filter === s}
            className={`stat ${filter === s ? "stat-active" : ""}`}
            onClick={() => setFilter(s)}
            type="button"
          >
            <strong>{counts[s]}</strong>
            <span>{s === "All" ? "All leads" : s}</span>
          </button>
        ))}
      </div>

      <div className="dash-grid">
        <div className="lead-list" aria-label="Leads">
          {visible.length === 0 ? <p className="muted">No leads with this status yet.</p> : null}
          {visible.map((lead) => (
            <button
              key={lead.id}
              type="button"
              className={`lead-row ${selected?.id === lead.id ? "lead-row-active" : ""}`}
              onClick={() => { setSelectedId(lead.id); setPreview(null); }}
            >
              <span className="lead-row-top">
                <strong>{lead.name}</strong>
                <span className={`badge badge-${lead.status.replace(" ", "-").toLowerCase()}`}>{lead.status}</span>
              </span>
              <span>{lead.service} · {lead.area}</span>
              <span className="muted">{lead.phone} · {fmt(lead.createdAt)}{lead.isSample ? " · Sample data" : ""}</span>
            </button>
          ))}
        </div>

        {selected ? (
          <article className="lead-detail" aria-label={`Lead details for ${selected.name}`}>
            <div className="lead-detail-head">
              <div>
                <h2>{selected.name}</h2>
                <p className="muted">
                  {selected.service} · {selected.area} · {fmt(selected.createdAt)}
                  {selected.isSample ? " · Sample data" : ""}
                </p>
              </div>
              <span className={`badge badge-${selected.status.replace(" ", "-").toLowerCase()}`}>{selected.status}</span>
            </div>

            <dl className="detail-grid">
              <div><dt>Phone</dt><dd><a href={`tel:${selected.phone.replace(/[^\d+]/g, "")}`}>{selected.phone}</a></dd></div>
              <div><dt>Email</dt><dd>{selected.email}</dd></div>
              <div><dt>Urgency</dt><dd>{selected.urgency}</dd></div>
              <div><dt>Auto-reply</dt><dd>{selected.autoReplyStatus === "sent" ? "Email sent" : selected.autoReplyStatus === "failed" ? "Generated, sending failed" : "Simulated, preview below"}</dd></div>
            </dl>
            {selected.message ? <p className="lead-message">“{selected.message}”</p> : null}

            <h3>Update status</h3>
            <div className="status-row">
              {STATUSES.map((s) => (
                <button
                  key={s}
                  type="button"
                  className={`btn ${selected.status === s ? "btn-primary" : "btn-ghost"}`}
                  disabled={busy !== "" || selected.status === s}
                  onClick={() => setStatus(s)}
                >
                  {busy === `status-${s}` ? "Saving..." : s}
                </button>
              ))}
            </div>
            <p className="muted small">Marking Job Done reveals the review request preview below.</p>

            <h3>Auto-reply email preview</h3>
            <div className="email-preview">
              <p className="email-subject"><strong>Subject:</strong> {selected.autoReplySubject}</p>
              <pre>{selected.autoReplyBody}</pre>
              <p className="sim-label">
                {selected.autoReplyStatus === "sent"
                  ? "This email was sent via Resend."
                  : "Simulation - no real email sent. This is the exact email the customer would receive."}
              </p>
            </div>

            <h3>Automation simulations</h3>
            <p className="muted small">
              These show exactly what the customer would receive. Nothing is really sent in this demo.
              The Day 1 and Day 3 timeline is accelerated so you can preview it now.
            </p>
            <div className="sim-row">
              <button type="button" className="btn btn-ghost" disabled={busy !== ""} onClick={() => runSimulation("missed_call")}>
                {busy === "sim-missed_call" ? "Loading..." : "Missed-call text-back"}
              </button>
              <button type="button" className="btn btn-ghost" disabled={busy !== ""} onClick={() => runSimulation("day1")}>
                {busy === "sim-day1" ? "Loading..." : "Day 1 follow-up"}
              </button>
              <button type="button" className="btn btn-ghost" disabled={busy !== ""} onClick={() => runSimulation("day3")}>
                {busy === "sim-day3" ? "Loading..." : "Day 3 follow-up"}
              </button>
              <button
                type="button"
                className="btn btn-ghost"
                disabled={busy !== "" || selected.status !== "Job Done"}
                title={selected.status !== "Job Done" ? "Available after the job is marked Job Done" : undefined}
                onClick={() => runSimulation("review")}
              >
                {busy === "sim-review" ? "Loading..." : "Review request"}
              </button>
            </div>
            {selected.status !== "Job Done" ? (
              <p className="muted small">Review request unlocks when this lead is marked Job Done.</p>
            ) : null}

            <div className="timeline" aria-label="Follow-up timeline preview">
              <div className="timeline-item"><span>Now</span><strong>Quote received</strong><small>Auto-reply generated</small></div>
              <div className="timeline-arrow" aria-hidden="true">→</div>
              <div className="timeline-item"><span>Day 1</span><strong>Follow-up reminder</strong><small>If no reply yet</small></div>
              <div className="timeline-arrow" aria-hidden="true">→</div>
              <div className="timeline-item"><span>Day 3</span><strong>Final check-in</strong><small>Polite, no pressure</small></div>
              <div className="timeline-arrow" aria-hidden="true">→</div>
              <div className="timeline-item"><span>Job Done</span><strong>Review request</strong><small>After the work</small></div>
            </div>

            {preview ? (
              <div className="phone-wrap" role="status">
                <div className="phone">
                  <div className="phone-head">Summit Air</div>
                  <div className="phone-bubble">{preview.body}</div>
                  <div className="phone-foot">{preview.label}</div>
                </div>
                <div>
                  <h4>{preview.label}</h4>
                  <p className="muted">{preview.channel}</p>
                  <p className="sim-label">{preview.note}</p>
                </div>
              </div>
            ) : null}

            <h3>Activity log</h3>
            <ol className="activity">
              {[...selected.activities].reverse().map((a) => (
                <li key={a.id}>
                  <div>
                    <strong>{a.title}</strong>
                    <span className="muted"> · {fmt(a.createdAt)}</span>
                  </div>
                  <p>{a.detail}</p>
                </li>
              ))}
            </ol>
          </article>
        ) : (
          <p className="muted">No leads yet. Submit the quote form on the home page to see one appear here.</p>
        )}
      </div>
    </section>
  );
}
