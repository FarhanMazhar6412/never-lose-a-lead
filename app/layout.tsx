import type { Metadata } from "next";
import Link from "next/link";
import { COMPANY } from "@/lib/messages";
import "./globals.css";

export const metadata: Metadata = {
  title: "Summit Air Heating & Cooling (Demo Company) | Never Lose a Lead",
  description:
    "Summit Air Heating & Cooling is a fictional demo HVAC company showing a quote, dashboard and follow-up system built by Farhan Mazhar. Demo only, no real services.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <div className="demo-banner">
          Demo Company. Summit Air is fictional and this site is a working system demo by Farhan Mazhar.
        </div>
        <header className="site-header">
          <Link href="/" className="brand" aria-label="Summit Air Heating and Cooling, demo company, home">
            <span className="brand-mark" aria-hidden="true">▲</span>
            <span>
              <strong>Summit Air</strong>
              <small>Heating &amp; Cooling · Demo Company</small>
            </span>
          </Link>
          <nav className="site-nav" aria-label="Main">
            <a href="/#services">Services</a>
            <a href="/#how-it-works">How it works</a>
            <Link href="/admin/login">Owner login</Link>
            <a className="btn btn-call" href={COMPANY.phoneHref}>Call {COMPANY.phoneDisplay}</a>
          </nav>
        </header>
        <main>{children}</main>
        <footer className="site-footer">
          <p><strong>Summit Air Heating &amp; Cooling</strong> is a fictional demo company. Phone number is a fictional 555 number.</p>
          <p>Never Lose a Lead demo system built by Farhan Mazhar. No real services, reviews or customers are shown.</p>
          <p><Link href="/admin/login">Owner dashboard demo login</Link></p>
        </footer>
        <div className="sticky-bar">
          <a className="btn btn-call" href={COMPANY.phoneHref}>Call now</a>
          <a className="btn btn-primary" href="/#quote">Get a quote</a>
        </div>
      </body>
    </html>
  );
}
