/**
 * Data layer for the Never Lose a Lead demo.
 * Production: Neon Postgres via pg when DATABASE_URL is set.
 * Local: in-memory seeded store, so the demo runs and tests fully
 * with zero external accounts. In-memory data resets on restart and
 * is local only. Live persistence requires Neon.
 */
import {
  SERVICES,
  URGENCIES,
  STATUSES,
  autoReplyEmail,
  missedCallText,
  followUpText,
  reviewRequestText,
  type LeadStatus,
} from "./messages";

export interface Lead {
  id: number;
  name: string;
  phone: string;
  email: string;
  service: string;
  area: string;
  urgency: string;
  message: string;
  status: LeadStatus;
  isSample: boolean;
  autoReplyStatus: "sent" | "simulated" | "failed";
  autoReplySubject: string;
  autoReplyBody: string;
  createdAt: string;
  updatedAt: string;
}

export interface Activity {
  id: number;
  leadId: number;
  type: string;
  title: string;
  detail: string;
  createdAt: string;
}

export interface LeadWithActivity extends Lead {
  activities: Activity[];
}

export interface LeadInput {
  name: string;
  phone: string;
  email: string;
  service: string;
  area: string;
  urgency: string;
  message: string;
}

export type SimulationType = "missed_call" | "day1" | "day3" | "review";

export function validateLeadInput(raw: unknown): { ok: true; value: LeadInput } | { ok: false; errors: Record<string, string> } {
  const b = (raw ?? {}) as Record<string, unknown>;
  const get = (k: string) => (typeof b[k] === "string" ? (b[k] as string).trim() : "");
  const value: LeadInput = {
    name: get("name"),
    phone: get("phone"),
    email: get("email"),
    service: get("service"),
    area: get("area"),
    urgency: get("urgency"),
    message: get("message"),
  };
  const errors: Record<string, string> = {};
  if (value.name.length < 2) errors.name = "Please enter your name.";
  if (value.phone.replace(/\D/g, "").length < 7) errors.phone = "Please enter a valid phone number.";
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.email)) errors.email = "Please enter a valid email address.";
  if (!(SERVICES as readonly string[]).includes(value.service)) errors.service = "Please choose a service.";
  if (value.area.length < 2) errors.area = "Please enter your town or area.";
  if (!(URGENCIES as readonly string[]).includes(value.urgency)) errors.urgency = "Please choose how urgent this is.";
  if (value.message.length > 1000) errors.message = "Please keep your message under 1000 characters.";
  return Object.keys(errors).length ? { ok: false, errors } : { ok: true, value };
}

/* -------- seed data (sample leads, small Sample mark in dashboard) -------- */

function seedLeads(): Array<Omit<Lead, "id">> {
  const now = Date.now();
  const mk = (
    minsAgo: number,
    name: string,
    phone: string,
    email: string,
    service: string,
    area: string,
    urgency: string,
    message: string,
    status: LeadStatus,
  ): Omit<Lead, "id"> => {
    const emailContent = autoReplyEmail({ name, service, area, urgency });
    const ts = new Date(now - minsAgo * 60000).toISOString();
    return {
      name, phone, email, service, area, urgency, message, status,
      isSample: true,
      autoReplyStatus: "simulated",
      autoReplySubject: emailContent.subject,
      autoReplyBody: emailContent.body,
      createdAt: ts,
      updatedAt: ts,
    };
  };
  return [
    mk(42, "Jordan Ellis", "(555) 010-4412", "jordan.ellis@example.com", "AC repair", "Aurora", "Emergency, no cooling or heating", "AC stopped blowing cold air this morning. The house is already warming up, so sooner is better.", "New"),
    mk(60 * 3, "Elena Torres", "(555) 010-6630", "elena.torres@example.com", "AC installation", "Centennial", "Planning ahead", "Our AC is 14 years old and struggling on hot afternoons. Thinking about replacing it before summer.", "New"),
    mk(60 * 5, "Priya Shah", "(555) 010-7781", "priya.shah@example.com", "Maintenance plan", "Lakewood", "Planning ahead", "Want a seasonal tune-up before summer, and interested in the maintenance plan if it saves the hassle.", "Contacted"),
    mk(60 * 30, "David Kim", "(555) 010-3157", "david.kim@example.com", "Furnace tune-up", "Westminster", "Soon, within a few days", "Furnace has not been serviced in two years. No problems yet, just want it checked before winter.", "Contacted"),
    mk(60 * 26, "Marcus Reed", "(555) 010-9024", "marcus.reed@example.com", "Heating repair", "Arvada", "Soon, within a few days", "Furnace makes a rattling noise at startup, then settles down. Heat still works for now.", "Job Done"),
    mk(60 * 24 * 4, "Sarah Mitchell", "(555) 010-5548", "sarah.mitchell@example.com", "New system quote", "Littleton", "Planning ahead", "Comparing repair versus replace on a 16 year old system. Would like both options priced.", "Job Done"),
  ];
}

function seedActivities(lead: Lead): Array<Omit<Activity, "id">> {
  const base: Array<Omit<Activity, "id">> = [
    { leadId: lead.id, type: "quote_received", title: "Quote request received", detail: `${lead.service} request from ${lead.area}.`, createdAt: lead.createdAt },
    { leadId: lead.id, type: "auto_reply", title: "Auto-reply generated (simulated, not sent)", detail: `Subject: ${lead.autoReplySubject}`, createdAt: lead.createdAt },
  ];
  if (lead.status !== "New") {
    base.push({ leadId: lead.id, type: "status", title: `Status changed to ${lead.status}`, detail: "Updated by the owner in the dashboard.", createdAt: lead.updatedAt });
  }
  if (lead.status === "Job Done") {
    base.push({ leadId: lead.id, type: "review", title: "Review request ready (simulation)", detail: reviewRequestText(lead), createdAt: lead.updatedAt });
  }
  return base;
}

/* ---------------- in-memory store (local fallback) ---------------- */

interface MemoryStore { leads: Lead[]; activities: Activity[]; nextLeadId: number; nextActivityId: number }
declare global {
  // eslint-disable-next-line no-var
  var __summitMemory: MemoryStore | undefined;
  // eslint-disable-next-line no-var
  var __summitPgReady: Promise<unknown> | undefined;
}

function memory(): MemoryStore {
  if (!globalThis.__summitMemory) {
    const leads: Lead[] = seedLeads().map((l, i) => ({ ...l, id: i + 1 }));
    const activities: Activity[] = [];
    let aid = 1;
    for (const lead of leads) for (const a of seedActivities(lead)) activities.push({ ...a, id: aid++ });
    globalThis.__summitMemory = { leads, activities, nextLeadId: leads.length + 1, nextActivityId: aid };
  }
  return globalThis.__summitMemory;
}

/* ---------------- Postgres store (Neon in production) ---------------- */

type Row = Record<string, unknown>;
async function pgQuery(sql: string, params: unknown[] = []): Promise<Row[]> {
  if (!globalThis.__summitPgReady) {
    globalThis.__summitPgReady = (async () => {
      const { Pool } = await import("pg");
      const url = process.env.DATABASE_URL!.trim();
      const pool = new Pool({
        connectionString: url,
        ssl: url.includes("localhost") ? undefined : { rejectUnauthorized: false },
        max: 5,
      });
      (globalThis as Record<string, unknown>).__summitPool = pool;
      await pool.query(`
        CREATE TABLE IF NOT EXISTS leads (
          id SERIAL PRIMARY KEY,
          name TEXT NOT NULL, phone TEXT NOT NULL, email TEXT NOT NULL,
          service TEXT NOT NULL, area TEXT NOT NULL, urgency TEXT NOT NULL,
          message TEXT NOT NULL DEFAULT '',
          status TEXT NOT NULL DEFAULT 'New' CHECK (status IN ('New','Contacted','Job Done')),
          is_sample BOOLEAN NOT NULL DEFAULT false,
          auto_reply_status TEXT NOT NULL DEFAULT 'simulated',
          auto_reply_subject TEXT NOT NULL DEFAULT '',
          auto_reply_body TEXT NOT NULL DEFAULT '',
          created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
          updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
        );
        CREATE TABLE IF NOT EXISTS activity_log (
          id SERIAL PRIMARY KEY,
          lead_id INT NOT NULL REFERENCES leads(id) ON DELETE CASCADE,
          type TEXT NOT NULL, title TEXT NOT NULL, detail TEXT NOT NULL DEFAULT '',
          created_at TIMESTAMPTZ NOT NULL DEFAULT now()
        );
      `);
      // Concept-demo refresh: older deployments seeded sample leads with
      // "(sample)" in the name. Rename those rows to the realistic sample
      // identities. Only is_sample rows are touched, never real enquiries.
      const legacySampleEmails: Record<string, string> = {
        "jordan.sample@example.com": "jordan.ellis@example.com",
        "priya.sample@example.com": "priya.shah@example.com",
        "marcus.sample@example.com": "marcus.reed@example.com",
      };
      const seeds = seedLeads();
      for (const [oldEmail, newEmail] of Object.entries(legacySampleEmails)) {
        const s = seeds.find((x) => x.email === newEmail);
        if (!s) continue;
        await pool.query(
          `UPDATE leads SET name=$1, email=$2, service=$3, area=$4, message=$5,
             auto_reply_subject=$6, auto_reply_body=$7
           WHERE is_sample=true AND email=$8`,
          [s.name, s.email, s.service, s.area, s.message, s.autoReplySubject, s.autoReplyBody, oldEmail],
        );
      }
      // Insert any missing sample leads (fresh installs get all of them,
      // existing installs gain the newer ones). Matched by email so a
      // sample lead the owner already moved keeps its current status.
      {
        for (const s of seeds) {
          const existing = await pool.query(
            "SELECT id FROM leads WHERE is_sample=true AND email=$1", [s.email],
          );
          if (Number(existing.rows.length) > 0) continue;
          const inserted = await pool.query(
            `INSERT INTO leads (name,phone,email,service,area,urgency,message,status,is_sample,auto_reply_status,auto_reply_subject,auto_reply_body,created_at,updated_at)
             VALUES ($1,$2,$3,$4,$5,$6,$7,$8,true,'simulated',$9,$10,$11,$11) RETURNING id`,
            [s.name, s.phone, s.email, s.service, s.area, s.urgency, s.message, s.status, s.autoReplySubject, s.autoReplyBody, s.createdAt],
          );
          const lead: Lead = { ...s, id: Number(inserted.rows[0].id) };
          for (const a of seedActivities(lead)) {
            await pool.query(
              "INSERT INTO activity_log (lead_id,type,title,detail,created_at) VALUES ($1,$2,$3,$4,$5)",
              [a.leadId, a.type, a.title, a.detail, a.createdAt],
            );
          }
        }
      }
      return pool;
    })();
  }
  const pool = (await globalThis.__summitPgReady) as { query: (s: string, p: unknown[]) => Promise<{ rows: Row[] }> };
  return (await pool.query(sql, params)).rows;
}

function usePg(): boolean {
  return Boolean(process.env.DATABASE_URL?.trim());
}

function rowToLead(r: Row): Lead {
  return {
    id: Number(r.id), name: String(r.name), phone: String(r.phone), email: String(r.email),
    service: String(r.service), area: String(r.area), urgency: String(r.urgency),
    message: String(r.message ?? ""), status: String(r.status) as LeadStatus,
    isSample: Boolean(r.is_sample),
    autoReplyStatus: String(r.auto_reply_status) as Lead["autoReplyStatus"],
    autoReplySubject: String(r.auto_reply_subject ?? ""), autoReplyBody: String(r.auto_reply_body ?? ""),
    createdAt: new Date(r.created_at as string).toISOString(),
    updatedAt: new Date(r.updated_at as string).toISOString(),
  };
}
function rowToActivity(r: Row): Activity {
  return {
    id: Number(r.id), leadId: Number(r.lead_id), type: String(r.type),
    title: String(r.title), detail: String(r.detail ?? ""),
    createdAt: new Date(r.created_at as string).toISOString(),
  };
}

/* ---------------- email (optional Resend free tier) ---------------- */

async function trySendAutoReply(to: string, subject: string, body: string): Promise<{ status: Lead["autoReplyStatus"]; detail: string }> {
  const key = process.env.RESEND_API_KEY?.trim();
  const from = process.env.EMAIL_FROM?.trim();
  if (!key || !from) {
    return { status: "simulated", detail: "Email preview saved in the dashboard. No real email was sent because Resend is not configured in this demo." };
  }
  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
      body: JSON.stringify({ from, to: [to], subject, text: body }),
    });
    if (!res.ok) return { status: "failed", detail: `Resend returned HTTP ${res.status}. The email preview is saved in the dashboard.` };
    return { status: "sent", detail: "Auto-reply email sent via Resend." };
  } catch {
    return { status: "failed", detail: "Email sending failed. The email preview is saved in the dashboard." };
  }
}

/* ---------------- public operations ---------------- */

export async function listLeads(): Promise<LeadWithActivity[]> {
  if (usePg()) {
    const leads = (await pgQuery("SELECT * FROM leads ORDER BY created_at DESC")).map(rowToLead);
    const acts = (await pgQuery("SELECT * FROM activity_log ORDER BY created_at ASC, id ASC")).map(rowToActivity);
    return leads.map((l) => ({ ...l, activities: acts.filter((a) => a.leadId === l.id) }));
  }
  const m = memory();
  return [...m.leads]
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
    .map((l) => ({ ...l, activities: m.activities.filter((a) => a.leadId === l.id) }));
}

async function getLead(id: number): Promise<Lead | null> {
  if (usePg()) {
    const rows = await pgQuery("SELECT * FROM leads WHERE id=$1", [id]);
    return rows[0] ? rowToLead(rows[0]) : null;
  }
  return memory().leads.find((l) => l.id === id) ?? null;
}

async function addActivity(leadId: number, type: string, title: string, detail: string): Promise<Activity> {
  const now = new Date().toISOString();
  if (usePg()) {
    const rows = await pgQuery(
      "INSERT INTO activity_log (lead_id,type,title,detail) VALUES ($1,$2,$3,$4) RETURNING *",
      [leadId, type, title, detail],
    );
    return rowToActivity(rows[0]);
  }
  const m = memory();
  const activity: Activity = { id: m.nextActivityId++, leadId, type, title, detail, createdAt: now };
  m.activities.push(activity);
  return activity;
}

export async function createLead(input: LeadInput): Promise<Lead> {
  const emailContent = autoReplyEmail(input);
  const send = await trySendAutoReply(input.email, emailContent.subject, emailContent.body);
  const now = new Date().toISOString();
  let lead: Lead;
  if (usePg()) {
    const rows = await pgQuery(
      `INSERT INTO leads (name,phone,email,service,area,urgency,message,status,is_sample,auto_reply_status,auto_reply_subject,auto_reply_body)
       VALUES ($1,$2,$3,$4,$5,$6,$7,'New',false,$8,$9,$10) RETURNING *`,
      [input.name, input.phone, input.email, input.service, input.area, input.urgency, input.message, send.status, emailContent.subject, emailContent.body],
    );
    lead = rowToLead(rows[0]);
  } else {
    const m = memory();
    lead = {
      id: m.nextLeadId++, ...input, status: "New", isSample: false,
      autoReplyStatus: send.status, autoReplySubject: emailContent.subject,
      autoReplyBody: emailContent.body, createdAt: now, updatedAt: now,
    };
    m.leads.push(lead);
  }
  await addActivity(lead.id, "quote_received", "Quote request received", `${lead.service} request from ${lead.area}. Urgency: ${lead.urgency}.`);
  const title =
    send.status === "sent" ? "Auto-reply email sent" :
    send.status === "failed" ? "Auto-reply generated, sending failed" :
    "Auto-reply generated (simulated, not sent)";
  await addActivity(lead.id, "auto_reply", title, `${send.detail} Subject: ${emailContent.subject}`);
  return lead;
}

export async function updateLeadStatus(id: number, status: unknown): Promise<Lead | null> {
  if (typeof status !== "string" || !(STATUSES as string[]).includes(status)) {
    throw new Error("Invalid status");
  }
  const existing = await getLead(id);
  if (!existing) return null;
  const previousStatus = existing.status;
  let lead: Lead;
  if (usePg()) {
    const rows = await pgQuery("UPDATE leads SET status=$1, updated_at=now() WHERE id=$2 RETURNING *", [status, id]);
    lead = rowToLead(rows[0]);
  } else {
    const m = memory();
    const found = m.leads.find((l) => l.id === id)!;
    found.status = status as LeadStatus;
    found.updatedAt = new Date().toISOString();
    lead = { ...found };
  }
  if (previousStatus !== status) {
    await addActivity(id, "status", `Status changed to ${status}`, `Moved from ${previousStatus} to ${status} by the owner.`);
    if (status === "Job Done") {
      await addActivity(id, "review", "Review request ready (simulation)", reviewRequestText(lead));
    }
  }
  return lead;
}

export async function runSimulation(id: number, type: unknown) {
  const lead = await getLead(id);
  if (!lead) return null;
  const types: SimulationType[] = ["missed_call", "day1", "day3", "review"];
  if (typeof type !== "string" || !(types as string[]).includes(type)) throw new Error("Invalid simulation type");
  const t = type as SimulationType;
  if (t === "review" && lead.status !== "Job Done") throw new Error("Review request is available after the job is marked Job Done");

  const previews: Record<SimulationType, { label: string; channel: string; note: string; body: string; logTitle: string }> = {
    missed_call: {
      label: "Missed-call text-back",
      channel: "Text message preview",
      note: "Simulation - no real SMS sent",
      body: missedCallText(lead),
      logTitle: "Missed-call text-back simulated",
    },
    day1: {
      label: "Day 1 follow-up",
      channel: "Text message preview, sent 1 day after the quote request in a live system",
      note: "Simulation - no real message sent. Timeline accelerated for the demo.",
      body: followUpText(lead, 1),
      logTitle: "Day 1 follow-up simulated",
    },
    day3: {
      label: "Day 3 follow-up",
      channel: "Text message preview, sent 3 days after the quote request in a live system",
      note: "Simulation - no real message sent. Timeline accelerated for the demo.",
      body: followUpText(lead, 3),
      logTitle: "Day 3 follow-up simulated",
    },
    review: {
      label: "Review request",
      channel: "Text message preview, sent after the job is done in a live system",
      note: "Simulation - no real message sent",
      body: reviewRequestText(lead),
      logTitle: "Review request simulated",
    },
  };
  const preview = previews[t];
  const activity = await addActivity(id, `simulation_${t}`, preview.logTitle, preview.body);
  return { type: t, ...preview, simulated: true, activity };
}
