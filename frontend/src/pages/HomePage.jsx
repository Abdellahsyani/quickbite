import { useEffect, useRef, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import {
  ArrowDown,
  ArrowRight,
  MapPin,
  Play,
  Search,
  Star,
  X,
} from "lucide-react";
import api from "../api";
import PublicHeader from "../components/PublicHeader";
import RestaurantCover from "../components/RestaurantCover";
import "./home-page.css";
import "./kitchen-hero.css";

const baseUrl = import.meta.env.BASE_URL;
const kitchenImage = baseUrl + "quickbite-motion/open-kitchen.webp";
const media = baseUrl + "quickbite-motion/";
const restaurantsPerPage = 6;

const steps = [
  {
    id: "scan",
    title: "Scan the code",
    detail: "Open your phone camera and scan the code on the table.",
    image: "scan.webp",
    width: 642,
    height: 618,
  },
  {
    id: "menu",
    title: "Browse the menu",
    detail: "Explore dishes and discover add-ons as you build your order.",
    image: "menu.webp",
    width: 634,
    height: 704,
  },
  {
    id: "send-order",
    title: "Send your order",
    detail: "Send your choices to the kitchen and follow the order’s progress.",
    image: "order.webp",
    width: 634,
    height: 704,
  },
  {
    id: "meal-served",
    title: "Meal served",
    detail: "The restaurant brings your order to the table.",
    image: "meal-served.webp",
    width: 1280,
    height: 720,
  },
];

function KitchenHero({ onWatch }) {
  return (
    <section className="qb-kitchen-hero" aria-labelledby="qb-home-title">
      <img
        className="qb-kitchen-photo"
        src={kitchenImage}
        alt=""
        fetchPriority="high"
      />
      <div className="qb-kitchen-copy">
        <h1 id="qb-home-title" className="font-heading qb-kitchen-title">
          Good food. <em className="qb-kitchen-accent">One scan away.</em>
        </h1>
        <p className="qb-kitchen-description">
          Scan a table QR code, browse the menu, and get AI-powered suggestions
          as you build your order.
        </p>
        <div className="qb-kitchen-actions">
          <a className="qb-button qb-primary" href="#restaurants">
            Browse restaurants <ArrowDown size={17} aria-hidden="true" />
          </a>
          <button
            type="button"
            className="qb-button qb-outline qb-kitchen-demo"
            onClick={onWatch}
          >
            <Play size={16} aria-hidden="true" /> Watch demo
          </button>
        </div>
      </div>
    </section>
  );
}

function WalkthroughPreview({ scenes, active, inline = false }) {
  return (
    <figure className={inline ? "qb-preview qb-preview-inline" : "qb-preview qb-preview-sticky"}>
      <div className="qb-preview-scenes">
        {scenes.map((step, index) => (
          <div
            className="qb-preview-scene"
            key={step.id}
            data-active={active === index}
            aria-hidden={active !== index}
          >
            <div
              className="qb-scene-fill"
              style={{ backgroundImage: `url("${media + step.image}")` }}
            />
            <img
              src={media + step.image}
              width={step.width}
              height={step.height}
              alt=""
            />
          </div>
        ))}
      </div>
      <figcaption className="qb-preview-footer">{scenes[active].title}</figcaption>
    </figure>
  );
}

function Walkthrough() {
  const [active, setActive] = useState(0);
  const sectionRef = useRef(null);
  const trackRef = useRef(null);
  const panelRef = useRef(null);
  const listRef = useRef(null);
  const previewRef = useRef(null);

  useEffect(() => {
    const track = trackRef.current;
    const panel = panelRef.current;
    const preview = previewRef.current;
    const items = Array.from(listRef.current.children);
    let frame = null;

    function update() {
      frame = null;
      const panelStyle = window.getComputedStyle(panel);

      if (panelStyle.position === "sticky") {
        const distance = parseFloat(panelStyle.top) - track.getBoundingClientRect().top;
        const travel = track.offsetHeight - panel.offsetHeight;
        const index = travel > 0 ? Math.floor((distance / travel) * steps.length) : 0;
        setActive(Math.max(0, Math.min(index, steps.length - 1)));
      } else {
        const previewStyle = window.getComputedStyle(preview);
        const readingLine = previewStyle.position === "sticky"
          ? parseFloat(previewStyle.top) + preview.offsetHeight + 18
          : window.innerHeight * 0.25;
        const index = items.findLastIndex((item) => item.getBoundingClientRect().top <= readingLine);
        setActive(Math.max(0, index));
      }
    }

    function scheduleUpdate() {
      if (frame === null) {
        frame = window.requestAnimationFrame(update);
      }
    }

    const observer = new ResizeObserver(scheduleUpdate);
    observer.observe(track);
    observer.observe(panel);
    observer.observe(preview);
    window.addEventListener("scroll", scheduleUpdate, { passive: true });
    window.addEventListener("resize", scheduleUpdate);
    // The fragment target may mount after the browser's initial anchor lookup.
    if (window.location.hash === "#how-it-works" && window.scrollY === 0) {
      sectionRef.current.scrollIntoView();
    }
    scheduleUpdate();

    return () => {
      observer.disconnect();
      window.removeEventListener("scroll", scheduleUpdate);
      window.removeEventListener("resize", scheduleUpdate);
      if (frame !== null) window.cancelAnimationFrame(frame);
    };
  }, []);

  const progress = (
    <progress
      className="qb-step-progress"
      aria-label="Walkthrough progress"
      value={active + 1}
      max={steps.length}
    />
  );

  return (
    <section
      className="qb-wrap qb-walkthrough"
      id="how-it-works"
      aria-labelledby="qb-walkthrough-title"
      ref={sectionRef}
    >
      <div className="qb-walkthrough-track" ref={trackRef}>
        <div className="qb-walkthrough-panel" ref={panelRef}>
          <div className="qb-walkthrough-intro">
            <h2 id="qb-walkthrough-title" className="font-heading">From the table to the kitchen.</h2>
            <p>See how guests scan the QR code, browse the menu, and order from their table.</p>
          </div>

          <div className="qb-walkthrough-preview" ref={previewRef}>
            <WalkthroughPreview scenes={steps} active={active} />
            {progress}
          </div>

          <div className="qb-walkthrough-controls">
            <ol className="qb-steps" role="list" ref={listRef}>
              {steps.map((step, index) => (
                <li key={step.id} aria-current={active === index ? "step" : undefined}>
                  <div className="qb-step">
                    <span className="qb-step-number" aria-hidden="true">{index + 1}</span>
                    <span>
                      <strong>{step.title}</strong>
                      <span className="qb-step-detail">{step.detail}</span>
                    </span>
                  </div>
                  <WalkthroughPreview scenes={[step]} active={0} inline />
                </li>
              ))}
            </ol>
            {progress}
          </div>
        </div>
      </div>
    </section>
  );
}

function Restaurants() {
  const [directory, setDirectory] = useState({ status: "loading", items: [] });
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const sectionRef = useRef(null);
  const headingRef = useRef(null);

  useEffect(() => {
    const controller = new AbortController();

    api.get("/homepage", { signal: controller.signal })
      .then(({ data }) => {
        if (!Array.isArray(data?.restaurants)) {
          throw new Error("Invalid restaurant list");
        }

        if (!controller.signal.aborted) {
          setDirectory({ status: "ready", items: data.restaurants });
        }
      })
      .catch(() => {
        if (!controller.signal.aborted) {
          setDirectory({ status: "error", items: [] });
        }
      });

    return () => controller.abort();
  }, []);

  const query = search.trim().toLowerCase();
  const restaurants = directory.items.filter(({ name, address, city }) =>
    `${name} ${address ?? ""} ${city ?? ""}`.toLowerCase().includes(query),
  );
  const pageCount = Math.ceil(restaurants.length / restaurantsPerPage);
  const firstIndex = (page - 1) * restaurantsPerPage;
  const pageRestaurants = restaurants.slice(firstIndex, firstIndex + restaurantsPerPage);

  function changePage(nextPage) {
    setPage(nextPage);
    headingRef.current.focus({ preventScroll: true });
    sectionRef.current.scrollIntoView({ block: "start" });
  }

  return (
    <section
      className="qb-directory"
      id="restaurants"
      aria-labelledby="qb-directory-title"
      ref={sectionRef}
    >
      <div className="qb-wrap">
        <div className="qb-directory-head">
          <div>
            <h2 id="qb-directory-title" className="font-heading" ref={headingRef} tabIndex={-1}>
              Browse restaurants
            </h2>
            <p>Find a restaurant, read diner feedback, and see what’s on the menu.</p>
          </div>
          <label className="qb-search">
            <Search size={20} aria-hidden="true" />
            <input
              type="search"
              value={search}
              onChange={(event) => {
                setSearch(event.target.value);
                setPage(1);
              }}
              aria-label="Search restaurants by name or location"
              placeholder="Search name or location"
            />
          </label>
        </div>

        {directory.status === "loading" && (
          <p className="qb-status" role="status">Loading restaurants…</p>
        )}

        {directory.status === "error" && (
          <p className="qb-status" role="alert">
            Couldn’t load restaurants. Refresh to try again.
          </p>
        )}

        {directory.status === "ready" && restaurants.length === 0 && (
          <p className="qb-status" role="status">
            {query ? "No restaurants match your search." : "No restaurants are listed yet."}
          </p>
        )}

        {restaurants.length > 0 && (
          <div className="qb-restaurant-grid">
            {pageRestaurants.map((restaurant) => (
              <article className="qb-restaurant" key={restaurant.id}>
                <RestaurantCover url={restaurant.coverImageUrl} loading="lazy" />

                <div className="qb-restaurant-body">
                  <h3>{restaurant.name}</h3>

                  {(restaurant.address || restaurant.city) && (
                    <p className="qb-card-detail">
                      <MapPin size={16} aria-hidden="true" />
                      {[restaurant.address, restaurant.city].filter(Boolean).join(", ")}
                    </p>
                  )}

                  {restaurant.reviewCount > 0 ? (
                    <p className="qb-card-detail">
                      <Star size={16} fill="currentColor" aria-hidden="true" />
                      {restaurant.averageRating != null &&
                        `${Number(restaurant.averageRating).toFixed(1)} / 5 · `}
                      {restaurant.reviewCount}{" "}
                      {restaurant.reviewCount === 1 ? "review" : "reviews"}
                    </p>
                  ) : (
                    <p>No reviews yet</p>
                  )}

                  {restaurant.latestComment && (
                    <blockquote>{restaurant.latestComment}</blockquote>
                  )}

                  <Link
                    className="qb-menu-link"
                    to={`/restaurants/${restaurant.id}`}
                    aria-label={`View details for ${restaurant.name}`}
                  >
                    View details <ArrowRight size={17} aria-hidden="true" />
                  </Link>
                </div>
              </article>
            ))}
          </div>
        )}

        {pageCount > 1 && (
          <nav className="qb-directory-pagination" aria-label="Restaurant pages">
            <button
              type="button"
              className="qb-button qb-outline"
              disabled={page === 1}
              onClick={() => changePage(page - 1)}
            >
              Previous
            </button>
            <span role="status">Page {page} of {pageCount}</span>
            <button
              type="button"
              className="qb-button qb-outline"
              disabled={page === pageCount}
              onClick={() => changePage(page + 1)}
            >
              Next
            </button>
          </nav>
        )}
      </div>
    </section>
  );
}

export default function HomePage() {
  const dialog = useRef(null);
  const video = useRef(null);
  const { pathname, search, hash, state } = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    if (state?.scrollToRestaurants !== true) return;

    document.getElementById("restaurants").scrollIntoView({ block: "start" });
    navigate({ pathname, search, hash }, { replace: true, state: null });
  }, [navigate, pathname, search, hash, state]);

  function openVideo() {
    dialog.current.showModal();
    video.current.play().catch(() => { });
  }

  return (
    <div className="qb-public">
      <PublicHeader home />

      <main>
        <KitchenHero onWatch={openVideo} />
        <Walkthrough />
        <Restaurants />

        <section className="qb-wrap qb-owner" aria-labelledby="qb-owner-title">
          <img
            src={media + "bistro.webp"}
            width="960"
            height="540"
            loading="lazy"
            alt=""
          />
          <div>
            <h2 id="qb-owner-title" className="font-heading">QuickBite for restaurants</h2>
            <p>Give guests a QR menu they can browse and order from right at the table.</p>
            <Link className="qb-button qb-primary" to="/plans">
              Explore restaurant plans <ArrowRight size={17} aria-hidden="true" />
            </Link>
          </div>
        </section>
      </main>

      <footer className="qb-footer">
        <div className="qb-wrap">
          <Link to="/">QuickBite</Link>
          <Link to="/plans">For restaurants</Link>
        </div>
      </footer>

      <dialog
        ref={dialog}
        className="qb-dialog"
        aria-labelledby="qb-demo-title"
        onClose={() => video.current.pause()}
      >
        <div className="qb-dialog-head">
          <h2 id="qb-demo-title" className="font-heading">QuickBite demo</h2>
          <form method="dialog">
            <button type="submit" aria-label="Close demo">
              <X size={22} aria-hidden="true" />
            </button>
          </form>
        </div>
        <video
          ref={video}
          controls
          playsInline
          preload="none"
          src={media + "quickbite-scan-order-enjoy.mp4"}
          aria-label="QR menu and table ordering video"
        />
      </dialog>
    </div>
  );
}
