import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import RestaurantCover from '../components/RestaurantCover';
import { Link as LinkIcon, Copy, CheckCircle, Store, Activity } from 'lucide-react';
import api from '../api';

export default function ModeratorDashboard() {
  const [inviteLink, setInviteLink] = useState('');
  const [copied, setCopied] = useState(false);
  const [analytics, setAnalytics] = useState(null);
  const [analyticsError, setAnalyticsError] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const [search, setSearch] = useState('');

  useEffect(() => {
    const controller = new AbortController();
    api.get('/moderator/restaurant-analytics', { signal: controller.signal })
      .then(({ data }) => {
        if (!controller.signal.aborted) setAnalytics(data);
      })
      .catch(() => {
        if (!controller.signal.aborted) setAnalyticsError(true);
      });
    return () => controller.abort();
  }, [attempt]);

  const query = search.trim().toLowerCase();
  const restaurants = analytics?.restaurants.filter(({ name, city }) =>
    name.toLowerCase().includes(query) || city?.toLowerCase().includes(query)
  );

  const handleGenerateLink = async () => {
    try {
      const response = await api.post('/auth/generate-invite');
      const registration = new URL(response.data.inviteUrl);
      setInviteLink(new URL(registration.pathname + registration.search, window.location.origin).href);
      setCopied(false);
    } catch (error) {
      console.error("Failed to generate link:", error);
    }
  };

  const copyToClipboard = () => {
    navigator.clipboard.writeText(inviteLink);
    setCopied(true);
    setTimeout(() => setCopied(false), 3000);
  };

  return (
    <div className="p-4 sm:p-6 lg:p-8 bg-paper min-h-dvh">
      <div className="mb-8">
        <h1 className="font-heading text-3xl font-bold text-ink tracking-tight">Platform Overview</h1>
        <p className="text-muted mt-1">Monitor QuickBite network health and onboard new clients.</p>
      </div>

      {analyticsError && (
        <div role="alert" className="mb-6 rounded-xl border border-line bg-surface p-4">
          Couldn’t load restaurant analytics.{' '}
          <button type="button" className="font-bold text-burgundy underline" onClick={() => {
            setAnalyticsError(false);
            setAttempt(attempt + 1);
          }}>Try again</button>
        </div>
      )}
      {!analytics && !analyticsError && <p role="status" className="mb-6 text-muted">Loading restaurant analytics…</p>}

      {analytics && (
        <>
          <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
            {[
              { label: 'Registered restaurants', count: analytics.registeredRestaurants, Icon: Store },
              { label: 'Active restaurants', count: analytics.activeRestaurants, Icon: Activity, detail: 'At least one completed order in the last 30 days' },
            ].map(({ label, count, Icon, detail }) => (
              <div key={label} className="flex items-start justify-between gap-4 rounded-2xl border border-line bg-surface p-5 shadow-sm">
                <div>
                  <h2 className="text-sm font-bold text-muted">{label}</h2>
                  <p className="mt-1 text-3xl font-bold text-ink">{count.toLocaleString()}</p>
                  {detail && <p className="mt-1 text-sm text-muted">{detail}</p>}
                </div>
                <div className="rounded-xl bg-tint p-3 text-burgundy"><Icon size={24} aria-hidden="true" /></div>
              </div>
            ))}
          </div>

          <section aria-labelledby="restaurant-analytics" className="mb-8 rounded-2xl border border-line bg-surface p-4 shadow-sm sm:p-6">
            <div className="mb-4 flex flex-wrap items-end justify-between gap-4">
              <div>
                <h2 id="restaurant-analytics" className="font-heading text-xl font-bold text-ink">Restaurants</h2>
                <p className="mt-1 text-sm text-muted">Customer rankings require five published reviews.</p>
              </div>
              <label className="w-full text-sm font-bold text-ink sm:w-auto">
                Search restaurants
                <input type="search" value={search} onChange={(event) => setSearch(event.target.value)}
                  placeholder="Name or city"
                  className="mt-1 block w-full rounded-lg border border-line bg-paper px-3 py-2 font-normal" />
              </label>
            </div>

            {restaurants.length === 0 ? (
              <p role="status" className="py-4 text-muted">
                {analytics.restaurants.length === 0 ? 'No registered restaurants yet.' : 'No restaurants match your search.'}
              </p>
            ) : (
              <div className="overflow-x-auto" role="region" aria-label="Restaurant analytics table" tabIndex={0}>
                <table className="w-full min-w-[38rem] text-left text-sm">
                  <thead className="bg-paper text-muted">
                    <tr>
                      <th scope="col" className="p-3">Restaurant</th>
                      <th scope="col" className="p-3">City</th>
                      <th scope="col" className="p-3">Customer rating</th>
                      <th scope="col" className="p-3">Trending meal · 7 days</th>
                      <th scope="col" className="p-3">Profile</th>
                    </tr>
                  </thead>
                  <tbody>
                    {restaurants.map((restaurant) => (
                      <tr key={restaurant.id} className="border-b border-line align-middle">
                        <th scope="row" className="p-3 font-semibold text-ink">
                          <div className="flex items-center gap-3">
                            <div className="h-12 w-16 shrink-0 overflow-hidden rounded-lg bg-tint text-burgundy [&_.qb-cover]:size-full [&_img]:object-cover [&_.qb-placeholder]:grid [&_.qb-placeholder]:place-items-center [&_svg]:size-5">
                              <RestaurantCover url={restaurant.coverImageUrl} loading="lazy" />
                            </div>
                            {restaurant.name}
                          </div>
                        </th>
                        <td className="p-3 text-muted">{restaurant.city || '—'}</td>
                        <td className="p-3">
                          <div className="font-semibold text-ink">
                            {restaurant.averageRating == null ? 'No rating' : `${restaurant.averageRating.toFixed(2)} / 5`}
                            {' · '}{restaurant.reviewCount} {restaurant.reviewCount === 1 ? 'review' : 'reviews'}
                          </div>
                          <div className="mt-1 text-muted">{restaurant.rank == null ? 'Not enough reviews' : `Rank ${restaurant.rank}`}</div>
                        </td>
                        <td className="p-3 text-muted">
                          {restaurant.trendingMeal ? (
                            <>
                              <div className="font-semibold text-ink">{restaurant.trendingMeal.name}</div>
                              {restaurant.trendingMeal.units.toLocaleString()} {restaurant.trendingMeal.units === 1 ? 'unit' : 'units'} sold
                            </>
                          ) : 'No sales this week'}
                        </td>
                        <td className="p-3">
                          <Link className="whitespace-nowrap font-semibold text-burgundy underline"
                            aria-label={`View profile for ${restaurant.name}`} to={`/restaurants/${restaurant.id}`}>View profile</Link>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
            <p className="mt-4 text-sm text-muted">
              Historical sales and activity exclude orders archived before completion tracking. Older orders still marked completed use their last status update.
            </p>
          </section>
        </>
      )}

      <div className="max-w-xl">
        {/* Onboarding Tool */}
        <div className="bg-surface p-6 rounded-2xl border border-line shadow-sm h-fit">
          <h2 className="font-heading text-lg font-bold text-ink mb-4 flex items-center gap-2">
            <LinkIcon size={20} className="text-burgundy" />
            Client Onboarding
          </h2>
          <p className="text-sm text-muted mb-6">Generate a secure, one-time registration link to email to a new restaurant owner.</p>

          <button
            onClick={handleGenerateLink}
            className="w-full bg-gold hover:bg-gold-hover text-ink font-bold py-3 px-5 rounded-xl transition-colors shadow-sm"
          >
            Generate Setup Link
          </button>

          {inviteLink && (
            <div className="mt-4 p-4 bg-paper border border-line rounded-xl flex items-center gap-4">
              <input
                type="text"
                readOnly
                value={inviteLink}
                className="min-w-0 flex-1 bg-transparent outline-none text-muted font-mono text-sm"
              />
              <button
                onClick={copyToClipboard}
                className={`p-2 rounded-lg transition-colors flex items-center gap-2 text-sm font-bold ${copied ? 'bg-green-100 text-green-700' : 'bg-surface border border-line text-muted hover:bg-soft'}`}
              >
                {copied ? <><CheckCircle size={16} /> Copied!</> : <><Copy size={16} /> Copy</>}
              </button>
            </div>
          )}
        </div>

      </div>
    </div>
  );
}
