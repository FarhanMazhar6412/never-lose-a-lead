import QuoteForm from "@/components/QuoteForm";
import { COMPANY } from "@/lib/messages";

function Icon({ d }: { d: string }) {
  return (
    <svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={d} />
    </svg>
  );
}

const services = [
  {
    icon: "M12 3v18M5 6l14 12M19 6L5 18M12 3l-2 3m2-3 2 3M12 21l-2-3m2 3 2-3",
    title: "AC repair",
    text: "Warm air, weak airflow, strange noises or a system that will not start. Tell us the symptoms and we will call you back with the next steps and clear options.",
  },
  {
    icon: "M4 20V9l8-5 8 5v11M9 20v-6h6v6",
    title: "AC installation",
    text: "Replacing an aging system? We size the new unit for your home, explain the choices in plain language and confirm the full price before any work begins.",
  },
  {
    icon: "M12 3c1 3-3 4.5-3 7a3 3 0 0 0 6 0c0-1-.5-2-1-3 2 1 3.5 3 3.5 5.5A5.5 5.5 0 0 1 12 18a5.5 5.5 0 0 1-5.5-5.5C6.5 8 11 6.5 12 3z",
    title: "Heating repair",
    text: "Furnace or heat pump trouble when you need heat most. Send the details once and your request is confirmed instantly, then tracked until the job is done.",
  },
  {
    icon: "M14.7 6.3a4 4 0 0 0-5.4 5L4 16.6V20h3.4l5.3-5.3a4 4 0 0 0 5-5.4l-2.6 2.6-2.1-.5-.5-2.1 2.2-2z",
    title: "Furnace tune-up",
    text: "A seasonal check of filters, ignition, airflow and safety controls, so small issues are caught before the first cold night finds them for you.",
  },
  {
    icon: "M12 3l7 3v5c0 5-3 8-7 10-4-2-7-5-7-10V6l7-3zM9 12l2 2 4-4",
    title: "Maintenance plans",
    text: "Scheduled spring and fall visits that keep your system ready. We remind you when a visit is due, so it never slips through the cracks.",
  },
  {
    icon: "M4 19V5m0 14h16M8 15l3-4 3 2 4-6",
    title: "New system quote",
    text: "Not sure whether to repair or replace? Request a quote and we will walk through both options, with the numbers, before you decide anything.",
  },
];

const promises = [
  { title: "Price agreed before work starts", text: "You hear the options and approve the price first. No surprises added at the end." },
  { title: "Your request is confirmed instantly", text: "Submit the form and confirmation lands right away, so you are never left wondering." },
  { title: "Every request tracked to the finish", text: "Your job sits in the owner dashboard from first message to finished work. Nothing gets forgotten." },
  { title: "Follow-up that does not slip", text: "A missed call gets a text back, and a quiet quote gets a polite reminder. You stay in the loop." },
];

const steps = [
  { n: "1", title: "Customer asks for a quote", text: "A clear form on the website, or a tap to call from a phone. No digging around for contact details." },
  { n: "2", title: "Instant confirmation", text: "The customer gets an auto-reply straight away, so they know the request landed and do not call a competitor next." },
  { n: "3", title: "Owner sees every lead", text: "Name, number, job details and urgency appear in one dashboard. Nothing sits forgotten in an inbox." },
  { n: "4", title: "Follow-up until the job is done", text: "Missed-call text-back, Day 1 and Day 3 reminders, then a review request after the work. In this concept demo those messages are shown as labelled previews." },
];

const areas = [
  "Denver", "Aurora", "Lakewood", "Arvada", "Westminster", "Thornton",
  "Centennial", "Littleton", "Parker", "Highlands Ranch", "Englewood", "Wheat Ridge",
];

const faqs = [
  {
    q: "How fast will I hear back after I request a quote?",
    a: "Your confirmation is instant, the moment you submit. A member of the team then calls during opening hours to confirm the details and book a time that works for you.",
  },
  {
    q: "Do I know the price before work begins?",
    a: "Yes. We explain the options and confirm the price with you first. Work only starts once you have approved it.",
  },
  {
    q: "What if I call and nobody answers?",
    a: "Leave the details through the quote form instead, or expect a text back. Every request, call or form, ends up tracked in the same dashboard so it is not lost.",
  },
  {
    q: "Which areas do you cover?",
    a: "The Denver metro, including Aurora, Lakewood, Arvada, Westminster, Thornton, Centennial, Littleton, Parker and Highlands Ranch. Not sure about your street? Ask in the quote form.",
  },
  {
    q: "I already have a website. Can this system connect to it?",
    a: "Yes. The quote page and owner dashboard can sit on your own domain, or your existing form can feed straight into the dashboard. Your current website stays exactly as it is.",
  },
];

export default function HomePage() {
  return (
    <>
      <section className="hero">
        <div className="hero-copy">
          <p className="eyebrow">Denver metro heating &amp; cooling</p>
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
            <li>Price agreed before work starts</li>
            <li>Serving the Denver metro, Mon to Sat</li>
          </ul>
        </div>
        <div id="quote" className="hero-form">
          <QuoteForm />
        </div>
      </section>

      <section className="trust-strip" aria-label="How every request is handled">
        <span>Instant confirmation</span>
        <span aria-hidden="true">·</span>
        <span>Tracked in the owner dashboard</span>
        <span aria-hidden="true">·</span>
        <span>Missed-call text-back</span>
        <span aria-hidden="true">·</span>
        <span>Follow-up reminders</span>
        <span aria-hidden="true">·</span>
        <span>Review request after the job</span>
      </section>

      <section id="services" className="section">
        <p className="eyebrow dark">Services</p>
        <h2>What we can help with</h2>
        <p className="section-lede">
          Repairs, replacements and seasonal care for homes across the Denver metro.
          Ask about today&apos;s open slots when you request your quote.
        </p>
        <div className="cards">
          {services.map((s) => (
            <article className="card" key={s.title}>
              <div className="card-icon" aria-hidden="true"><Icon d={s.icon} /></div>
              <h3>{s.title}</h3>
              <p>{s.text}</p>
              <a href="#quote">Request this service →</a>
            </article>
          ))}
        </div>
      </section>

      <section className="section section-alt">
        <p className="eyebrow dark">Why homeowners call Summit Air</p>
        <h2>Clear answers, tracked requests, no phone tag</h2>
        <div className="cards why-grid">
          {promises.map((p) => (
            <article className="card" key={p.title}>
              <h3>{p.title}</h3>
              <p>{p.text}</p>
            </article>
          ))}
        </div>
      </section>

      <section id="service-area" className="section">
        <p className="eyebrow dark">Service area</p>
        <h2>Proudly serving the Denver metro</h2>
        <p className="section-lede">
          Based in Denver and on the road across the metro every week. If your town is
          nearby and not listed, ask in the quote form and we will tell you straight.
        </p>
        <ul className="area-chips">
          {areas.map((a) => <li key={a}>{a}</li>)}
        </ul>
        <p className="muted">
          Opening hours: Monday to Friday, 7:00 am to 7:00 pm. Saturday, 8:00 am to 4:00 pm.
          Quote requests can be sent online any time.
        </p>
      </section>

      <section id="how-it-works" className="section section-alt">
        <p className="eyebrow dark">The system behind the site</p>
        <h2>Never lose a lead</h2>
        <p className="section-lede">
          This is the full loop a local service business needs. The website wins the enquiry,
          then the system makes sure someone follows up, every time.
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
            <h3>See the owner side</h3>
            <p>Submit the quote form, then open the owner dashboard and watch your lead appear, ready to track.</p>
          </div>
          <a className="btn btn-primary" href="/admin/login">Open the owner dashboard</a>
        </div>
      </section>

      <section id="faq" className="section">
        <p className="eyebrow dark">Questions</p>
        <h2>Before you ask</h2>
        <div className="faq-list">
          {faqs.map((f) => (
            <details className="faq-item" key={f.q}>
              <summary>{f.q}</summary>
              <p>{f.a}</p>
            </details>
          ))}
        </div>
      </section>
    </>
  );
}
