import QuoteForm from "@/components/QuoteForm";
import { COMPANY } from "@/lib/messages";

const services = [
  {
    icon: "❄",
    title: "AC repair",
    text: "No cold air, strange noises or a system that will not start. Tell us the symptoms and we will call you back with next steps.",
  },
  {
    icon: "♨",
    title: "Heating repair",
    text: "Furnace or heat pump trouble when you need heat most. Send the details once and the request lands straight in the owner dashboard.",
  },
  {
    icon: "✓",
    title: "Maintenance",
    text: "Seasonal tune-ups that keep your system ready. Pick a time that suits you and get a confirmation right away.",
  },
];

const steps = [
  { n: "1", title: "Customer asks for a quote", text: "A clear form on the website, or a tap to call from a phone. No digging around for contact details." },
  { n: "2", title: "Instant confirmation", text: "The customer gets an auto-reply straight away, so they know the request landed and do not call a competitor next." },
  { n: "3", title: "Owner sees every lead", text: "Name, number, job details and urgency appear in one dashboard. Nothing sits forgotten in an inbox." },
  { n: "4", title: "Follow-up that does not slip", text: "Missed-call text-back, Day 1 and Day 3 reminders, and a review request after the job. Shown as labelled simulations in this demo." },
];

export default function HomePage() {
  return (
    <>
      <section className="hero">
        <div className="hero-copy">
          <p className="eyebrow">Demo Company · Heating and cooling</p>
          <h1>Heating or cooling trouble? Get a quote without the phone tag.</h1>
          <p className="lede">
            Tell {COMPANY.shortName} what is wrong and we will call you back. Your request is confirmed
            instantly and tracked until the job is done, so it never gets lost.
          </p>
          <div className="hero-actions">
            <a className="btn btn-primary" href="#quote">Request a quote</a>
            <a className="btn btn-ghost-light" href={COMPANY.phoneHref}>Call {COMPANY.phoneDisplay}</a>
          </div>
          <ul className="hero-points">
            <li>Instant confirmation when you submit</li>
            <li>Every request tracked in one place</li>
            <li>Follow-up until the job is done</li>
          </ul>
        </div>
        <div id="quote" className="hero-form">
          <QuoteForm />
        </div>
      </section>

      <section id="services" className="section">
        <p className="eyebrow dark">Services</p>
        <h2>What we can help with</h2>
        <div className="cards">
          {services.map((s) => (
            <article className="card" key={s.title}>
              <div className="card-icon" aria-hidden="true">{s.icon}</div>
              <h3>{s.title}</h3>
              <p>{s.text}</p>
              <a href="#quote">Request this service →</a>
            </article>
          ))}
        </div>
      </section>

      <section id="how-it-works" className="section section-alt">
        <p className="eyebrow dark">The system behind the site</p>
        <h2>Never lose a lead</h2>
        <p className="section-lede">
          This demo shows the full loop a local service business needs. The website wins the enquiry,
          then the system makes sure someone follows up.
        </p>
        <div className="steps">
          {steps.map((s) => (
            <article className="step" key={s.n}>
              <span className="step-n" aria-hidden="true">{s.n}</span>
              <h3>{s.title}</h3>
              <p>{s.text}</p>
            </article>
          ))}
        </div>
        <div className="cta-band">
          <div>
            <h3>Try the owner side</h3>
            <p>Submit the quote form, then open the dashboard with the public demo login and watch your lead appear.</p>
          </div>
          <a className="btn btn-primary" href="/admin/login">Open the demo dashboard</a>
        </div>
      </section>
    </>
  );
}
