import { prisma } from "../config/db.js";
import {
  profileFileExtension,
  removeProfileFiles,
  saveProfileFile,
} from "../services/restaurantProfileFiles.js";
import { newestReviewsFirst, publishedReviews } from "../services/restaurantReviews.js";

const profileFields = {
  id: true,
  name: true,
  address: true,
  city: true,
  coverImageUrl: true,
  sampleMenuUrl: true,
};

export async function getPublicRestaurant(req, res) {
  const id = Number(req.params.restaurantId);
  if (!/^\d+$/.test(req.params.restaurantId) || id < 1 || id > 2_147_483_647) {
    return res.status(404).json({ message: "Restaurant not found" });
  }

  try {
    const restaurant = await prisma.restaurant.findUnique({
      where: { id },
      select: {
        ...profileFields,
        reviews: {
          where: publishedReviews,
          orderBy: newestReviewsFirst,
          select: { id: true, rating: true, comment: true, createdAt: true },
        },
      },
    });
    if (!restaurant) return res.status(404).json({ message: "Restaurant not found" });

    const reviewCount = restaurant.reviews.length;
    const ratingTotal = restaurant.reviews.reduce((total, review) => total + review.rating, 0);
    return res.json({
      ...restaurant,
      reviewCount,
      averageRating: reviewCount ? ratingTotal / reviewCount : null,
    });
  } catch (error) {
    console.error("Unable to load public restaurant:", error);
    return res.status(500).json({ message: "Unable to load restaurant" });
  }
}

export async function getOwnerRestaurantProfile(req, res) {
  try {
    const restaurant = await prisma.restaurant.findUnique({
      where: { id: req.user.restaurantId },
      select: profileFields,
    });
    if (!restaurant) return res.status(404).json({ message: "Restaurant not found" });
    return res.json(restaurant);
  } catch (error) {
    console.error("Unable to load restaurant profile:", error);
    return res.status(500).json({ message: "Unable to load restaurant profile" });
  }
}

export async function updateRestaurantProfile(req, res) {
  const id = req.user.restaurantId;
  const data = {};
  for (const [field, maxLength] of [["address", 250], ["city", 100]]) {
    const value = req.body?.[field];
    if (value === undefined) continue;
    if (typeof value !== "string" || value.trim().length > maxLength || value.includes("\0")) {
      return res.status(400).json({ message: `Invalid ${field}. Use up to ${maxLength} characters.` });
    }
    data[field] = value.trim() || null;
  }

  const cover = req.files?.coverImage?.[0];
  const menu = req.files?.sampleMenu?.[0];
  const coverExtension = cover && profileFileExtension(cover, false);
  const menuExtension = menu && profileFileExtension(menu, true);
  if (cover && !coverExtension) {
    return res.status(400).json({ message: "Cover photos must be JPEG, PNG, WebP, or GIF images." });
  }
  if (menu && !menuExtension) {
    return res.status(400).json({ message: "Sample menus must be JPEG, PNG, WebP, GIF, or PDF files." });
  }

  const pendingFiles = [];
  let result;
  try {
    if (cover) data.coverImageUrl = await saveProfileFile(cover, coverExtension, pendingFiles);
    if (menu) data.sampleMenuUrl = await saveProfileFile(menu, menuExtension, pendingFiles);

    result = await prisma.$transaction(async (tx) => {
      // Serialize replacements so each save only deletes the files it supersedes.
      const [previous] = await tx.$queryRaw`
        SELECT cover_image_url AS "coverImageUrl", sample_menu_url AS "sampleMenuUrl"
        FROM restaurants WHERE id = ${id} FOR UPDATE
      `;
      if (!previous) return null;
      const restaurant = await tx.restaurant.update({ where: { id }, data, select: profileFields });
      return {
        restaurant,
        replacedFiles: [
          cover && previous.coverImageUrl,
          menu && previous.sampleMenuUrl,
        ],
      };
    });
  } catch (error) {
    await removeProfileFiles(pendingFiles);
    console.error("Unable to update restaurant profile:", error);
    return res.status(500).json({ message: "Unable to save restaurant profile" });
  }

  if (!result) {
    await removeProfileFiles(pendingFiles);
    return res.status(404).json({ message: "Restaurant not found" });
  }
  await removeProfileFiles(result.replacedFiles.filter(Boolean));
  return res.json(result.restaurant);
}
