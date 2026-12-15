import { prisma } from "../config/db.js";
import { recommendAddOns } from "../services/recommendationService.js";

export const getRecommendation = async (req, res) => {
  try {
    const { Id, items } = req.body;
    const restaurantId = parseInt(Id, 10);
    const availableMenuItems = await prisma.menuItem.findMany({
      where: {
        restaurantId,
        isAvailable: true,
        isDeleted: false,
      },
    });
  } catch (err) {
    return res.json({ message: err.message }).status(500);
  }
};
