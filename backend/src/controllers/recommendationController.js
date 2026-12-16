import { prisma } from "../config/db.js";
import { recommendAddOns } from "../services/recommendationService.js";

const isPositiveInt = (value) =>
  Number.isSafeInteger(value) && value > 0 && value <= 2_147_483_647;

export const getRecommendation = async (req, res) => {
  try {
    const { restaurantId: rawRestaurantId, items } = req.body ?? {};

    // React may send the restaurant ID as a string from the URL.
    const restaurantId =
      typeof rawRestaurantId === "string" && /^[1-9]\d*$/.test(rawRestaurantId)
        ? Number(rawRestaurantId)
        : rawRestaurantId;

    if (!isPositiveInt(restaurantId)) {
      return res.status(400).json({ message: "Invalid restaurant ID" });
    }

    if (
      !Array.isArray(items) ||
      items.some(
        (item) =>
          !isPositiveInt(item?.menuItemId) || !isPositiveInt(item?.quantity),
      )
    ) {
      return res.status(400).json({ message: "Invalid cart items" });
    }

    if (items.length === 0) {
      return res.json({ recommendations: [] });
    }

    const availableMenuItems = await prisma.menuItem.findMany({
      where: {
        restaurantId,
        isAvailable: true,
        isDeleted: false,
      },
    });

    const menuById = new Map(
      availableMenuItems.map((item) => [item.id, item]),
    );
    const cartIds = new Set(items.map(({ menuItemId }) => menuItemId));

    // Skip suggestions if a cart item is no longer available on this menu.
    if ([...cartIds].some((id) => !menuById.has(id))) {
      return res.json({ recommendations: [] });
    }

    const cart = items.map(({ menuItemId, quantity }) => {
      const { id, name, category } = menuById.get(menuItemId);
      return { id, name, category, quantity };
    });

    const candidates = availableMenuItems.filter(
      (item) => !cartIds.has(item.id),
    );

    const recommendedIds = await recommendAddOns(cart, candidates);
    const candidatesById = new Map(
      candidates.map((item) => [item.id, item]),
    );

    const recommendations = recommendedIds
      .map((id) => candidatesById.get(id))
      .filter(Boolean)
      .slice(0, 4);

    return res.json({ recommendations });
  } catch (error) {
    console.error("Unable to get recommendations:", error);
    return res.status(500).json({ message: "Unable to get recommendations" });
  }
};
