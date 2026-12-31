import { publishedReviews } from "./restaurantReviews.js";

const DAY_MS = 24 * 60 * 60 * 1000;
const MIN_REVIEWS = 5;

export async function getRestaurantAnalytics(prisma, now = new Date()) {
  const weekStart = new Date(now.getTime() - 7 * DAY_MS);
  const monthStart = new Date(now.getTime() - 30 * DAY_MS);

  const [restaurants, ratings, sales] = await prisma.$transaction([
    prisma.restaurant.findMany({
      where: { isDemo: false },
      select: { id: true, name: true, city: true, coverImageUrl: true },
      orderBy: [{ name: "asc" }, { id: "asc" }],
    }),
    prisma.restaurantReview.groupBy({
      by: ["restaurantId"],
      where: { ...publishedReviews, restaurant: { isDemo: false } },
      _avg: { rating: true },
      _count: { rating: true },
      orderBy: [{ _avg: { rating: "desc" } }, { _count: { rating: "desc" } }, { restaurantId: "asc" }],
    }),
    prisma.$queryRaw`
      WITH recent_orders AS (
        SELECT orders.id, orders.restaurant_id, orders.completed_at
        FROM orders
        JOIN restaurants ON restaurants.id = orders.restaurant_id
        WHERE NOT restaurants.is_demo
          AND orders.completed_at >= ${monthStart}
          AND orders.completed_at <= ${now}
          AND orders.status IN ('COMPLETED', 'ARCHIVED')
      ),
      top_dishes AS (
        SELECT DISTINCT ON (recent_orders.restaurant_id)
          recent_orders.restaurant_id, items.menu_item_id, SUM(items.quantity) AS units
        FROM recent_orders
        JOIN order_items AS items ON items.order_id = recent_orders.id
        WHERE recent_orders.completed_at >= ${weekStart}
        GROUP BY recent_orders.restaurant_id, items.menu_item_id
        ORDER BY recent_orders.restaurant_id, units DESC, items.menu_item_id
      )
      SELECT active.restaurant_id AS "restaurantId", menu_items.name, top_dishes.units
      FROM (SELECT DISTINCT restaurant_id FROM recent_orders) AS active
      LEFT JOIN top_dishes ON top_dishes.restaurant_id = active.restaurant_id
      LEFT JOIN menu_items ON menu_items.id = top_dishes.menu_item_id
    `,
  ], { isolationLevel: "RepeatableRead" });

  let eligibleCount = 0;
  let rank = 0;
  let previous;
  const ratingsByRestaurant = new Map(ratings.map((row) => {
    const averageRating = row._avg.rating;
    const reviewCount = row._count.rating;
    const eligible = reviewCount >= MIN_REVIEWS;
    if (eligible) {
      eligibleCount += 1;
      if (averageRating !== previous?.averageRating || reviewCount !== previous?.reviewCount) {
        rank = eligibleCount;
      }
      previous = { averageRating, reviewCount };
    }
    return [row.restaurantId, { averageRating, reviewCount, rank: eligible ? rank : null }];
  }));

  const salesByRestaurant = new Map(sales.map((row) => [row.restaurantId, row]));

  return {
    registeredRestaurants: restaurants.length,
    activeRestaurants: sales.length,
    restaurants: restaurants.map((restaurant) => {
      const dish = salesByRestaurant.get(restaurant.id);
      return {
        ...restaurant,
        ...(ratingsByRestaurant.get(restaurant.id) ?? { averageRating: null, reviewCount: 0, rank: null }),
        trendingMeal: dish?.units == null ? null : { name: dish.name, units: Number(dish.units) },
      };
    }).sort((a, b) => (a.rank ?? Number.MAX_SAFE_INTEGER) - (b.rank ?? Number.MAX_SAFE_INTEGER)),
  };
}
