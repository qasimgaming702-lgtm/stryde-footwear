import bcrypt from 'bcryptjs';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { db, initSchema, withTransaction } from '../config/db.js';
import { env } from '../config/env.js';
import { slugify } from '../utils/helpers.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const imageCatalogPath = path.resolve(__dirname, './shoe-images.json');
const imageCatalog = JSON.parse(fs.readFileSync(imageCatalogPath, 'utf8'));

initSchema();

const CATEGORIES = [
  { name: 'Lifestyle Sneakers', slug: 'lifestyle-sneakers', description: 'Architectural everyday silhouettes built for city streets.', order: 1 },
  { name: 'Running Shoes', slug: 'running-shoes', description: 'Carbon-plated energy return engineered for velocity.', order: 2 },
  { name: 'Basketball Shoes', slug: 'basketball-shoes', description: 'High-impact court containment and explosive lift.', order: 3 },
  { name: 'Football Boots', slug: 'football-boots', description: 'Precision-knit traction built for pitch dominance.', order: 4 },
  { name: 'Training Shoes', slug: 'training-shoes', description: 'Multi-directional stability for high-output sessions.', order: 5 },
  { name: 'Formal Shoes', slug: 'formal-shoes', description: 'Refined full-grain leather with modern ergonomic cushioning.', order: 6 },
  { name: 'Casual Shoes', slug: 'casual-shoes', description: 'Effortless minimalist footwear for off-duty movement.', order: 7 },
  { name: 'Boots', slug: 'boots', description: 'Weather-sealed rugged luxury engineered for all terrain.', order: 8 },
  { name: 'Slides', slug: 'slides', description: 'Sculpted dual-density recovery comfort.', order: 9 },
  { name: 'Sandals', slug: 'sandals', description: 'Breathable architectural straps and anatomical footbeds.', order: 10 },
  { name: 'Kids Footwear', slug: 'kids-footwear', description: 'Lightweight durability scaled for the next generation.', order: 11 },
];

const COLOR_PALETTES = [
  [{ name: 'Obsidian Black', hex: '#111111' }, { name: 'Off White', hex: '#F5F3EE' }, { name: 'Electric Lime', hex: '#D9FF43' }],
  [{ name: 'Pure White', hex: '#FFFFFF' }, { name: 'Graphite', hex: '#666666' }],
  [{ name: 'Charcoal', hex: '#222222' }, { name: 'Slate Grey', hex: '#888E96' }, { name: 'Crimson', hex: '#C82828' }],
  [{ name: 'Sand Stone', hex: '#D4C7B4' }, { name: 'Espresso', hex: '#3D2B1F' }],
  [{ name: 'Triple Black', hex: '#0D0D0D' }, { name: 'Volt Lime', hex: '#D9FF43' }],
  [{ name: 'Cloud White', hex: '#EFECE6' }, { name: 'Cobalt Blue', hex: '#1E4DB7' }],
  [{ name: 'Olive Tactical', hex: '#4B5338' }, { name: 'Carbon', hex: '#1C1C1E' }],
  [{ name: 'Cognac Tan', hex: '#A05A2C' }, { name: 'Onyx', hex: '#1A1A1A' }],
];

const PRODUCT_CATALOG = {
  'lifestyle-sneakers': [
    ['STRYDE Aether Low 01', 'STRYDE', 165, 139, 'Unisex', 'Aero-Core'],
    ['STRYDE Mono Pulse', 'STRYDE', 155, null, 'Unisex', 'Minimalist'],
    ['Nike Air Force Flux', 'Nike', 145, 129, 'Unisex', 'Street Icon'],
    ['Adidas Forum Tech', 'Adidas', 135, null, 'Unisex', 'Archive'],
    ['New Balance 990 Horizon', 'New Balance', 210, null, 'Unisex', 'Heritage'],
    ['Puma Velocity RS-X', 'Puma', 128, 99, 'Unisex', 'Future Retro'],
    ['STRYDE Kinetic Zero', 'STRYDE', 185, null, 'Unisex', 'Limited Lab'],
    ['ASICS Gel Kayano Drift', 'ASICS', 172, 149, 'Unisex', 'Tech Runner'],
    ['Nike Dunk Low Slate', 'Nike', 138, null, 'Men', 'Street Icon'],
    ['Adidas Samba Neo', 'Adidas', 125, null, 'Women', 'Archive'],
  ],
  'running-shoes': [
    ['STRYDE Velocity Runner', 'STRYDE', 195, 165, 'Unisex', 'Carbon Lab'],
    ['STRYDE Stride Carbon Pro', 'STRYDE', 245, null, 'Unisex', 'Carbon Lab'],
    ['Nike Vaporfly Apex', 'Nike', 260, 229, 'Unisex', 'Race Day'],
    ['Adidas Adizero Tempo', 'Adidas', 190, null, 'Men', 'Race Day'],
    ['ASICS Novablast 5 Pulse', 'ASICS', 168, 144, 'Women', 'Distance'],
    ['New Balance FuelCell Edge', 'New Balance', 215, null, 'Unisex', 'Race Day'],
    ['Hoka Clifton Cloud 9', 'Hoka', 162, null, 'Women', 'Distance'],
    ['STRYDE Aero Marathon X', 'STRYDE', 225, 195, 'Unisex', 'Carbon Lab'],
    ['Puma Deviate Nitro 3', 'Puma', 182, null, 'Men', 'Tempo'],
    ['Saucony Endorphin Shift', 'Saucony', 175, 148, 'Unisex', 'Distance'],
  ],
  'basketball-shoes': [
    ['STRYDE Elevate High 01', 'STRYDE', 198, null, 'Men', 'Court Ops'],
    ['Jordan Flight Zenith', 'Jordan', 220, 189, 'Men', 'Signature'],
    ['Nike LeBron Kinetic 22', 'Nike', 210, null, 'Men', 'Signature'],
    ['Adidas Harden Volt', 'Adidas', 178, 149, 'Men', 'Court Ops'],
    ['STRYDE Apex Dunk Low', 'STRYDE', 165, null, 'Unisex', 'Court Ops'],
    ['Puma MB.04 Neon Drift', 'Puma', 155, null, 'Unisex', 'Signature'],
    ['Nike KD Hyper Grip', 'Nike', 172, 145, 'Men', 'Court Ops'],
    ['Under Armour Curry Flow', 'Under Armour', 185, null, 'Men', 'Signature'],
    ['Jordan Retro Court Mid', 'Jordan', 195, null, 'Unisex', 'Archive'],
  ],
  'football-boots': [
    ['STRYDE Phantom Strike FG', 'STRYDE', 210, 179, 'Men', 'Pitch Control'],
    ['Nike Mercurial Vapor Elite', 'Nike', 265, null, 'Unisex', 'Speed'],
    ['Adidas Predator Accuracy', 'Adidas', 240, 199, 'Men', 'Pitch Control'],
    ['Puma Future Ultimate Knit', 'Puma', 225, null, 'Unisex', 'Agility'],
    ['STRYDE Carbon Blade AG', 'STRYDE', 195, null, 'Men', 'Speed'],
    ['Nike Tiempo Legend Luxe', 'Nike', 230, null, 'Men', 'Heritage'],
    ['Adidas X Crazyfast.1', 'Adidas', 245, 210, 'Unisex', 'Speed'],
    ['New Balance Tekela Pro', 'New Balance', 215, null, 'Men', 'Agility'],
  ],
  'training-shoes': [
    ['STRYDE Torque Cross 01', 'STRYDE', 150, 129, 'Unisex', 'Gym Lab'],
    ['Nike Metcon 9 Stability', 'Nike', 160, null, 'Unisex', 'Cross Train'],
    ['Adidas Dropset Force', 'Adidas', 145, 119, 'Men', 'Strength'],
    ['Reebok Nano X4 Core', 'Reebok', 152, null, 'Unisex', 'Cross Train'],
    ['STRYDE Flex Lift Women', 'STRYDE', 142, null, 'Women', 'Strength'],
    ['Under Armour TriBase Pro', 'Under Armour', 138, null, 'Men', 'Gym Lab'],
    ['Puma Fuse 3.0 Kinetic', 'Puma', 128, 105, 'Unisex', 'Gym Lab'],
    ['Nike Free Metcon Air', 'Nike', 148, null, 'Women', 'Cross Train'],
  ],
  'formal-shoes': [
    ['STRYDE Atelier Oxford', 'STRYDE', 225, null, 'Men', 'Executive'],
    ['STRYDE Corso Monk Strap', 'STRYDE', 240, 199, 'Men', 'Executive'],
    ['Clarks Bespoke Derby', 'Clarks', 175, null, 'Men', 'Heritage'],
    ['Cole Haan ZeroGrand Wingtip', 'Cole Haan', 210, 179, 'Men', 'Modern Classic'],
    ['STRYDE Noir Penny Loafer', 'STRYDE', 195, null, 'Unisex', 'Executive'],
    ['Aldo Milano Leather Brogue', 'Aldo', 158, null, 'Men', 'Modern Classic'],
    ['STRYDE Sovereign Chelsea', 'STRYDE', 235, null, 'Men', 'Executive'],
    ['ECCO Helsinki Cap Toe', 'ECCO', 188, 155, 'Men', 'Heritage'],
  ],
  'casual-shoes': [
    ['STRYDE Drift Suede Low', 'STRYDE', 135, 112, 'Unisex', 'Everyday'],
    ['Vans Old Skool Luxe', 'Vans', 88, null, 'Unisex', 'Skate Classic'],
    ['Converse Chuck 70 Canvas', 'Converse', 98, 84, 'Unisex', 'Heritage'],
    ['Clarks Wallabee Sand', 'Clarks', 165, null, 'Unisex', 'Heritage'],
    ['Adidas Stan Smith Prime', 'Adidas', 110, null, 'Unisex', 'Minimalist'],
    ['STRYDE Nomad Slip-On', 'STRYDE', 118, 95, 'Men', 'Everyday'],
    ['New Balance 574 Core', 'New Balance', 105, null, 'Women', 'Archive'],
    ['Vans Authentic Off-White', 'Vans', 78, null, 'Unisex', 'Skate Classic'],
    ['Timberland Union Loafer', 'Timberland', 142, null, 'Men', 'Everyday'],
  ],
  'boots': [
    ['STRYDE Monolith Chelsea', 'STRYDE', 265, 229, 'Unisex', 'All Terrain'],
    ['STRYDE Tundra Combat', 'STRYDE', 285, null, 'Men', 'All Terrain'],
    ['Timberland 6-Inch Classic', 'Timberland', 215, null, 'Unisex', 'Heritage'],
    ['Dr. Martens 1460 Mono', 'Dr. Martens', 198, 169, 'Unisex', 'Iconic'],
    ['Chelsea Leather Obsidian', 'Clarks', 185, null, 'Women', 'Executive'],
    ['Timberland Field Hiker', 'Timberland', 228, null, 'Men', 'Outdoor'],
    ['STRYDE Storm Tech Boot', 'STRYDE', 295, 249, 'Unisex', 'Limited Lab'],
    ['Dr. Martens Jadon Platform', 'Dr. Martens', 220, null, 'Women', 'Iconic'],
    ['ECCO Track Waterproof', 'ECCO', 240, null, 'Men', 'Outdoor'],
  ],
  'slides': [
    ['STRYDE Cloud Recovery Slide', 'STRYDE', 68, 54, 'Unisex', 'Recovery'],
    ['Adidas Adilette 22 Wave', 'Adidas', 62, null, 'Unisex', 'Recovery'],
    ['Nike Calm Mule Slide', 'Nike', 58, null, 'Unisex', 'Everyday'],
    ['Yeezy Style Sculpt Slide', 'STRYDE', 75, null, 'Unisex', 'Limited Lab'],
    ['Puma Leadcat Matte', 'Puma', 45, 36, 'Men', 'Everyday'],
    ['Under Armour Ignite Foam', 'Under Armour', 52, null, 'Unisex', 'Recovery'],
    ['STRYDE Ridge Bath Slide', 'STRYDE', 64, null, 'Women', 'Recovery'],
    ['Nike Victori One Print', 'Nike', 48, null, 'Unisex', 'Everyday'],
  ],
  'sandals': [
    ['STRYDE Nomad Trail Sandal', 'STRYDE', 112, 89, 'Unisex', 'Outdoor'],
    ['Birkenstock Arizona Suede', 'Birkenstock', 135, null, 'Unisex', 'Heritage'],
    ['Dr. Martens Gryphon Strap', 'Dr. Martens', 148, 125, 'Unisex', 'Iconic'],
    ['ECCO Offroad Lite Sandal', 'ECCO', 118, null, 'Men', 'Outdoor'],
    ['STRYDE Sol Minimal Strap', 'STRYDE', 95, null, 'Women', 'Minimalist'],
    ['Birkenstock Boston Soft', 'Birkenstock', 165, null, 'Unisex', 'Heritage'],
    ['Aldo Riviera Leather', 'Aldo', 88, 69, 'Women', 'Everyday'],
    ['Nike Canyon Adventure', 'Nike', 85, null, 'Unisex', 'Outdoor'],
  ],
  'kids-footwear': [
    ['STRYDE Junior Pulse', 'STRYDE', 82, 69, 'Kids', 'Next Gen'],
    ['Nike Air Max Kids Drift', 'Nike', 92, null, 'Kids', 'Next Gen'],
    ['Adidas Superstar Junior', 'Adidas', 78, 64, 'Kids', 'Archive'],
    ['Puma Court Flex Youth', 'Puma', 68, null, 'Kids', 'Court Ops'],
    ['New Balance 574 Kids', 'New Balance', 74, null, 'Kids', 'Heritage'],
    ['STRYDE Mini Velocity', 'STRYDE', 76, null, 'Kids', 'Carbon Lab'],
    ['Converse Chuck Youth Hi', 'Converse', 62, 52, 'Kids', 'Heritage'],
    ['Vans Old Skool Junior', 'Vans', 65, null, 'Kids', 'Skate Classic'],
    ['STRYDE Kids Trail Boot', 'STRYDE', 95, null, 'Kids', 'All Terrain'],
  ],
};

function makeSpecs(categorySlug, brand) {
  const map = {
    'running-shoes': { Upper: 'Engineered Mono-Mesh', Midsole: 'Dual-Density Nitrogen Foam', Outsole: 'Carbon-Grip Rubber', Drop: '8 mm', Weight: '238 g', Fit: 'True to Size' },
    'basketball-shoes': { Upper: 'Reinforced Knit + TPU Cage', Midsole: 'Air-Loaded Bounce Core', Outsole: 'Herringbone Court Grip', Ankle: 'High Containment', Weight: '382 g', Fit: 'True to Size' },
    'football-boots': { Upper: 'Textured Control Knit', Soleplate: 'Lightweight Pebax FG', Studs: 'Tri-Blade Traction', Lining: 'Micro-Grip Suede', Weight: '198 g', Fit: 'Snug Athletic' },
    'formal-shoes': { Upper: 'Full-Grain Italian Calfskin', Lining: 'Breathable Leather', Insole: 'Ortholite Memory Foam', Sole: 'Blake-Stitched Rubber/Leather', Construction: 'Hand-Finished', Fit: 'Standard UK' },
    'boots': { Upper: 'Water-Resistant Nubuck / Leather', Lining: 'Thermal Microfiber', Outsole: 'Lugged Vibram-Grade Rubber', Heel: '32 mm', Closure: 'Reinforced Lace / Gusset', Fit: 'True to Size' },
    'slides': { Upper: 'Bio-EVA One-Piece Mold', Footbed: 'Contoured Recovery Foam', Outsole: 'Wave Anti-Slip Tread', Water: '100% Waterproof', Weight: '148 g', Fit: 'True to Size' },
    'sandals': { Upper: 'Quick-Dry Webbing / Suede', Footbed: 'Anatomical Cork-EVA', Outsole: 'Multi-Surface Traction', Closure: 'Adjustable Hook/Buckle', Weight: '215 g', Fit: 'True to Size' },
    'kids-footwear': { Upper: 'Breathable Ripstop Mesh', Midsole: 'Cloud-Lite EVA', Outsole: 'Non-Marking Rubber', Closure: 'Elastic Lace + Strap', Durability: 'Reinforced Toe Cap', Fit: 'Room to Grow' },
  };
  return {
    Brand: brand,
    ...(map[categorySlug] || { Upper: 'Premium Technical Mesh & Leather', Midsole: 'Responsive Sculpted Foam', Outsole: 'High-Abrasion Rubber', Weight: '310 g', Origin: 'Crafted in Portugal / Vietnam', Fit: 'True to Size' }),
  };
}

function makeDescription(name, categoryName, brand) {
  return `Engineered for people who move beyond the ordinary, the ${name} from ${brand} unites sculptural ${categoryName.toLowerCase()} architecture with all-day ergonomic performance. Built with layered breathable materials, precision-tuned cushioning, and a high-traction outsole profile, it transitions effortlessly from high-tempo sessions to minimalist city styling.`;
}

function seed() {
  withTransaction(() => {
    // 1. Admin account
    const adminHash = bcrypt.hashSync(env.adminPassword, 10);
    db.prepare(`
      INSERT INTO admins (name, email, password_hash, role)
      VALUES (?, ?, ?, 'admin')
      ON CONFLICT(email) DO NOTHING
    `).run('STRYDE Director', env.adminEmail, adminHash);

    // 2. Settings
    const defaultSettings = {
      store_name: 'STRYDE',
      tagline: 'MOVE BEYOND ORDINARY.',
      support_email: 'concierge@stryde.com',
      support_phone: '+44 20 7946 0192',
      free_shipping_threshold: '150',
      shipping_fee: '12',
      currency: 'USD',
      announcement_text: 'FREE EXPRESS SHIPPING ON ORDERS OVER $150 — NEW DROP: VELOCITY CARBON LAB NOW LIVE',
      hero_headline: 'MOVE BEYOND ORDINARY.',
      hero_subheadline: 'Architectural footwear engineered for speed, presence, and modern movement.',
    };
    const upsertSetting = db.prepare(`
      INSERT INTO settings (key, value) VALUES (?, ?)
      ON CONFLICT(key) DO NOTHING
    `);
    for (const [k, v] of Object.entries(defaultSettings)) {
      upsertSetting.run(k, v);
    }

    // 3. Categories
    const existingProductsCount = Number(db.prepare('SELECT COUNT(*) AS cnt FROM products').get()?.cnt || 0);
    const catIdBySlug = {};
    for (const cat of CATEGORIES) {
      const catImages = imageCatalog[cat.slug] || [];
      const cover = catImages[0]?.url || '';
      db.prepare(`
        INSERT INTO categories (name, slug, description, image_url, display_order, is_active)
        VALUES (?, ?, ?, ?, ?, 1)
        ON CONFLICT(slug) DO UPDATE SET
          name = excluded.name,
          description = excluded.description,
          display_order = excluded.display_order
      `).run(cat.name, cat.slug, cat.description, cover, cat.order);
      const row = db.prepare('SELECT id FROM categories WHERE slug = ?').get(cat.slug);
      catIdBySlug[cat.slug] = row.id;
    }

    if (existingProductsCount >= 90) {
      console.log(`Database already has ${existingProductsCount} products. Skipping duplicate seed.`);
      return;
    }

    // Reset demo products cleanly only when under 90
    db.exec('DELETE FROM order_items; DELETE FROM orders; DELETE FROM reviews; DELETE FROM product_variants; DELETE FROM product_images; DELETE FROM products;');

    const insertProduct = db.prepare(`
      INSERT INTO products (
        name, slug, sku, brand, category_id, gender, collection, description, specs_json,
        regular_price, sale_price, colors_json, rating, review_count,
        is_featured, is_new_drop, is_trending, is_best_seller, is_limited_edition, is_active
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1)
    `);
    const insertImage = db.prepare('INSERT INTO product_images (product_id, url, alt, is_primary, sort_order) VALUES (?, ?, ?, ?, ?)');
    const insertVariant = db.prepare('INSERT INTO product_variants (product_id, size_uk, stock_qty) VALUES (?, ?, ?)');

    const insertedProducts = [];
    let globalIdx = 0;

    for (const cat of CATEGORIES) {
      const list = PRODUCT_CATALOG[cat.slug] || [];
      const pool = imageCatalog[cat.slug] || [];
      const catId = catIdBySlug[cat.slug];

      list.forEach((entry, idx) => {
        const [name, brand, regularPrice, salePrice, gender, collection] = entry;
        const slug = slugify(name);
        const sku = `STR-${cat.slug.slice(0, 3).toUpperCase()}-${String(globalIdx + 101)}`;
        const palette = COLOR_PALETTES[(globalIdx + idx) % COLOR_PALETTES.length];
        const rating = Number((4.4 + ((globalIdx * 7) % 6) * 0.1).toFixed(1));
        const reviewCount = 12 + ((globalIdx * 17) % 85);

        const isNewDrop = idx < 2 || globalIdx % 7 === 0;
        const isTrending = idx === 0 || idx === 3 || globalIdx % 6 === 0;
        const isBestSeller = idx === 1 || idx === 2 || globalIdx % 5 === 0;
        const isFeatured = idx === 0 || globalIdx % 8 === 0;
        const isLimitedEdition = collection === 'Limited Lab' || name.includes('Carbon Pro') || name.includes('Zenith') || name.includes('Storm Tech');

        const res = insertProduct.run(
          name,
          slug,
          sku,
          brand,
          catId,
          gender,
          collection,
          makeDescription(name, cat.name, brand),
          JSON.stringify(makeSpecs(cat.slug, brand)),
          regularPrice,
          salePrice,
          JSON.stringify(palette),
          rating,
          reviewCount,
          isFeatured ? 1 : 0,
          isNewDrop ? 1 : 0,
          isTrending ? 1 : 0,
          isBestSeller ? 1 : 0,
          isLimitedEdition ? 1 : 0
        );

        const productId = Number(res.lastInsertRowid);

        // Assign unique primary image + 2 gallery images from category pool
        if (pool.length > 0) {
          const primaryIdx = idx % pool.length;
          const imgUrls = [
            pool[primaryIdx]?.url,
            pool[(primaryIdx + list.length) % pool.length]?.url,
            pool[(primaryIdx + list.length * 2 + 1) % pool.length]?.url,
          ].filter((u, i, arr) => u && arr.indexOf(u) === i);

          imgUrls.forEach((url, imgOrder) => {
            insertImage.run(productId, url, `${name} - View ${imgOrder + 1}`, imgOrder === 0 ? 1 : 0, imgOrder);
          });
        }

        // Size-specific inventory (Kids uses UK 1–5; Adults use UK 6–11)
        const sizes = cat.slug === 'kids-footwear'
          ? ['1', '2', '3', '4', '5']
          : ['6', '7', '8', '9', '10', '11'];

        sizes.forEach((sizeUk, sIdx) => {
          let stock;
          if (name === 'STRYDE Velocity Runner') {
            const preset = { '6': 5, '7': 8, '8': 12, '9': 4, '10': 0, '11': 6 };
            stock = preset[sizeUk] ?? 4;
          } else if (globalIdx % 11 === 0 && sIdx < 3) {
            stock = sIdx === 0 ? 1 : 2; // intentionally low-stock products for admin alerts
          } else if ((globalIdx + sIdx) % 9 === 0) {
            stock = 0; // realistic out-of-stock size
          } else {
            stock = 3 + ((globalIdx * 3 + sIdx * 5) % 14);
          }
          insertVariant.run(productId, sizeUk, stock);
        });

        insertedProducts.push({
          id: productId,
          name,
          sku,
          brand,
          price: salePrice || regularPrice,
          regularPrice,
          image: pool[idx % pool.length]?.url || '',
          color: palette[0].name,
          sizeUk: cat.slug === 'kids-footwear' ? '3' : '8',
        });
        globalIdx++;
      });
    }

    // 4. Reviews (featured + product-specific)
    const insertReview = db.prepare(`
      INSERT INTO reviews (product_id, author_name, author_location, rating, title, comment, is_verified, is_approved, is_featured)
      VALUES (?, ?, ?, ?, ?, ?, 1, 1, ?)
    `);
    const sampleReviews = [
      ['Marcus Vance', 'London, UK', 5, 'Unmatched architectural energy', 'The Velocity Runner feels lighter than anything in my rotation. Carbon snap is immediate and the silhouette turns heads everywhere.', 1],
      ['Amina Al-Mansoor', 'Dubai, UAE', 5, 'Editorial luxury meets real comfort', 'Finally a footwear brand that treats sneakers like industrial design. Packaging, stitching, and fit are flawless straight out of the box.', 1],
      ['Kenji Takahashi', 'Tokyo, JP', 5, 'Zero break-in needed', 'Wore my Aether Low 01 for 14 hours across Shibuya on day one. Electric lime detailing hits just right without feeling loud.', 1],
      ['Elena Rostova', 'Berlin, DE', 4, 'Sleek, minimal, surprisingly rugged', 'The Monolith Chelsea handled a full week of rain without a scuff. True to UK sizing and remarkably cushioned.', 1],
      ['Daniel Okonkwo', 'Manchester, UK', 5, 'Best court lockdown this season', 'Elevate High 01 grips dusty indoor courts effortlessly. Easily rivals pairs twice the price.', 1],
      ['Sofia Morales', 'Madrid, ES', 5, 'My go-to daily rotation', 'Ordered the Cloud Recovery Slide and Aero Marathon X. Delivery was rapid and the quality exceeded expectations.', 1],
      ['Liam O’Connor', 'Dublin, IE', 5, 'Cleanest formal comfort', 'Atelier Oxford looks razor sharp with tailored trousers yet feels like a runner underneath.', 0],
      ['Hana Kim', 'Seoul, KR', 5, 'Obsessed with the proportions', 'Sculpted sole geometry is next level. Gets compliments every single time I step out.', 0],
    ];
    sampleReviews.forEach(([author, loc, rating, title, comment, featured], i) => {
      const target = insertedProducts[i % insertedProducts.length];
      insertReview.run(target.id, author, loc, rating, title, comment, featured);
    });

    // 5. Customers & Orders across last 6 months for live admin analytics
    const demoCustomers = [
      ['Marcus Vance', 'marcus.vance@example.com', '+44 7700 900112', '18 Redchurch Street', 'London', 'E2 7DP'],
      ['Amina Al-Mansoor', 'amina.m@example.com', '+971 50 482 1190', 'Villa 14, Al Wasl Rd', 'Dubai', '00000'],
      ['Kenji Takahashi', 'kenji.t@example.com', '+81 90 1122 3344', '4-12-8 Jingumae', 'Tokyo', '150-0001'],
      ['Elena Rostova', 'elena.r@example.com', '+49 170 4920112', 'Torstrasse 94', 'Berlin', '10119'],
      ['Daniel Okonkwo', 'daniel.o@example.com', '+44 7700 900441', '72 Deansgate', 'Manchester', 'M3 2FW'],
      ['Sofia Morales', 'sofia.m@example.com', '+34 612 345 678', 'Calle Serrano 48', 'Madrid', '28001'],
      ['Noah Lindqvist', 'noah.l@example.com', '+46 70 123 4567', 'Götgatan 31', 'Stockholm', '116 21'],
      ['Priya Patel', 'priya.p@example.com', '+44 7700 900778', '5 Clifton Down', 'Bristol', 'BS8 3HL'],
      ['Lucas Moreau', 'lucas.m@example.com', '+33 6 12 34 56 78', '24 Rue du Temple', 'Paris', '75004'],
      ['Zara Hussain', 'zara.h@example.com', '+92 300 411 2299', '112-B Gulberg III', 'Lahore', '54660'],
    ];

    const insertCustomer = db.prepare(`
      INSERT INTO customers (full_name, email, phone, address, city, postal_code)
      VALUES (?, ?, ?, ?, ?, ?)
    `);
    const customerIds = demoCustomers.map((c) => Number(insertCustomer.run(...c).lastInsertRowid));

    const statuses = ['Delivered', 'Delivered', 'Delivered', 'Shipped', 'Shipped', 'Processing', 'Confirmed', 'Pending', 'Pending', 'Cancelled'];
    const insertOrder = db.prepare(`
      INSERT INTO orders (
        order_number, customer_id, customer_name, customer_email, customer_phone,
        shipping_address, city, postal_code, notes, payment_method, status,
        subtotal, discount_total, shipping_fee, grand_total, created_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 'Cash on Delivery', ?, ?, ?, ?, ?, ?)
    `);
    const insertOrderItem = db.prepare(`
      INSERT INTO order_items (
        order_id, product_id, product_name, product_sku, product_image,
        color, size_uk, quantity, unit_price, regular_price, line_total
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);

    const now = new Date();
    for (let i = 0; i < 20; i++) {
      const custIdx = i % demoCustomers.length;
      const cust = demoCustomers[custIdx];
      const custId = customerIds[custIdx];
      const monthsAgo = Math.floor((19 - i) / 3.5);
      const dayOffset = (i * 4) % 26;
      const d = new Date(now.getFullYear(), now.getMonth() - monthsAgo, Math.max(1, 28 - dayOffset), 10 + (i % 9), 15);
      const createdAt = d.toISOString().slice(0, 19).replace('T', ' ');

      const itemCount = 1 + (i % 2);
      const chosen = [];
      let subtotal = 0;
      let regularTotal = 0;
      for (let j = 0; j < itemCount; j++) {
        const prod = insertedProducts[(i * 5 + j * 11) % insertedProducts.length];
        const qty = j === 0 && i % 4 === 0 ? 2 : 1;
        subtotal += prod.price * qty;
        regularTotal += prod.regularPrice * qty;
        chosen.push({ ...prod, qty, lineTotal: prod.price * qty });
      }
      const discountTotal = Math.max(0, Number((regularTotal - subtotal).toFixed(2)));
      const shippingFee = subtotal >= 150 ? 0 : 12;
      const grandTotal = Number((subtotal + shippingFee).toFixed(2));
      const orderNum = `STR-${d.getFullYear().toString().slice(-2)}${String(d.getMonth() + 1).padStart(2, '0')}-${String(1000 + i)}`;
      const status = statuses[i % statuses.length];

      const oRes = insertOrder.run(
        orderNum,
        custId,
        cust[0],
        cust[1],
        cust[2],
        cust[3],
        cust[4],
        cust[5],
        i % 3 === 0 ? 'Leave at concierge desk.' : '',
        status,
        Number(subtotal.toFixed(2)),
        discountTotal,
        shippingFee,
        grandTotal,
        createdAt
      );
      const orderId = Number(oRes.lastInsertRowid);
      for (const item of chosen) {
        insertOrderItem.run(
          orderId,
          item.id,
          item.name,
          item.sku,
          item.image,
          item.color,
          item.sizeUk,
          item.qty,
          item.price,
          item.regularPrice,
          item.lineTotal
        );
      }
    }

    // 6. Newsletter subscribers
    const insertSub = db.prepare('INSERT OR IGNORE INTO newsletter_subscribers (email) VALUES (?)');
    ['drop.vip@example.com', 'sneaker.collector@example.com', 'studio@example.com'].forEach((e) => insertSub.run(e));

    console.log(`Seeded STRYDE database successfully: ${CATEGORIES.length} categories, ${insertedProducts.length} unique products, 20 orders, 10 customers, ${sampleReviews.length} reviews.`);
  });
}

seed();
