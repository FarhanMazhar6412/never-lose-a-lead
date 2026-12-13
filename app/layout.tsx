import type { Metadata } from "next";
import Link from "next/link";
import { COMPANY } from "@/lib/messages";
import "./globals.css";

export const metadata: Metadata = {
  title: "Summit Air Heating & Cooling | Denver Metro HVAC",
  description:
    "Heating and cooling service across the Denver metro. Request a quote online and get an instant confirmation. Concept demo built by Farhan Mazhar.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <header className="site-header">
          <Link href="/" className="brand" aria-label="Summit Air Heating and Cooling, home">
            <span className="brand-mark" aria-hidden="true">▲</span>
            <span>
              <strong>Summit Air</strong>
              <small>Heating &amp; Cooling · Denver, CO</small>
            </span>
          </Link>
          <nav className="site-nav" aria-label="Main">
            <a href="/#services">Services</a>
            <a href="/#service-area">Service area</a>
            <a href="/#how-it-works">How it works</a>
            <a href="/#faq">FAQ</a>
            <Link href="/admin/login">Owner login</Link>
            <a className="btn btn-call" href={COMPANY.phoneHref}>Call {COMPANY.phoneDisplay}</a>
          </nav>
        </header>
        <main>{children}</main>
        <footer className="site-footer">
          <div className="footer-grid">
            <div>
              <p className="footer-brand"><strong>Summit Air Heating &amp; Cooling</strong></p>
              <p>Heating and cooling service across the Denver metro.</p>
              <p><a href={COMPANY.phoneHref}>{COMPANY.phoneDisplay}</a></p>
            </div>
            <div>
              <p className="footer-head">Services</p>
              <ul className="footer-list">
                <li><a href="/#services">AC repair and installation</a></li>
                <li><a href="/#services">Heating repair</a></li>
                <li><a href="/#services">Furnace tune-ups</a></li>
                <li><a href="/#services">Maintenance plans</a></li>
              </ul>
            </div>
            <div>
              <p className="footer-head">Hours</p>
              <ul className="footer-list">
                <li>Mon to Fri · 7:00 am to 7:00 pm</li>
                <li>Saturday · 8:00 am to 4:00 pm</li>
                <li>Sunday · Quote requests online</li>
              </ul>
            </div>
            <div>
              <p className="footer-head">For the owner</p>
              <ul className="footer-list">
                <li><Link href="/admin/login">Owner dashboard login</Link></li>
                <li><a href="/#how-it-works">How the lead system works</a></li>
              </ul>
            </div>
          </div>
          <p className="concept-disclosure">
            Concept demo built by Farhan Mazhar. Your business, your branding, your data.
            Summit Air is a concept company and the phone number is a fictional 555 number.
          </p>
        </footer>
        <div className="sticky-bar">
          <a className="btn btn-call" href={COMPANY.phoneHref}>Call now</a>
          <a className="btn btn-primary" href="/#quote">Get a quote</a>
        </div>
      </body>
    </html>
  );
}
