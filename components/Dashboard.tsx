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

type SummaryFocus = "today" | "waiting" | "progress" | "week" | null;

const HOUR = 60 * 60 * 1000;
const DAY = 24 * HOUR;

function fmt(iso: string): string {
  return new Date(iso).toLocaleString(undefined, {
    month: "short", day: "numeric", hour: "numeric", minute: "2-digit",
  });
}

function relativeAge(iso: string, now: number): string {
  const then = new Date(iso).getTime();
  const diff = Math.max(0, now - then);
  if (diff < 60 * 1000) return "Just now";
  if (diff < HOUR) return `${Math.floor(diff / 60000)} min ago`;
  if (diff < DAY) {
    const h = Math.floor(diff / HOUR);
    return `${h} h ago`;
  }
  const startOfToday = new Date(now);
  startOfToday.setHours(0, 0, 0, 0);
  const startOfThen = new Date(then);
  startOfThen.setHours(0, 0, 0, 0);
  const days = Math.round((startOfToday.getTime() - startOfThen.getTime()) / DAY);
  if (days === 1) return "Yesterday";
  if (days < 7) return `${days} days ago`;
  return fmt(iso);
}

function isToday(iso: string, now: number): boolean {
  const d = new Date(iso);
  const t = new Date(now);
  return d.getFullYear() === t.getFullYear() && d.getMonth() === t.getMonth() && d.getDate() === t.getDate();
}

function isWaiting(lead: LeadWithActivity, now: number): boolean {
  return lead.status === "New" && now - new Date(lead.createdAt).getTime() > HOUR;
}

function waitingLabel(lead: LeadWithActivity, now: number): string {
  const hours = Math.floor((now - new Date(lead.createdAt).getTime()) / HOUR);
  if (hours < 48) return `Waiting ${hours}h`;
  return `Waiting ${Math.floor(hours / 24)}d`;
}

function jobDoneThisWeek(lead: LeadWithActivity, now: number): boolean {
  if (lead.status !== "Job Done") return false;
  const doneActivities = lead.activities.filter((a) => a.title === "Status changed to Job Done");
  const ts = doneActivities.length > 0
    ? Math.max(...doneActivities.map((a) => new Date(a.createdAt).getTime()))
    : new Date(lead.updatedAt).getTime();
  return now - ts <= 7 * DAY;
}

function urgencyChip(urgency: string): { label: string; className: string } {
  if (urgency.startsWith("Emergency")) return { label: "Emergency", className: "chip chip-emergency" };
  if (urgency.startsWith("Soon")) return { label: "Soon", className: "chip chip-soon" };
  return { label: "Planning ahead", className: "chip chip-planning" };
}

function statusClass(status: LeadStatus): string {
  return status.replace(" ", "-").toLowerCase();
}

export default function Dashboard() {
  const router = useRouter();
  const [leads, setLeads] = useState<LeadWithActivity[]>([]);
  const [storage, setStorage] = useState("");
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [detailOpen, setDetailOpen] = useState(false);
  const [focus, setFocus] = useState<SummaryFocus>(null);
  const [preview, setPreview] = useState<Preview | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState("");
  const [dragId, setDragId] = useState<number | null>(null);
  const [dragOver, setDragOver] = useState<LeadStatus | null>(null);
  const [moveMenuFor, setMoveMenuFor] = useState<number | null>(null);
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 60000);
    return () => clearInterval(t);
  }, []);

  // Close the Move to menu on outside click or Escape.
  useEffect(() => {
    if (moveMenuFor === null) return;
    function onPointerDown(e: PointerEvent) {
      if (!(e.target as HTMLElement).closest(".lead-card-actions")) setMoveMenuFor(null);
    }
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") setMoveMenuFor(null);
    }
    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [moveMenuFor]);

  const load = useCallback(async (keepSelection = true) => {
    const res = await fetch("/api/admin/leads", { cache: "no-store" });
    if (res.status === 401) { router.push("/admin/login"); return; }
    const data = await res.json();
    setLeads(data.leads ?? []);
    setStorage(data.storage ?? "");
    setNow(Date.now());
    if (!keepSelection) {
      setSelectedId(data.leads?.[0]?.id ?? null);
    }
    setLoading(false);
  }, [router]);

  useEffect(() => { load(false); /* first load only */ }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const selected = useMemo(
    () => leads.find((l) => l.id === selectedId) ?? leads[0] ?? null,
    [leads, selectedId],
  );

  const summary = useMemo(() => {
    const today = leads.filter((l) => isToday(l.createdAt, now));
    return {
      today: today.length,
      todayStillNew: today.filter((l) => l.status === "New").length,
      waiting: leads.filter((l) => isWaiting(l, now)).length,
      progress: leads.filter((l) => l.status === "Contacted").length,
      week: leads.filter((l) => jobDoneThisWeek(l, now)).length,
    };
  }, [leads, now]);

  const visibleLeads = useMemo(() => {
    switch (focus) {
      case "today": return leads.filter((l) => isToday(l.createdAt, now));
      case "waiting": return leads.filter((l) => isWaiting(l, now));
      case "progress": return leads.filter((l) => l.status === "Contacted");
      case "week": return leads.filter((l) => jobDoneThisWeek(l, now));
      default: return leads;
    }
  }, [leads, focus, now]);

  const focusLabels: Record<Exclude<SummaryFocus, null>, string> = {
    today: "New today",
    waiting: "Waiting for reply",
    progress: "In progress",
    week: "Jobs done this week",
  };

  function openLead(id: number) {
    setSelectedId(id);
    setPreview(null);
    setMoveMenuFor(null);
    setDetailOpen(true);
  }

  async function runSimulation(type: string, leadId: number, silent = false) {
    setBusy(`sim-${type}`);
    if (!silent) setError("");
    const res = await fetch(`/api/admin/leads/${leadId}/simulate`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ type }),
    });
    const data = await res.json().catch(() => ({}));
    setBusy("");
    if (!res.ok) { setError(data.error ?? "Could not run that simulation."); return false; }
    setPreview(data.preview);
    return true;
  }

  async function moveLead(lead: LeadWithActivity, status: LeadStatus) {
    if (lead.status === status || busy !== "") return;
    const snapshot = leads;
    setError("");
    setMoveMenuFor(null);
    setSelectedId(lead.id);
    // Optimistic update: the card moves instantly, and rolls back on failure.
    setLeads((current) => current.map((l) => (
      l.id === lead.id ? { ...l, status, updatedAt: new Date().toISOString() } : l
    )));
    setBusy(`move-${lead.id}`);
    let res: Response;
    try {
      res = await fetch(`/api/admin/leads/${lead.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });
    } catch {
      setLeads(snapshot);
      setBusy("");
      setError(`Could not move ${lead.name} to ${status}. Check your connection and try again.`);
      return;
    }
    setBusy("");
    if (!res.ok) {
      setLeads(snapshot);
      setError(`Could not move ${lead.name} to ${status}. Please try again.`);
      return;
    }
    if (status === "Job Done") {
      // Show the review request preview straight away, clearly labelled.
      setDetailOpen(true);
      await runSimulation("review", lead.id, true);
    } else if (selectedId === lead.id) {
      setPreview(null);
    }
    await load();
  }

  async function logout() {
    await fetch("/api/admin/logout", { method: "POST" });
    router.push("/admin/login");
    router.refresh();
  }

  if (loading) return <section className="dash"><h1>Lead dashboard</h1><p>Loading dashboard...</p></section>;

  const summaryCards: Array<{
    key: Exclude<SummaryFocus, null>;
    value: number;
    label: string;
    sub: string;
    className: string;
  }> = [
    {
      key: "today",
      value: summary.today,
      label: "New today",
      sub: summary.today === 0 ? "No quote requests yet today" : `${summary.todayStillNew} still in New`,
      className: "summary-card summary-today",
    },
    {
      key: "waiting",
      value: summary.waiting,
      label: "Waiting for reply",
      sub: summary.waiting === 0 ? "Nobody waiting over an hour" : "In New for over 1 hour",
      className: `summary-card summary-waiting${summary.waiting > 0 ? " summary-danger" : ""}`,
    },
    {
      key: "progress",
      value: summary.progress,
      label: "In progress",
      sub: "Contacted, not finished yet",
      className: "summary-card summary-progress",
    },
    {
      key: "week",
      value: summary.week,
      label: "Jobs done this week",
      sub: "Finished in the last 7 days",
      className: "summary-card summary-week",
    },
  ];

  const emptyText: Record<LeadStatus, string> = {
    New: "No new leads waiting. New quote requests will land here.",
    Contacted: "Nothing in progress right now.",
    "Job Done": "No finished jobs here yet.",
  };

  return (
    <section className="dash">
      <div className="dash-head">
        <div>
          <p className="eyebrow dark">Summit Air Heating &amp; Cooling · Denver, CO</p>
          <h1>Lead dashboard</h1>
          <p className="muted">
            Every quote request in one place, from first message to finished job.
            {storage === "memory-local-only" ? " Local preview storage, resets when the server restarts." : ""}
          </p>
        </div>
        <div className="dash-head-actions">
          <button className="btn btn-ghost" onClick={() => load()} type="button">Refresh</button>
          <button className="btn btn-ghost" onClick={logout} type="button">Sign out</button>
        </div>
      </div>

      {error ? <p className="form-error" role="alert">{error}</p> : null}

      <div className="summary-row" aria-label="Lead summary. Tap a card to filter the leads below.">
        {summaryCards.map((card) => {
          const isActive = focus === card.key;
          return (
            <button
              key={card.key}
              type="button"
              className={`${card.className}${isActive ? " summary-active" : ""}`}
              aria-pressed={isActive}
              aria-label={`${card.label}: ${card.value}. ${isActive ? "Filtering the leads below. Tap again to show all leads." : "Tap to filter the leads below."}`}
              onClick={() => setFocus(isActive ? null : card.key)}
            >
              <strong>{card.value}</strong>
              <span className="summary-label">{card.label}</span>
              <span className="summary-sub">{card.sub}</span>
              <span className="summary-filter-state" aria-hidden="true">
                {isActive ? "✓ Filtering" : "Tap to filter"}
              </span>
            </button>
          );
        })}
      </div>

      {focus ? (
        <p className="focus-chip-row" role="status">
          <span className="focus-chip">
            <span aria-hidden="true">✓</span> Filtering below: {focusLabels[focus]}
            <button type="button" onClick={() => setFocus(null)} aria-label="Clear filter and show all leads">
              Show all ×
            </button>
          </span>
        </p>
      ) : null}

      <div className="dash-workspace">
        <div className="pipeline" aria-label="Lead pipeline">
          {STATUSES.map((status) => {
            const columnLeads = visibleLeads.filter((l) => l.status === status);
            return (
              <section
                key={status}
                className={`pipeline-col pipeline-${statusClass(status)}${dragOver === status ? " pipeline-dragover" : ""}`}
                aria-label={`${status} leads, ${columnLeads.length}`}
                onDragOver={(e) => { e.preventDefault(); setDragOver(status); }}
                onDragLeave={() => setDragOver((c) => (c === status ? null : c))}
                onDrop={(e) => {
                  e.preventDefault();
                  setDragOver(null);
                  const lead = leads.find((l) => l.id === dragId);
                  setDragId(null);
                  if (lead) void moveLead(lead, status);
                }}
              >
                <header className="pipeline-col-head">
                  <span className={`pipeline-dot dot-${statusClass(status)}`} aria-hidden="true" />
                  <h2>{status}</h2>
                  <span className="pipeline-count">{columnLeads.length}</span>
                </header>
                <div className="pipeline-cards">
                  {columnLeads.length === 0 ? (
                    <p className="pipeline-empty">{focus ? "Nothing here in this view." : emptyText[status]}</p>
                  ) : null}
                  {columnLeads.map((lead) => {
                    const chip = urgencyChip(lead.urgency);
                    return (
                      <article
                        key={lead.id}
                        className={`lead-card${selected?.id === lead.id ? " lead-card-active" : ""}${dragId === lead.id ? " lead-card-dragging" : ""}${moveMenuFor === lead.id ? " lead-card-menu-open" : ""}`}
                        draggable
                        onDragStart={(e) => {
                          setDragId(lead.id);
                          e.dataTransfer.effectAllowed = "move";
                          e.dataTransfer.setData("text/plain", String(lead.id));
                        }}
                        onDragEnd={() => { setDragId(null); setDragOver(null); }}
                        onClick={() => openLead(lead.id)}
                      >
                        <div className="lead-card-top">
                          <button
                            type="button"
                            className="lead-card-name"
                            onClick={(e) => { e.stopPropagation(); openLead(lead.id); }}
                            aria-label={`Open lead from ${lead.name}`}
                          >
                            {lead.name}
                          </button>
                          <span className="lead-card-age" title={fmt(lead.createdAt)}>{relativeAge(lead.createdAt, now)}</span>
                        </div>
                        <p className="lead-card-meta">{lead.service} · {lead.area}</p>
                        <div className="lead-card-chips">
                          {selected?.id === lead.id ? (
                            <span className="chip chip-selected">✓ Selected</span>
                          ) : null}
                          <span className={chip.className}>{chip.label}</span>
                          {isWaiting(lead, now) ? (
                            <span className="chip chip-waiting">{waitingLabel(lead, now)}</span>
                          ) : null}
                          {lead.isSample ? <span className="chip chip-sample">Sample</span> : null}
                        </div>
                        <div className="lead-card-actions">
                          <button
                            type="button"
                            className={`move-btn${moveMenuFor === lead.id ? " move-btn-open" : ""}`}
                            aria-haspopup="menu"
                            aria-expanded={moveMenuFor === lead.id}
                            disabled={busy === `move-${lead.id}`}
                            onClick={(e) => {
                              e.stopPropagation();
                              setMoveMenuFor(moveMenuFor === lead.id ? null : lead.id);
                            }}
                          >
                            {busy === `move-${lead.id}` ? "Moving..." : "Move to..."}
                          </button>
                          {moveMenuFor === lead.id ? (
                            <div className="move-menu" role="menu" aria-label={`Move ${lead.name} to`}>
                              {STATUSES.filter((s) => s !== lead.status).map((s) => (
                                <button
                                  key={s}
                                  type="button"
                                  role="menuitem"
                                  onClick={(e) => { e.stopPropagation(); void moveLead(lead, s); }}
                                >
                                  {s}
                                </button>
                              ))}
                            </div>
                          ) : null}
                        </div>
                      </article>
                    );
                  })}
                </div>
              </section>
            );
          })}
        </div>

        {selected ? (
          <article
            className={`lead-detail${detailOpen ? " lead-detail-open" : ""}`}
            aria-label={`Lead details for ${selected.name}`}
          >
            <div className="lead-detail-head">
              <div>
                <h2>{selected.name}</h2>
                <p className="muted">
                  {selected.service} · {selected.area} · {relativeAge(selected.createdAt, now)}
                  {selected.isSample ? " · Sample lead" : ""}
                </p>
              </div>
              <span className={`badge badge-${statusClass(selected.status)}`}>{selected.status}</span>
              <button
                type="button"
                className="detail-close"
                onClick={() => setDetailOpen(false)}
                aria-label="Back to pipeline"
              >
                ← Back
              </button>
            </div>

            <div className="quick-actions" aria-label="Contact this customer">
              <a className="quick-btn quick-call" href={`tel:${selected.phone.replace(/[^\d+]/g, "")}`}>Call</a>
              <a className="quick-btn" href={`sms:${selected.phone.replace(/[^\d+]/g, "")}`}>Text</a>
              <a className="quick-btn" href={`mailto:${selected.email}`}>Email</a>
            </div>

            <div className="segmented" role="group" aria-label="Lead status">
              {STATUSES.map((s) => (
                <button
                  key={s}
                  type="button"
                  className={`segment segment-${statusClass(s)}${selected.status === s ? " segment-active" : ""}`}
                  aria-pressed={selected.status === s}
                  disabled={busy !== "" || selected.status === s}
                  onClick={() => void moveLead(selected, s)}
                >
                  {busy === `move-${selected.id}` && selected.status !== s ? "Saving..." : s}
                </button>
              ))}
            </div>
            <p className="muted small">Marking Job Done reveals the review request preview below.</p>

            <dl className="detail-grid">
              <div><dt>Phone</dt><dd><a href={`tel:${selected.phone.replace(/[^\d+]/g, "")}`}>{selected.phone}</a></dd></div>
              <div><dt>Email</dt><dd>{selected.email}</dd></div>
              <div><dt>Urgency</dt><dd>{selected.urgency}</dd></div>
              <div><dt>Auto-reply</dt><dd>{selected.autoReplyStatus === "sent" ? "Email sent" : selected.autoReplyStatus === "failed" ? "Generated, sending failed" : "Simulated, preview below"}</dd></div>
            </dl>
            {selected.message ? <p className="lead-message">“{selected.message}”</p> : null}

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
              These show exactly what the customer would receive. Nothing is really sent in this concept demo. In a live setup they connect to your real number and email.
              The Day 1 and Day 3 timeline is accelerated so you can preview it now.
            </p>
            <div className="sim-row">
              <button type="button" className="btn btn-ghost" disabled={busy !== ""} onClick={async () => { if (await runSimulation("missed_call", selected.id)) await load(); }}>
                {busy === "sim-missed_call" ? "Loading..." : "Missed-call text-back"}
              </button>
              <button type="button" className="btn btn-ghost" disabled={busy !== ""} onClick={async () => { if (await runSimulation("day1", selected.id)) await load(); }}>
                {busy === "sim-day1" ? "Loading..." : "Day 1 follow-up"}
              </button>
              <button type="button" className="btn btn-ghost" disabled={busy !== ""} onClick={async () => { if (await runSimulation("day3", selected.id)) await load(); }}>
                {busy === "sim-day3" ? "Loading..." : "Day 3 follow-up"}
              </button>
              <button
                type="button"
                className="btn btn-ghost"
                disabled={busy !== "" || selected.status !== "Job Done"}
                title={selected.status !== "Job Done" ? "Available after the job is marked Job Done" : undefined}
                onClick={async () => { if (await runSimulation("review", selected.id)) await load(); }}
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
                    <span className="muted" title={fmt(a.createdAt)}> · {relativeAge(a.createdAt, now)}</span>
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
      <p className="concept-disclosure dash-disclosure">
        Concept demo built by Farhan Mazhar. Your business, your branding, your data.
        Sample leads carry a small Sample mark, and message previews are simulations until connected live.
      </p>
    </section>
  );
}
