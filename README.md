# STRYDE — Move Beyond Ordinary

A premium, futuristic full-stack footwear e-commerce platform built with **React**, **Vite**, **Bootstrap 5**, **Node.js**, **Express**, and **SQLite (`node:sqlite`)**.

## Highlights

- **Editorial Storefront**: Charcoal (`#111111`), Off White (`#F5F3EE`), Electric Lime (`#D9FF43`), Graphite (`#777777`), Pure White (`#FFFFFF`) with bold typography (`Syne`, `Space Grotesk`, `Inter`).
- **96 Unique Footwear Products across 11 Categories**: Lifestyle Sneakers, Running Shoes, Basketball Shoes, Football Boots, Training Shoes, Formal Shoes, Casual Shoes, Boots, Slides, Sandals, Kids Footwear.
- **Unique Real Shoe Photography**: Every seeded product uses verified, deduplicated studio/editorial footwear photography plus bespoke generated hero & campaign visuals in `client/public/images/`.
- **Full Shop Engine**: Category, brand, price, UK size, color, gender/collection, availability, search, sorting, grid/list views, and pagination — all queried directly from SQLite.
- **Dynamic Product Details**: Gallery + thumbnails, technical specifications, color selection, real-time UK size stock matrix, quantity selector, wishlist toggle, related products, and live customer reviews.
- **Persistent Shopping Cart & Cash on Delivery Checkout**: Validates live stock server-side, generates unique order IDs (`STR-YYMMDD-XXXXX`), and atomically decrements size-specific inventory inside SQLite transactions.
- **Independent Admin Panel (`/admin/*`)**:
  - `/admin/login`
  - `/admin/dashboard` (KPI cards, Recharts revenue & category charts, recent orders, best-selling shoes, inventory alerts)
  - `/admin/products` (Add, edit, delete, multi-image file upload, UK size stock matrix, flags)
  - `/admin/categories` (CRUD)
  - `/admin/orders` (Search, filter, inspect, update status: Pending → Confirmed → Processing → Shipped → Delivered → Cancelled)
  - `/admin/inventory` (Size-specific stock control)
  - `/admin/customers` (Customer directory & lifetime spend)
  - `/admin/reviews` (Approve, feature, delete reviews)
  - `/admin/settings` (Store config & password update)

## Security Features

- `bcrypt` (`bcryptjs`) password hashing
- Protected admin API routes with `express-session` (`HttpOnly`, `SameSite=lax`)
- `helmet` security headers
- `express-rate-limit` on API, mutations, and admin login
- Parameterized SQL queries across all controllers
- Secure `multer` image uploads (type, extension, and 6MB size validation)
- Environment-based configuration via `server/.env`

## Quick Start

### 1. Install Dependencies
```bash
npm run install:all
```

### 2. Seed SQLite Database (96 products, 11 categories, 20 demo orders, 10 customers)
```bash
npm run seed
```

### 3. Run Development Servers
In terminal 1 (Backend API on `http://localhost:5000`):
```bash
npm run dev:server
```
In terminal 2 (Frontend Vite on `http://localhost:5173`):
```bash
npm run dev:client
```

### 4. Production Build & Single-Server Start
```bash
npm run build
npm start
```
Then open `http://localhost:5000`.

## Demo Admin Credentials

- **URL**: `/admin/login`
- **Email**: `admin@stryde.com`
- **Password**: `StrydeAdmin@2026`

## Project Structure

```
e:\shoes\
├── client/
│   ├── public/images/         # Bespoke STRYDE hero & campaign images
│   └── src/
│       ├── api/               # Fetch client & formatting utilities
│       ├── components/        # Navbar, Footer, ProductCard, CartDrawer, QuickAddModal, AdminLayout
│       ├── context/           # Cart, Wishlist, Auth, Toast providers
│       ├── pages/             # Home, Shop, ProductDetail, Cart, Checkout, Confirmation, Wishlist, About
│       ├── pages/admin/       # All 9 independent admin pages
│       └── styles/            # theme.css (storefront) & admin.css (dashboard)
└── server/
    ├── config/                # env.js, db.js (SQLite WAL + transactions)
    ├── controllers/           # Auth, Products, Categories, Orders, Admin/Analytics
    ├── db/                    # schema.sql, seed.js, shoe-images.json
    ├── middleware/            # requireAdmin, secure multer upload
    ├── routes/                # api.js (public), admin.js (protected)
    ├── uploads/               # Admin-uploaded product photographs
    └── index.js               # Express entry point
```
