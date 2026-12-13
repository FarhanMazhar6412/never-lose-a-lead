"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";

export default function LoginForm({ demoEmail, demoPassword }: { demoEmail: string; demoPassword: string }) {
  const router = useRouter();
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setBusy(true);
    setError("");
    const fd = new FormData(e.currentTarget);
    const res = await fetch("/api/admin/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: fd.get("email"), password: fd.get("password") }),
    });
    setBusy(false);
    if (!res.ok) {
      const data = await res.json().catch(() => ({}));
      setError(data.error ?? "Could not sign in. Please try again.");
      return;
    }
    router.push("/admin");
    router.refresh();
  }

  return (
    <form className="form-card login-card" onSubmit={onSubmit} aria-label="Owner dashboard login">
      <h1>Owner dashboard</h1>
      <p className="form-sub">Summit Air Heating &amp; Cooling · Denver, CO</p>
      <div className="demo-login-box">
        <strong>Concept demo login</strong>
        <span>Email: {demoEmail}</span>
        <span>Password: {demoPassword}</span>
        <span className="muted">Shown on purpose so you can test the full system. Sample leads are marked in the dashboard.</span>
      </div>
      {error ? <p className="form-error" role="alert">{error}</p> : null}
      <label>
        Email
        <input name="email" type="email" autoComplete="username" required defaultValue={demoEmail} />
      </label>
      <label>
        Password
        <input name="password" type="password" autoComplete="current-password" required defaultValue={demoPassword} />
      </label>
      <button className="btn btn-primary btn-block" type="submit" disabled={busy}>
        {busy ? "Signing in..." : "Sign in to dashboard"}
      </button>
      <p className="concept-disclosure">
        Concept demo built by Farhan Mazhar. Your business, your branding, your data.
      </p>
    </form>
  );
}
