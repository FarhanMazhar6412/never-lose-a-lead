"use client";
import { useState } from "react";
import { COMPANY, SERVICES, URGENCIES } from "@/lib/messages";

type Errors = Record<string, string>;

export default function QuoteForm() {
  const [errors, setErrors] = useState<Errors>({});
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState<null | { name: string; service: string; autoReplyStatus: string }>(null);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setBusy(true);
    setErrors({});
    const fd = new FormData(e.currentTarget);
    const payload = Object.fromEntries(["name", "phone", "email", "service", "area", "urgency", "message"].map((k) => [k, String(fd.get(k) ?? "")]));
    try {
      const res = await fetch("/api/leads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setErrors(data.errors ?? { form: "Something went wrong. Please try again or call us." });
        return;
      }
      setDone({ name: data.name, service: data.service, autoReplyStatus: data.autoReplyStatus });
    } catch {
      setErrors({ form: "Something went wrong. Please try again or call us." });
    } finally {
      setBusy(false);
    }
  }

  if (done) {
    const first = done.name.trim().split(/\s+/)[0];
    return (
      <div className="form-card confirmation" role="status">
        <div className="check" aria-hidden="true">✓</div>
        <h2>Thanks, {first}. Your request is in.</h2>
        <p>
          We received your {done.service.toLowerCase()} request and saved it in the owner dashboard.
          A member of the team will call you shortly to confirm the details.
        </p>
        {done.autoReplyStatus === "sent" ? (
          <p className="demo-note">A confirmation email was sent to your inbox.</p>
        ) : (
          <p className="demo-note">
            Concept demo note: the auto-reply email was generated and saved as a preview in the owner dashboard.
            No real email was sent. In a live setup it goes to the customer instantly.
          </p>
        )}
        <p>Need help sooner? <a href={COMPANY.phoneHref}>Call {COMPANY.phoneDisplay}</a></p>
        <a className="btn btn-ghost" href="/admin/login">See it in the owner dashboard</a>
      </div>
    );
  }

  const field = (name: string) =>
    errors[name] ? <span className="field-error" id={`err-${name}`}>{errors[name]}</span> : null;
  const described = (name: string) => (errors[name] ? `err-${name}` : undefined);

  return (
    <form className="form-card" onSubmit={onSubmit} noValidate aria-label="Request a quote">
      <h2>Request your quote</h2>
      <p className="form-sub">Tell us what you need. It takes under a minute.</p>
      {errors.form ? <p className="form-error" role="alert">{errors.form}</p> : null}
      <div className="grid-2">
        <label>
          Your name
          <input name="name" autoComplete="name" required aria-describedby={described("name")} placeholder="Alex Morgan" />
          {field("name")}
        </label>
        <label>
          Phone
          <input name="phone" type="tel" autoComplete="tel" required aria-describedby={described("phone")} placeholder="(555) 010-1234" />
          {field("phone")}
        </label>
      </div>
      <label>
        Email
        <input name="email" type="email" autoComplete="email" required aria-describedby={described("email")} placeholder="you@example.com" />
        {field("email")}
      </label>
      <div className="grid-2">
        <label>
          Service needed
          <select name="service" required defaultValue="" aria-describedby={described("service")}>
            <option value="" disabled>Choose a service</option>
            {SERVICES.map((s) => <option key={s} value={s}>{s}</option>)}
          </select>
          {field("service")}
        </label>
        <label>
          Town or area
          <input name="area" autoComplete="address-level2" required aria-describedby={described("area")} placeholder="Aurora" />
          {field("area")}
        </label>
      </div>
      <label>
        How urgent is it?
        <select name="urgency" required defaultValue="" aria-describedby={described("urgency")}>
          <option value="" disabled>Choose one</option>
          {URGENCIES.map((u) => <option key={u} value={u}>{u}</option>)}
        </select>
        {field("urgency")}
      </label>
      <label>
        Anything we should know? <span className="optional">(optional)</span>
        <textarea name="message" rows={3} maxLength={1000} placeholder="For example, the AC runs but the air is not cold." />
      </label>
      <button className="btn btn-primary btn-block" type="submit" disabled={busy}>
        {busy ? "Sending your request..." : "Get my quote"}
      </button>
      <p className="form-fine">Concept demo. Please do not enter real personal details.</p>
    </form>
  );
}
