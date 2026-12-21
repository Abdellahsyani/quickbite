import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowRight, MapPin, Play, Search, Star, Utensils, Zap,
} from "lucide-react";
import api, { menuImageURL } from "../api";

const plans = [
  {
    name: "Basic",
    description: "Give guests a digital menu they can open from the table.",
    features: ["Digital menu", "Printable restaurant QR code"],
  },
  {
    name: "Smart Ordering",
    description: "Let guests order from their phone and discover add-ons.",
    features: ["Everything in Basic", "Table ordering and live kitchen orders", "AI menu recommendations"],
  },
  {
    name: "Operations",
    description: "See what sold and keep track of what’s in stock.",
    features: ["Everything in Smart Ordering", "Sales reporting — coming soon", "Inventory tracking — coming soon"],
  },
];

const contactEmail = import.meta.env.VITE_RESTAURANT_CONTACT_EMAIL?.trim();
const container = "mx-auto w-full max-w-7xl px-5 sm:px-8";
const primary = "inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-3 font-semibold text-white hover:bg-blue-700";
const secondary = "inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-5 py-3 font-semibold text-slate-900 hover:bg-slate-50";
const input = "w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-slate-900";

export default function HomePage() {
  const videoRef = useRef(null);
  const [restaurants, setRestaurants] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);
  const [search, setSearch] = useState("");
  const [selectedPlan, setSelectedPlan] = useState("I’m not sure yet");

  useEffect(() => {
    const controller = new AbortController();

    api.get("/homepage", { signal: controller.signal })
      .then(({ data }) => setRestaurants(data.restaurants))
      .catch(() => {
        if (!controller.signal.aborted) setLoadError(true);
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });

    return () => controller.abort();
  }, []);

  const query = search.trim().toLowerCase();
  const visibleRestaurants = restaurants.filter(({ name, address }) =>
    `${name} ${address ?? ""}`.toLowerCase().includes(query),
  );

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
    <div className="min-h-screen bg-white text-slate-950">
      <header className="border-b border-slate-200">
        <div className={`${container} flex flex-wrap items-center justify-between gap-3 py-4`}>
          <Link to="/" className="flex items-center gap-2 text-xl font-extrabold tracking-tight">
            <span className="rounded-xl bg-blue-600 p-2.5 text-white">
              <Zap size={19} fill="currentColor" aria-hidden="true" />
            </span>
            QuickBite
          </Link>

          <nav aria-label="Main navigation" className="hidden gap-7 text-sm font-semibold text-slate-600 lg:flex">
            <a href="#demo">How it works</a>
            <a href="#restaurants">Restaurants</a>
          </nav>

          <div className="flex flex-wrap gap-2 text-sm">
            <Link to="/login" className={secondary}>Sign in</Link>
            <a href="#plans" className={primary}>Join as a restaurant</a>
          </div>
        </div>
      </header>

      <main>
        <section className={`${container} grid items-center gap-10 py-14 lg:grid-cols-2 lg:gap-16 lg:py-20`}>
          <div>
            <h1 className="max-w-xl text-5xl font-extrabold leading-[1.04] tracking-tight sm:text-6xl lg:text-7xl">
              Scan. Browse.{" "}
              <span className="block text-blue-600">Find your next bite.</span>
            </h1>
            <p className="mt-6 max-w-lg text-lg leading-8 text-slate-600">
              Scan a table QR code, explore the menu, and order from your phone.
              Get AI-powered suggestions as you build your order.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <a href="#restaurants" className={primary}>
                Browse restaurants <ArrowRight size={18} aria-hidden="true" />
              </a>
              <a
                href="#demo"
                className={secondary}
                onClick={() => videoRef.current?.play().catch(() => { })}
              >
                <Play size={16} aria-hidden="true" /> Watch demo
              </a>
            </div>
          </div>

          <figure id="demo" className="overflow-hidden rounded-3xl border border-blue-100 bg-blue-50 shadow-sm">
            <video
              ref={videoRef}
              controls
              playsInline
              preload="metadata"
              aria-label="QuickBite QR ordering demo"
              className="aspect-video w-full bg-slate-950"
              src="/videos/quickbite-scan-order-enjoy.mp4"
            />
            <figcaption className="px-5 py-4 text-center text-sm font-semibold text-slate-700">
              Scan the code · Pick your meal · Send your order
            </figcaption>
          </figure>
        </section>

        <section id="restaurants" className="border-y border-slate-200 bg-slate-50 py-14 lg:py-16">
          <div className={container}>
            <h2 className="text-3xl font-extrabold tracking-tight sm:text-4xl">Browse restaurants</h2>
            <p className="mt-2 text-slate-600">Find a restaurant, read diner feedback, and see what’s on the menu.</p>

            <label className="relative mt-6 block max-w-sm">
              <span className="sr-only">Search restaurants by name or location</span>
              <Search size={18} className="absolute top-3.5 left-4 text-slate-500" aria-hidden="true" />
              <input
                type="search"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search by name or location"
                className={`${input} pl-11`}
              />
            </label>

            {loading && <p className="mt-6" role="status">Loading restaurants…</p>}
            {loadError && <p className="mt-6" role="alert">Couldn’t load restaurants. Refresh to try again.</p>}
            {!loading && !loadError && visibleRestaurants.length === 0 && (
              <p className="mt-6 text-slate-600">
                {query ? "No restaurants match your search." : "No restaurants are listed yet."}
              </p>
            )}

            <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {visibleRestaurants.map((restaurant) => (
                <article key={restaurant.id} className="flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
                  {restaurant.coverImageUrl ? (
                    <img
                      src={menuImageURL(restaurant.coverImageUrl)}
                      alt=""
                      loading="lazy"
                      className="h-44 w-full object-cover"
                    />
                  ) : (
                    <div className="grid h-44 place-items-center bg-gradient-to-br from-blue-100 to-slate-50 text-blue-600" aria-hidden="true">
                      <Utensils size={36} />
                    </div>
                  )}

                  <div className="flex flex-1 flex-col p-5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <h3 className="text-xl font-bold">{restaurant.name}</h3>
                      {restaurant.reviewCount > 0 && restaurant.averageRating != null && (
                        <span className="flex items-center gap-1 text-sm font-semibold">
                          <Star size={16} className="fill-amber-500 text-amber-500" aria-hidden="true" />
                          {Number(restaurant.averageRating).toFixed(1)}
                          <span className="font-normal text-slate-600">
                            ({restaurant.reviewCount} reviews)
                          </span>
                        </span>
                      )}
                    </div>

                    {restaurant.address && (
                      <p className="mt-2 flex items-center gap-2 text-sm text-slate-600">
                        <MapPin size={16} className="shrink-0" aria-hidden="true" />
                        {restaurant.address}
                      </p>
                    )}

                    {restaurant.latestComment && (
                      <blockquote className="mt-4 line-clamp-3 border-l-2 border-blue-200 pl-3 text-sm leading-6 text-slate-700">
                        {restaurant.latestComment}
                      </blockquote>
                    )}
                    {!restaurant.reviewCount && (
                      <p className="mt-4 text-sm text-slate-500">No reviews yet</p>
                    )}

                    <div className="mt-auto pt-5">
                      <Link
                        to={`/order/${restaurant.id}`}
                        aria-label={`View menu for ${restaurant.name}`}
                        className="flex items-center justify-between rounded-lg bg-blue-50 px-4 py-3 font-semibold text-blue-800 hover:bg-blue-100"
                      >
                        View menu <ArrowRight size={17} aria-hidden="true" />
                      </Link>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section id="plans" className={`${container} py-14 lg:py-16`}>
          <h2 className="text-3xl font-extrabold tracking-tight sm:text-4xl">QuickBite for restaurants</h2>
          <p className="mt-2 text-slate-600">Choose a plan and request an invitation to get started.</p>

          <div className="mt-7 grid gap-5 lg:grid-cols-3">
            {plans.map((plan) => (
              <article key={plan.name} className="flex flex-col rounded-2xl border border-slate-200 p-6">
                <h3 className="text-xl font-bold">{plan.name}</h3>
                <p className="mt-2 text-slate-600">{plan.description}</p>
                <ul className="mt-4 mb-6 list-disc space-y-2 pl-5 text-sm text-slate-700">
                  {plan.features.map((feature) => <li key={feature}>{feature}</li>)}
                </ul>
                <a
                  href="#request-access"
                  onClick={() => setSelectedPlan(plan.name)}
                  className={`${secondary} mt-auto self-start`}
                >
                  Request access
                </a>
              </article>
            ))}
          </div>

          <form id="request-access" onSubmit={openRequestEmail} className="mt-8 grid max-w-2xl gap-4 rounded-2xl bg-slate-50 p-6 sm:grid-cols-2">
            <h3 className="text-xl font-bold sm:col-span-2">Request access</h3>
            <label className="grid gap-1.5 text-sm font-semibold">
              Restaurant name
              <input className={input} name="restaurantName" required />
            </label>
            <label className="grid gap-1.5 text-sm font-semibold">
              City
              <input className={input} name="city" required />
            </label>
            <label className="grid gap-1.5 text-sm font-semibold">
              Contact email
              <input className={input} name="email" type="email" required />
            </label>
            <label className="grid gap-1.5 text-sm font-semibold">
              Plan
              <select className={input} value={selectedPlan} onChange={(event) => setSelectedPlan(event.target.value)}>
                <option>I’m not sure yet</option>
                {plans.map(({ name }) => <option key={name}>{name}</option>)}
              </select>
            </label>
            {contactEmail ? (
              <button type="submit" className={`${primary} justify-self-start`}>Open email app</button>
            ) : (
              <p className="text-sm text-slate-600 sm:col-span-2">Access requests aren’t open yet.</p>
            )}
          </form>
        </section>
      </main>

      <footer className="bg-slate-950 text-white">
        <div className={`${container} flex flex-wrap items-center justify-between gap-4 py-6`}>
          <Link to="/" className="font-bold">QuickBite</Link>
          <a href="#plans" className="text-sm text-slate-300 hover:text-white">For restaurants</a>
        </div>
      </footer>
    </div>
  );
}
