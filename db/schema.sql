-- ============================================================================
-- VEE N DEE — 3D Custom Apparel Design Studio
-- Complete Production MySQL 8.0+ Schema
-- ============================================================================

CREATE DATABASE IF NOT EXISTS veendee_studio
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE veendee_studio;

-- ----------------------------------------------------------------------------
-- 1. Admin Users & Sessions (Protected /admin access)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS admin_users (
  id CHAR(36) PRIMARY KEY DEFAULT (UUID()),
  email VARCHAR(191) NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL,
  display_name VARCHAR(120) NOT NULL,
  role ENUM('admin', 'operator') NOT NULL DEFAULT 'admin',
  active TINYINT(1) NOT NULL DEFAULT 1,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS admin_sessions (
  id CHAR(36) PRIMARY KEY DEFAULT (UUID()),
  admin_user_id CHAR(36) NOT NULL,
  token_hash VARCHAR(255) NOT NULL UNIQUE,
  expires_at DATETIME NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_admin_sessions_user
    FOREIGN KEY (admin_user_id) REFERENCES admin_users(id) ON DELETE CASCADE,
  INDEX idx_admin_sessions_expires (expires_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ----------------------------------------------------------------------------
-- 2. Garments Catalogue (Data-driven 3D configurable apparel)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS garments (
  id VARCHAR(100) PRIMARY KEY,
  slug VARCHAR(150) NOT NULL UNIQUE,
  name VARCHAR(160) NOT NULL,
  category VARCHAR(80) NOT NULL,
  description TEXT NOT NULL,
  glb_model_path VARCHAR(500) NULL,
  silhouette_preset ENUM('regular', 'oversized', 'hoodie') NOT NULL DEFAULT 'regular',
  colors JSON NOT NULL,
  sizes JSON NOT NULL,
  style_options JSON NOT NULL,
  base_price DECIMAL(10, 2) NULL,
  currency VARCHAR(10) NOT NULL DEFAULT 'USD',
  material_settings JSON NOT NULL,
  is_sample_placeholder TINYINT(1) NOT NULL DEFAULT 1,
  active TINYINT(1) NOT NULL DEFAULT 1,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CHECK (base_price IS NULL OR base_price >= 0),
  INDEX idx_garments_active_category (active, category)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ----------------------------------------------------------------------------
-- 3. Print Zones (Garment-specific 3D surface mappings & print rates)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS print_zones (
  id VARCHAR(120) PRIMARY KEY,
  garment_id VARCHAR(100) NOT NULL,
  zone_key VARCHAR(64) NOT NULL,
  name VARCHAR(100) NOT NULL,
  side ENUM('front', 'back', 'left_sleeve', 'right_sleeve') NOT NULL,
  max_width_cm DECIMAL(6, 2) NOT NULL,
  max_height_cm DECIMAL(6, 2) NOT NULL,
  surface_mapping JSON NOT NULL,
  pricing_method ENUM('fixed', 'per_dimension', 'per_area') NOT NULL DEFAULT 'fixed',
  fixed_price DECIMAL(10, 2) NULL,
  price_per_sq_cm DECIMAL(10, 4) NULL,
  price_per_cm DECIMAL(10, 4) NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  UNIQUE KEY uq_garment_zone (garment_id, zone_key),
  CONSTRAINT fk_print_zones_garment
    FOREIGN KEY (garment_id) REFERENCES garments(id) ON DELETE CASCADE,
  CHECK (max_width_cm > 0 AND max_height_cm > 0),
  INDEX idx_print_zones_garment (garment_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ----------------------------------------------------------------------------
-- 4. Global Pricing & Quality Threshold Settings
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS pricing_settings (
  id VARCHAR(32) PRIMARY KEY DEFAULT 'default',
  currency VARCHAR(10) NOT NULL DEFAULT 'USD',
  pricing_enabled TINYINT(1) NOT NULL DEFAULT 1,
  quantity_tiers JSON NOT NULL,
  extra_options JSON NOT NULL,
  recommended_ppi INT NOT NULL DEFAULT 300,
  warning_ppi INT NOT NULL DEFAULT 150,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CHECK (recommended_ppi >= 72 AND warning_ppi >= 50)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ----------------------------------------------------------------------------
-- 5. Uploaded Customer Artworks (Immutable original files + optional preview)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS artworks (
  id VARCHAR(100) PRIMARY KEY,
  customer_ref VARCHAR(120) NOT NULL,
  original_filename VARCHAR(255) NOT NULL,
  mime_type ENUM('image/png', 'image/jpeg', 'image/svg+xml') NOT NULL,
  storage_key VARCHAR(500) NOT NULL,
  raster_preview_key VARCHAR(500) NULL,
  file_size_bytes INT UNSIGNED NOT NULL,
  width_px INT UNSIGNED NOT NULL,
  height_px INT UNSIGNED NOT NULL,
  dpi_metadata INT UNSIGNED NULL,
  has_alpha TINYINT(1) NOT NULL DEFAULT 0,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_artworks_customer (customer_ref, created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ----------------------------------------------------------------------------
-- 6. Saved Customer Designs
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS saved_designs (
  id VARCHAR(100) PRIMARY KEY,
  customer_ref VARCHAR(120) NOT NULL,
  name VARCHAR(160) NOT NULL,
  garment_id VARCHAR(100) NOT NULL,
  color_id VARCHAR(80) NOT NULL,
  size VARCHAR(32) NOT NULL,
  style_option VARCHAR(100) NOT NULL DEFAULT '',
  quantity INT UNSIGNED NOT NULL DEFAULT 1,
  selected_extras JSON NOT NULL,
  layers JSON NOT NULL,
  preview_image_key VARCHAR(500) NULL,
  pricing_snapshot JSON NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_saved_designs_garment
    FOREIGN KEY (garment_id) REFERENCES garments(id) ON DELETE RESTRICT,
  CHECK (quantity >= 1 AND quantity <= 5000),
  INDEX idx_saved_designs_customer (customer_ref, updated_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ----------------------------------------------------------------------------
-- 7. Submitted Customer Orders & Status Audit Trail
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS orders (
  id VARCHAR(100) PRIMARY KEY,
  order_number VARCHAR(64) NOT NULL UNIQUE,
  customer_ref VARCHAR(120) NOT NULL,
  customer_name VARCHAR(160) NOT NULL,
  customer_contact VARCHAR(100) NOT NULL,
  customer_email VARCHAR(191) NOT NULL DEFAULT '',
  notes TEXT NOT NULL,
  design_id VARCHAR(100) NULL,
  garment_id VARCHAR(100) NOT NULL,
  garment_name VARCHAR(160) NOT NULL,
  color_id VARCHAR(80) NOT NULL,
  color_name VARCHAR(100) NOT NULL,
  size VARCHAR(32) NOT NULL,
  style_option VARCHAR(100) NOT NULL DEFAULT '',
  quantity INT UNSIGNED NOT NULL,
  selected_extras JSON NOT NULL,
  layers JSON NOT NULL,
  preview_image_key VARCHAR(500) NULL,
  quality_warnings_acknowledged TINYINT(1) NOT NULL DEFAULT 0,
  quality_summary JSON NOT NULL,
  pricing_snapshot JSON NOT NULL,
  status ENUM('pending_review', 'confirmed', 'in_production', 'completed', 'cancelled')
    NOT NULL DEFAULT 'pending_review',
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_orders_design
    FOREIGN KEY (design_id) REFERENCES saved_designs(id) ON DELETE SET NULL,
  CONSTRAINT fk_orders_garment
    FOREIGN KEY (garment_id) REFERENCES garments(id) ON DELETE RESTRICT,
  CHECK (quantity >= 1 AND quantity <= 5000),
  INDEX idx_orders_customer (customer_ref, created_at),
  INDEX idx_orders_status (status, created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS order_status_history (
  id CHAR(36) PRIMARY KEY DEFAULT (UUID()),
  order_id VARCHAR(100) NOT NULL,
  previous_status VARCHAR(40) NULL,
  new_status VARCHAR(40) NOT NULL,
  changed_by VARCHAR(120) NOT NULL DEFAULT 'admin',
  note TEXT NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_order_history_order
    FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE CASCADE,
  INDEX idx_order_history_order (order_id, created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ----------------------------------------------------------------------------
-- Default Pricing Settings Row (Safe idempotent insert)
-- ----------------------------------------------------------------------------
INSERT IGNORE INTO pricing_settings (
  id, currency, pricing_enabled, quantity_tiers, extra_options, recommended_ppi, warning_ppi
) VALUES (
  'default',
  'USD',
  1,
  JSON_ARRAY(
    JSON_OBJECT('minQty', 10, 'discountPercent', 10, 'label', '10+ Units (Sample Tier)'),
    JSON_OBJECT('minQty', 25, 'discountPercent', 18, 'label', '25+ Units (Sample Tier)'),
    JSON_OBJECT('minQty', 50, 'discountPercent', 25, 'label', '50+ Units (Sample Tier)')
  ),
  JSON_ARRAY(
    JSON_OBJECT('id', 'inside-neck-label', 'name', 'Custom Inside Neck Print (Sample)', 'price', 3.0),
    JSON_OBJECT('id', 'individual-polybag', 'name', 'Individual Fold & Bag (Sample)', 'price', 1.5)
  ),
  300,
  150
);
