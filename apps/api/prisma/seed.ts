// ──────────────────────────────────────────────────────────────
// prisma/seed.ts
// Seeds the database with demo products and one admin user.
// Run with: npm run db:seed
// ──────────────────────────────────────────────────────────────

import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  console.log("🌱 Seeding database...");

  // ── 1. Demo users ────────────────────────────────────────
  const hashedPassword = await bcrypt.hash("password123", 12);

  const admin = await prisma.user.upsert({
    where: { email: "admin@shop.com" },
    update: {},
    create: {
      email: "admin@shop.com",
      name: "Admin User",
      password: hashedPassword,
      role: "ADMIN",
    },
  });

  const customer = await prisma.user.upsert({
    where: { email: "customer@shop.com" },
    update: {},
    create: {
      email: "customer@shop.com",
      name: "Jane Doe",
      password: hashedPassword,
      role: "CUSTOMER",
    },
  });

  console.log(`  ✓ Users: ${admin.email} (admin), ${customer.email} (customer)`);

  // ── 2. Products (15 across 5 categories) ─────────────────
  const products = [
    // Electronics
    { name: "Wireless Noise-Cancelling Headphones", description: "Premium ANC headphones with 30hr battery life, spatial audio, and ultra-comfortable memory foam ear cushions.", price: 24999, category: "Electronics", imageUrl: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=400", stock: 50 },
    { name: "Mechanical Keyboard (Cherry MX Blue)", description: "Full-size RGB mechanical keyboard with hot-swappable switches, PBT keycaps, and USB-C connectivity.", price: 12999, category: "Electronics", imageUrl: "https://images.unsplash.com/photo-1587829741301-dc798b83add3?w=400", stock: 35 },
    { name: "4K Webcam with Ring Light", description: "Ultra-HD webcam featuring built-in ring light, auto-focus, and noise-cancelling dual microphones.", price: 8999, category: "Electronics", imageUrl: "https://images.unsplash.com/photo-1611532736597-de2d4265fba3?w=400", stock: 80 },

    // Clothing
    { name: "Merino Wool Crew Sweater", description: "Lightweight, breathable merino wool sweater. Temperature regulating and odor resistant. Machine washable.", price: 7999, category: "Clothing", imageUrl: "https://images.unsplash.com/photo-1620799140408-edc6dcb6d633?w=400", stock: 120 },
    { name: "Slim Fit Chino Pants", description: "Stretch cotton chinos with a modern slim fit. Available in khaki. Perfect for office or weekend wear.", price: 5999, category: "Clothing", imageUrl: "https://images.unsplash.com/photo-1473966968600-fa801b869a1a?w=400", stock: 200 },
    { name: "Waterproof Trail Running Jacket", description: "Lightweight, packable rain jacket with sealed seams and reflective details for trail runners.", price: 13999, category: "Clothing", imageUrl: "https://images.unsplash.com/photo-1591047139829-d91aecb6caea?w=400", stock: 45 },

    // Books
    { name: "Designing Data-Intensive Applications", description: "Martin Kleppmann's deep dive into distributed systems, databases, and stream processing architecture.", price: 3999, category: "Books", imageUrl: "https://images.unsplash.com/photo-1532012197267-da84d127e765?w=400", stock: 300 },
    { name: "The Pragmatic Programmer (20th Ed.)", description: "Timeless advice for modern software developers on craftsmanship, automation, and clean code.", price: 4499, category: "Books", imageUrl: "https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?w=400", stock: 250 },
    { name: "Atomic Habits", description: "James Clear's proven framework for building good habits and breaking bad ones, backed by science.", price: 1699, category: "Books", imageUrl: "https://images.unsplash.com/photo-1512820790803-83ca734da794?w=400", stock: 500 },

    // Home & Kitchen
    { name: "Pour-Over Coffee Maker Set", description: "Borosilicate glass carafe with reusable stainless steel filter. Brews 4 cups of café-quality coffee.", price: 3499, category: "Home & Kitchen", imageUrl: "https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?w=400", stock: 90 },
    { name: "Cast Iron Dutch Oven (5.5 Qt)", description: "Enameled cast iron dutch oven. Even heat distribution, oven-safe to 500°F. Perfect for soups and roasts.", price: 6999, category: "Home & Kitchen", imageUrl: "https://images.unsplash.com/photo-1585664811087-47f65abbad64?w=400", stock: 40 },
    { name: "Bamboo Cutting Board Set (3pc)", description: "Organic bamboo cutting boards in three sizes. Knife-friendly, antimicrobial, and sustainably sourced.", price: 2499, category: "Home & Kitchen", imageUrl: "https://images.unsplash.com/photo-1606760227091-3dd870d97f1d?w=400", stock: 150 },

    // Sports
    { name: "Yoga Mat (6mm, Non-Slip)", description: "Extra thick TPE yoga mat with alignment lines. Eco-friendly, non-toxic, and includes carrying strap.", price: 3999, category: "Sports", imageUrl: "https://images.unsplash.com/photo-1601925260368-ae2f83cf8b7f?w=400", stock: 100 },
    { name: "Adjustable Dumbbell Set (5-52 lb)", description: "Space-saving adjustable dumbbells replacing 15 sets of weights. Quick-change dial system.", price: 34999, category: "Sports", imageUrl: "https://images.unsplash.com/photo-1534438327276-14e5300c3a48?w=400", stock: 20 },
    { name: "Insulated Water Bottle (32 oz)", description: "Double-wall vacuum insulated stainless steel. Keeps drinks cold 24h or hot 12h. BPA free.", price: 2999, category: "Sports", imageUrl: "https://images.unsplash.com/photo-1602143407151-7111542de6e8?w=400", stock: 400 },
  ];

  for (const product of products) {
    await prisma.product.upsert({
      where: { name: product.name },
      update: product,
      create: product,
    });
  }

  console.log(`  ✓ Products: ${products.length} items seeded`);
  console.log("\n✅ Seed complete!");
  console.log("   Admin login:    admin@shop.com / password123");
  console.log("   Customer login: customer@shop.com / password123");
}

main()
  .catch((e) => {
    console.error("Seed failed:", e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
