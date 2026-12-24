import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ArrowLeft, ArrowUpRight, MapPin, Star } from "lucide-react";
import api, { menuImageURL } from "../api";
import PublicHeader from "../components/PublicHeader";
import RestaurantCover from "../components/RestaurantCover";
import "./home-page.css";

function ProfileContent({ restaurantId }) {
  const [result, setResult] = useState({ status: "loading" });

  useEffect(() => {
    const controller = new AbortController();
    window.scrollTo(0, 0);
    api.get(`/restaurants/${encodeURIComponent(restaurantId)}`, { signal: controller.signal })
      .then(({ data }) => {
        if (!controller.signal.aborted) setResult({ status: "ready", restaurant: data });
      })
      .catch((error) => {
        if (controller.signal.aborted) return;
        setResult({ status: error.response?.status === 404 ? "missing" : "error" });
      });
    return () => controller.abort();
  }, [restaurantId]);

  if (result.status === "loading") return <p role="status">Loading restaurant…</p>;
  if (result.status === "missing") return <h1>Restaurant not found</h1>;
  if (result.status === "error") {
    return <p role="alert">Couldn’t load this restaurant. Refresh to try again.</p>;
  }

  const restaurant = result.restaurant;
  const address = [restaurant.address, restaurant.city].filter(Boolean).join(", ");
  const directionsUrl = new URL("https://www.google.com/maps/dir/");
  directionsUrl.searchParams.set("api", "1");
  directionsUrl.searchParams.set("destination", address);

  return (
    <>
      <RestaurantCover url={restaurant.coverImageUrl} />
      <h1>{restaurant.name}</h1>
      {address ? (
        <p className="qb-card-detail"><MapPin size={18} aria-hidden="true" /> {address}</p>
      ) : (
        <p>Address unavailable.</p>
      )}
      {restaurant.reviewCount ? (
        <p className="qb-card-detail">
          <Star size={18} fill="currentColor" aria-hidden="true" />
          {restaurant.averageRating.toFixed(1)} / 5 · {restaurant.reviewCount}{" "}
          {restaurant.reviewCount === 1 ? "review" : "reviews"}
        </p>
      ) : (
        <p>No ratings yet · 0 reviews</p>
      )}
      <div className="qb-profile-actions">
        {address && (
          <a className="qb-button qb-outline" href={directionsUrl.href} target="_blank" rel="noreferrer">
            Get directions <ArrowUpRight size={16} aria-hidden="true" />
          </a>
        )}
        {restaurant.sampleMenuUrl && (
          <a className="qb-button qb-primary" href={menuImageURL(restaurant.sampleMenuUrl)} target="_blank" rel="noreferrer">
            View sample menu <ArrowUpRight size={16} aria-hidden="true" />
          </a>
        )}
      </div>
      {!restaurant.sampleMenuUrl && <p>No sample menu available.</p>}

      <section className="qb-profile-reviews" aria-labelledby="qb-reviews-title">
        <h2 id="qb-reviews-title">Reviews</h2>
        {restaurant.reviews.length ? (
          <ul>
            {restaurant.reviews.map((review) => (
              <li key={review.id}>
                <p className="qb-card-detail">
                  <Star size={16} fill="currentColor" aria-hidden="true" />
                  <strong>{review.rating} / 5</strong>
                  <time dateTime={review.createdAt}>{new Date(review.createdAt).toLocaleDateString()}</time>
                </p>
                {review.comment && <p>{review.comment}</p>}
              </li>
            ))}
          </ul>
        ) : (
          <p>No reviews yet.</p>
        )}
      </section>
    </>
  );
}

export default function RestaurantProfile() {
  const { restaurantId } = useParams();
  return (
    <div className="qb-public">
      <PublicHeader />
      <main className="qb-wrap qb-profile">
        <Link className="qb-profile-back" to="/">
          <ArrowLeft size={17} aria-hidden="true" /> Back to home
        </Link>
        <ProfileContent key={restaurantId} restaurantId={restaurantId} />
      </main>
    </div>
  );
}
