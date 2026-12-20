# VEE N DEE — 3D Custom Apparel & DTF Print Studio

> **YOUR DESIGN. YOUR STYLE. WEAR YOUR CREATIVITY.**
>
> A full-stack interactive 3D garment customizer, Direct-to-Film (DTF) print studio storefront, and order management platform built with Next.js 15, React Three Fiber, and TypeScript.

![Next.js](https://img.shields.io/badge/Next.js-15.2-000000?style=flat-square&logo=next.js)
![React](https://img.shields.io/badge/React-19-149ECA?style=flat-square&logo=react)
![TypeScript](https://img.shields.io/badge/TypeScript-5.7-3178C6?style=flat-square&logo=typescript&logoColor=white)
![Three.js](https://img.shields.io/badge/Three.js-R3F%20v9-000000?style=flat-square&logo=three.js)
![Tailwind CSS](https://img.shields.io/badge/Tailwind%20CSS-4.0-06B6D4?style=flat-square&logo=tailwindcss&logoColor=white)
![MySQL](https://img.shields.io/badge/MySQL-8.0%2B%20Schema-4479A1?style=flat-square&logo=mysql&logoColor=white)

---

## Overview

**VEE N DEE DTF Studio** combines a cinematic streetwear storefront with a production-ready 3D apparel customization workspace. Customers can upload PNG, JPEG, or SVG artwork, place and transform multiple layers across garment print zones in real time, validate print resolution before ordering, see instant quantity-tiered pricing, save designs to their private session, and submit custom or bulk print orders.

An integrated `/admin` dashboard lets studio operators manage garments, upload custom `.glb` 3D models, configure zone-based pricing and PPI thresholds, and track orders through production.

---

## Key Features

### Interactive 3D Customizer (`/customizer`)
- **Real-Time 3D Garment Rendering:** Renders custom `.glb` apparel models (regular-fit tee, oversized tee, hoodie) with a procedural 3D fallback (`GLBGarment` & `ProceduralGarment`) using Three.js and React Three Fiber.
- **Multi-Zone Texture Compositing:** Dedicated print zones (`front`, `back`, `left_sleeve`, `right_sleeve`) composited dynamically onto garment surfaces via `ZoneTextureCompositor`.
- **Multi-Layer Artwork Controls:** Upload PNG, JPEG, or SVG artwork (`sharp`-backed processing), adjust physical dimensions in centimeters, reposition, rotate, and stack layers per zone.

### Automated Print Quality Checker
- **Effective PPI / DPI Analysis:** Calculates real-time print resolution against configurable studio thresholds (defaults: `300 PPI` recommended, `150 PPI` warning; SVGs treated as crisp vector artwork).
- **Rotation-Aware Bounds Detection:** Flags artwork that extends beyond a print zone's physical `maxWidthCm × maxHeightCm` safe area, accounting for layer rotation.
- **Pre-Order Acknowledgement:** Captures a structured quality summary snapshot on every submitted order.

### Dynamic Pricing Engine
- **Flexible Zone Pricing Models:** Supports `fixed`, `per_dimension` (cm), and `per_area` (cm²) pricing per print zone.
- **Bulk Quantity Tiers & Add-Ons:** Automatic tiered discounts (e.g., 10+, 25+, 50+ units) and configurable extras (inside neck labels, individual polybagging).

### Storefront, Saved Designs & Order Tracking
- **Cinematic Landing Experience (`/`):** 3D hero showcase, DTF transfer process breakdown, macro fabric quality showcase, shop collections, custom & bulk order flows, and WhatsApp enquiry integration.
- **Private Customer Sessions:** Signed `HttpOnly` cookie sessions (`vnd_customer_ref`) allow customers to save/reopen designs (`/designs`) and track submitted orders (`/orders`) without exposing other users' data.

### Admin Dashboard (`/admin`)
- **Protected Access:** HMAC-SHA256 signed `HttpOnly` session cookies (`vnd_admin_session`).
- **Catalogue & Model Management:** Create/edit garments, upload `.glb` 3D meshes, and configure colors, sizes, styles, and print zones.
- **Pricing & Order Operations:** Update global pricing rules and move orders through `pending_review → confirmed → in_production → completed` (or `cancelled`).

### Optional Local AI Service
- Connects to a self-hosted AI microservice when `LOCAL_AI_SERVICE_URL` is configured, enabling optional **background removal**, **upscaling**, **quality assist**, and **placement recommendations**.
- **Non-Destructive & Resilient:** AI outputs are always returned as separate suggestions and never overwrite original customer artwork. All studio features operate normally when the AI service is offline or unconfigured.

---

## Tech Stack

| Layer | Technologies |
| :--- | :--- |
| **Framework** | Next.js 15 (App Router), React 19, TypeScript 5.7 |
| **3D & Motion** | Three.js, `@react-three/fiber`, `@react-three/drei`, Framer Motion |
| **Styling & UI** | Tailwind CSS 4 (`@tailwindcss/postcss`), Lucide React |
| **State & Validation** | Zustand 5, Zod 4 |
| **Media Processing** | Sharp (artwork inspection & raster processing) |
| **Persistence** | Local JSON store (`data/studio-db.json`) for zero-config dev; MySQL 8.0+ production schema (`db/schema.sql`) |
| **Object Storage** | Local filesystem (`storage/uploads` via `/api/files/[...key]`); S3/R2-ready abstraction (`STORAGE_PROVIDER`) |

---

## Project Structure

```text
vindee_DFD_Web/
├── db/
│   └── schema.sql                 # Production MySQL 8.0+ schema & seed defaults
├── public/
│   ├── media/                     # Storefront showcase videos (hero, DTF transfer, macro fabric)
│   └── models/                    # Built-in 3D garment GLB models (tee, oversized tee, hoodie)
├── src/
│   ├── app/
│   │   ├── page.tsx               # Main storefront landing page
│   │   ├── products/              # Garment catalogue view
│   │   ├── customizer/            # Interactive 3D garment studio
│   │   ├── designs/               # Customer saved designs
│   │   ├── orders/                # Customer order history & status
│   │   ├── admin/                 # Protected admin operations dashboard
│   │   └── api/                   # REST API routes (garments, pricing, uploads, designs, orders, ai, files, admin)
│   ├── components/
│   │   ├── customizer/            # 3D canvas, GLB/procedural garments, texture compositor, layer/quality/pricing panels
│   │   └── ...                    # Storefront sections, navigation, enquiry bag, 3D hero
│   ├── config/
│   │   └── brand.ts               # Brand identity, WhatsApp/social links, sample showcase items
│   ├── lib/
│   │   ├── ai/                    # Optional local AI microservice client
│   │   ├── auth/                  # HMAC-signed admin & customer session cookies
│   │   ├── db/                    # Local JSON persistence & seed data
│   │   ├── pricing/               # Zone, quantity-tier, and add-on pricing calculator
│   │   ├── quality/               # PPI/DPI & rotated bounding-box print quality checker
│   │   └── storage/               # Local / S3-compatible object storage abstraction
│   ├── store/
│   │   └── useStudioStore.ts      # Zustand customizer state store
│   └── types/
│       └── studio.ts              # Shared TypeScript domain models
├── next.config.ts
├── package.json
└── tsconfig.json
```

---

## Getting Started

### Prerequisites

- **Node.js** `20.x` or later
- **npm** `10.x` or later
- *(Optional)* **MySQL 8.0+** if deploying with the relational database schema

### 1. Install Dependencies

```bash
npm install
```

### 2. Configure Environment Variables

Create a `.env.local` file in the project root:

```env
# Admin & Session Security (replace with strong random values in production)
ADMIN_PASSWORD=your-secure-admin-password
SESSION_SECRET=your-long-random-session-secret

# Optional: MySQL 8.0+ Production Database
DATABASE_URL=mysql://user:password@127.0.0.1:3306/veendee_studio
MYSQL_HOST=127.0.0.1
MYSQL_PORT=3306
MYSQL_USER=root
MYSQL_PASSWORD=your-db-password
MYSQL_DATABASE=veendee_studio

# Object Storage: "local" (default -> /storage/uploads) or "s3"
STORAGE_PROVIDER=local

# Optional: Local AI Microservice (leave blank to run without AI features)
LOCAL_AI_SERVICE_URL=
```

> **Note:** In local development, if `ADMIN_PASSWORD` is omitted, the app falls back to a built-in dev password (`veendee-admin-dev`). Always set strong values for `ADMIN_PASSWORD` and `SESSION_SECRET` before deploying.

### 3. Run the Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) to view the storefront, [http://localhost:3000/customizer](http://localhost:3000/customizer) to launch the 3D studio, and [http://localhost:3000/admin](http://localhost:3000/admin) for the admin console.

---

## Database & Storage

- **Zero-Config Development Mode:** On first run, the app automatically seeds `data/studio-db.json` with default garments and pricing settings, and saves uploaded artworks/models to `storage/uploads/` (both directories are git-ignored).
- **Production MySQL Schema:** Apply [`db/schema.sql`](db/schema.sql) to provision the full MySQL 8.0+ schema (`admin_users`, `admin_sessions`, `garments`, `print_zones`, `pricing_settings`, `artworks`, `saved_designs`, `orders`, and `order_status_history`):

```bash
mysql -u root -p < db/schema.sql
```

---

## API Overview

| Endpoint | Methods | Description |
| :--- | :--- | :--- |
| `/api/garments` | `GET`, `POST` | List active garments; create garments (admin) |
| `/api/garments/[id]` | `GET`, `PATCH`, `DELETE` | Fetch, update, or remove a garment |
| `/api/pricing` | `GET`, `PUT` | Retrieve or update global pricing & PPI settings |
| `/api/uploads/artwork` | `POST` | Upload & inspect PNG/JPEG/SVG customer artwork |
| `/api/uploads/glb` | `POST` | Upload custom `.glb` 3D garment models (admin) |
| `/api/files/[...key]` | `GET` | Securely stream stored uploads with path-traversal protection |
| `/api/designs` & `/api/designs/[id]` | `GET`, `POST`, `PATCH`, `DELETE` | Save, load, and manage customer designs |
| `/api/orders` & `/api/orders/[id]` | `GET`, `POST`, `PATCH` | Submit custom orders and update production status |
| `/api/admin/auth` | `GET`, `POST`, `DELETE` | Admin session check, login, and logout |
| `/api/ai/status` & `/api/ai/process` | `GET`, `POST` | Check local AI service health and run optional AI actions |

---

## Brand Customization

Update business contact details, WhatsApp enquiry number, social links, and storefront showcase items in [`src/config/brand.ts`](src/config/brand.ts):

- `BRAND.contact.whatsappNumber` — International format without `+` (e.g. `"94771234567"`)
- `BRAND.contact.telephoneDisplay`, `facebookUrl`, `instagramUrl`, `address`
- `SAMPLE_PRODUCTS` — Replace sample showcase items with verified catalog inventory

---

## Available Scripts

| Command | Description |
| :--- | :--- |
| `npm run dev` | Start the Next.js development server |
| `npm run build` | Create an optimized production build |
| `npm run start` | Start the production server |
| `npm run lint` | Run ESLint across the project |

---

## License

Private / Proprietary — **VEE N DEE DTF Studio**. All rights reserved.
