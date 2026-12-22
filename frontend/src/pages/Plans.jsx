import { useState } from "react";
import { BarChart3, Check, QrCode, Utensils } from "lucide-react";
import PublicHeader from "../components/PublicHeader";
import "./home-page.css";

const plans = [
  {
    name: "Basic",
    icon: QrCode,
    description: "Give guests a digital menu they can open from the table.",
    features: ["Digital menu", "Printable restaurant QR code"],
  },
  {
    name: "Smart Ordering",
    icon: Utensils,
    featured: true,
    description: "Let guests order from their phone and discover add-ons.",
    features: ["Everything in Basic", "Table ordering", "Live kitchen orders", "AI add-on suggestions"],
  },
  {
    name: "Operations",
    icon: BarChart3,
    description: "See what sold and keep track of what’s in stock.",
    features: ["Everything in Smart Ordering", "Sales reporting · Coming soon", "Inventory tracking · Coming soon"],
  },
];

const contactEmail = import.meta.env.VITE_RESTAURANT_CONTACT_EMAIL?.trim();
export default function Plans() {
  const [selectedPlan, setSelectedPlan] = useState("I’m not sure yet");

  function openRequestEmail(event) {
    event.preventDefault();
    if (!contactEmail) return;

    const form = new FormData(event.currentTarget);
    const subject = `QuickBite access request — ${selectedPlan}`;
    const body = [
      `Restaurant: ${form.get("restaurantName")}`,
      `City: ${form.get("city")}`,
      `Contact email: ${form.get("email")}`,
      `Plan: ${selectedPlan}`,
    ].join("\n");

    window.location.href =
      `mailto:${contactEmail}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  }

  return (
    <div className="qb-public qb-plans">
      <PublicHeader />
      <main>
        <section className="qb-wrap qb-plan-overview" aria-labelledby="qb-plans-title">
          <div className="qb-plans-intro">
            <h1 id="qb-plans-title">QuickBite for restaurants</h1>
            <p>Choose a plan and request an invitation to get started.</p>
          </div>
          <div className="qb-plan-grid">
            {plans.map(({ name, description, features, featured, icon: Icon }) => (
              <article key={name} className="qb-plan-card" data-featured={featured}>
                <span className="qb-plan-icon"><Icon size={25} aria-hidden="true" /></span>
                <h2>{name}</h2>
                <p>{description}</p>
                <ul>
                  {features.map((feature) => <li key={feature}><Check size={17} aria-hidden="true" />{feature}</li>)}
                </ul>
                <a href="#request-access" onClick={() => setSelectedPlan(name)} className="qb-button qb-outline">
                  Request {name}
                </a>
              </article>
            ))}
          </div>
        </section>
        <section id="request-access" className="qb-request" aria-labelledby="qb-request-title">
          <div className="qb-wrap qb-request-inner">
            <div>
              <h2 id="qb-request-title">Request access</h2>
              <p>Restaurant registration is by invitation.</p>
            </div>
            <form onSubmit={openRequestEmail} className="qb-request-form">
              <label>Restaurant name<input name="restaurantName" autoComplete="organization" required /></label>
              <label>City<input name="city" autoComplete="address-level2" required /></label>
              <label>Contact email<input name="email" type="email" autoComplete="email" required /></label>
              <label>Plan
                <select value={selectedPlan} onChange={(event) => setSelectedPlan(event.target.value)}>
                  <option>I’m not sure yet</option>
                  {plans.map(({ name }) => <option key={name}>{name}</option>)}
                </select>
              </label>
              {contactEmail ? (
                <button type="submit" className="qb-button qb-primary">Open email app</button>
              ) : (
                <p className="qb-request-status">Access requests aren’t open yet.</p>
              )}
            </form>
          </div>
        </section>
      </main>
    </div>
  );
}
