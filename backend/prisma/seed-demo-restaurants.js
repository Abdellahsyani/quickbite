import bcrypt from "bcrypt";
import { prisma } from "../src/config/db.js";

const restaurants = [
  [
    "Atlas Burger",
    "Marrakech",
    "Burgers",
    [
      "Classic beef burger",
      "Spicy chicken burger",
      "French fries",
      "Onion rings",
      "Lemon iced tea",
      "Chocolate brownie",
    ],
    [58, 55, 18, 22, 18, 25],
  ],
  [
    "Mint & Clay",
    "Marrakech",
    "Main dishes",
    [
      "Chicken tagine",
      "Vegetable couscous",
      "Zaalouk",
      "Moroccan salad",
      "Mint tea",
      "Orange and cinnamon",
    ],
    [75, 65, 22, 20, 16, 24],
  ],
  [
    "Medina Pizza",
    "Fes",
    "Pizzas",
    [
      "Margherita pizza",
      "Chicken and mushroom pizza",
      "Garlic bread",
      "Garden salad",
      "Sparkling lemonade",
      "Tiramisu",
    ],
    [55, 72, 20, 25, 20, 32],
  ],
  [
    "Dar Wrap",
    "Rabat",
    "Wraps",
    [
      "Grilled chicken wrap",
      "Falafel wrap",
      "Spiced fries",
      "Hummus and pita",
      "Fresh orange juice",
      "Date cake",
    ],
    [49, 44, 18, 26, 21, 24],
  ],
  [
    "Harbor Grill",
    "Essaouira",
    "Main dishes",
    [
      "Grilled sea bass",
      "Sardine plate",
      "Roasted potatoes",
      "Carrot salad",
      "Mint lemonade",
      "Lemon tart",
    ],
    [105, 65, 25, 22, 22, 30],
  ],
  [
    "Green Bowl",
    "Casablanca",
    "Salads",
    [
      "Chickpea and quinoa bowl",
      "Chicken Caesar salad",
      "Roasted sweet potatoes",
      "Lentil soup",
      "Apple and ginger juice",
      "Coconut pudding",
    ],
    [62, 68, 24, 26, 24, 29],
  ],
  [
    "Cedar Pasta",
    "Ifrane",
    "Pastas",
    [
      "Penne arrabbiata",
      "Creamy mushroom pasta",
      "Tomato bruschetta",
      "Caesar side salad",
      "Peach iced tea",
      "Vanilla panna cotta",
    ],
    [61, 73, 24, 26, 20, 30],
  ],
  [
    "Blue Door Tacos",
    "Tangier",
    "Tacos",
    [
      "Chipotle chicken tacos",
      "Mushroom tacos",
      "Nachos",
      "Grilled corn",
      "Lime soda",
      "Cinnamon churros",
    ],
    [54, 48, 24, 20, 18, 27],
  ],
  [
    "Kasbah Brunch",
    "Agadir",
    "Breakfast",
    [
      "Shakshuka",
      "Avocado toast",
      "Roasted potatoes",
      "Seasonal fruit bowl",
      "Cappuccino",
      "Honey pancakes",
    ],
    [45, 52, 19, 22, 20, 34],
  ],
  [
    "Palm Noodles",
    "Benguerir",
    "Noodles",
    [
      "Ginger chicken noodles",
      "Sesame vegetable noodles",
      "Spring rolls",
      "Cucumber salad",
      "Hibiscus iced tea",
      "Mango sorbet",
    ],
    [59, 52, 24, 20, 19, 26],
  ],
];

async function seed() {
  if (process.env.NODE_ENV === "production") {
    throw new Error("Run this seed against a development or demo database.");
  }

  const password = process.env.QUICKBITE_DEMO_PASSWORD;
  const passwordBytes = Buffer.byteLength(password ?? "", "utf8");

  if (passwordBytes < 12 || passwordBytes > 72) {
    throw new Error(
      "Set QUICKBITE_DEMO_PASSWORD to a dedicated demo password of 12–72 bytes.",
    );
  }

  const passwordHash = await bcrypt.hash(password, 10);

  const accounts = await prisma.$transaction(async (tx) => {
    const results = [];

    for (const [
      index,
      [name, city, category, names, prices],
    ] of restaurants.entries()) {
      const number = String(index + 1).padStart(2, "0");
      const email = `quickbite-demo-${number}@example.test`;
      const existing = await tx.user.findUnique({
        where: { email },
        select: { name: true, role: true, restaurantId: true },
      });

      if (existing) {
        if (
          existing.name !== "QuickBite Demo Owner" ||
          existing.role !== "admin" ||
          !existing.restaurantId
        ) {
          throw new Error(
            `Demo login already belongs to another account: ${email}`,
          );
        }

        await tx.restaurant.update({
          where: { id: existing.restaurantId },
          data: { isDemo: true },
        });

        results.push({
          restaurant: `ID ${existing.restaurantId}`,
          email,
          status: "already seeded",
        });
        continue;
      }

      const categories = [
        category,
        category,
        "Sides",
        "Sides",
        "Drinks",
        "Desserts",
      ];

      await tx.restaurant.create({
        data: {
          name: `${name} (Demo)`,
          city,
          isDemo: true,
          users: {
            create: {
              name: "QuickBite Demo Owner",
              email,
              role: "admin",
              password: passwordHash,
            },
          },
          menuItems: {
            create: names.map((itemName, itemIndex) => ({
              name: itemName,
              price: prices[itemIndex],
              category: categories[itemIndex],
            })),
          },
        },
      });

      results.push({ restaurant: name, email, status: "created" });
    }

    return results;
  });

  console.table(accounts);
}

try {
  await seed();
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
} finally {
  await prisma.$disconnect();
}
