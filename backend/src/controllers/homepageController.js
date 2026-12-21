import { prisma } from "../config/db";

export const homepage = async (_req, res) => {
  try {
    const [restaurants, ratings] = await Promise.all([
      prisma.restaurant.findMany({
        orderBy: { name: "asc" },
        select: {
          id: true,
          name: true,
          address: true,
          reviews: {
            where: { publishedAt: { not: null }, comment: { not: null } },
            orderBy: [{ createdAt: "desc" }, { id: "desc" }],
            take: 1,
            select: { comment: true },
          },
        },
      }),
      prisma.restaurantReview.groupBy({
        by: ["restaurantId"],
        where: { publishedAt: { not: null } },
        _avg: { rating: true },
        _count: { _all: true },
      }),
    ]);

    const ratingsByRestaurant = new Map(
      ratings.map((entry) => [entry.restaurantId, entry]),
    );

    return res.json({
      restaurants: restaurants.map(({ reviews, ...restaurant }) => {
        const summary = ratingsByRestaurant.get(restaurant.id);
        return {
          ...restaurant,
          averageRating: summary?._avg.rating ?? null,
          reviewCount: summary?._count._all ?? 0,
          latestComment: reviews[0]?.comment ?? null,
        };
      }),
    });
  } catch (error) {
    console.error("Unable to load restaurants:", error);
    return res.status(500).json({ message: "Unable to load restaurants" });
  }
};
