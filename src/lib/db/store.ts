import fs from "fs";
import path from "path";
import {
  ArtworkAsset,
  GarmentConfig,
  OrderRecord,
  OrderStatus,
  PricingSettings,
  SavedDesignRecord,
} from "@/types/studio";
import { SEED_GARMENTS, SEED_PRICING_SETTINGS } from "./seed";

interface DatabaseShape {
  garments: GarmentConfig[];
  pricingSettings: PricingSettings;
  artworks: ArtworkAsset[];
  savedDesigns: SavedDesignRecord[];
  orders: OrderRecord[];
}

const DATA_DIR = path.join(process.cwd(), "data");
const DB_FILE = path.join(DATA_DIR, "studio-db.json");

function ensureDbFile(): DatabaseShape {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  if (!fs.existsSync(DB_FILE)) {
    const initial: DatabaseShape = {
      garments: SEED_GARMENTS,
      pricingSettings: SEED_PRICING_SETTINGS,
      artworks: [],
      savedDesigns: [],
      orders: [],
    };
    fs.writeFileSync(DB_FILE, JSON.stringify(initial, null, 2), "utf-8");
    return initial;
  }
  try {
    const raw = fs.readFileSync(DB_FILE, "utf-8");
    const parsed = JSON.parse(raw) as Partial<DatabaseShape>;
    return {
      garments: Array.isArray(parsed.garments) && parsed.garments.length > 0 ? parsed.garments : SEED_GARMENTS,
      pricingSettings: parsed.pricingSettings ?? SEED_PRICING_SETTINGS,
      artworks: Array.isArray(parsed.artworks) ? parsed.artworks : [],
      savedDesigns: Array.isArray(parsed.savedDesigns) ? parsed.savedDesigns : [],
      orders: Array.isArray(parsed.orders) ? parsed.orders : [],
    };
  } catch {
    const fallback: DatabaseShape = {
      garments: SEED_GARMENTS,
      pricingSettings: SEED_PRICING_SETTINGS,
      artworks: [],
      savedDesigns: [],
      orders: [],
    };
    fs.writeFileSync(DB_FILE, JSON.stringify(fallback, null, 2), "utf-8");
    return fallback;
  }
}

function saveDb(db: DatabaseShape): void {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  const tmpFile = `${DB_FILE}.tmp`;
  fs.writeFileSync(tmpFile, JSON.stringify(db, null, 2), "utf-8");
  fs.renameSync(tmpFile, DB_FILE);
}

/**
 * DataStore repository.
 * Currently backed by atomic JSON persistence for zero-config local execution;
 * mirrors the PostgreSQL schema in /db/schema.sql so switching to pg/Prisma is a drop-in swap.
 */
export const studioDb = {
  // --- Garments ---
  listGarments(includeInactive = false): GarmentConfig[] {
    const db = ensureDbFile();
    return includeInactive ? db.garments : db.garments.filter((g) => g.active);
  },

  getGarmentById(id: string): GarmentConfig | null {
    const db = ensureDbFile();
    return db.garments.find((g) => g.id === id) ?? null;
  },

  upsertGarment(garment: GarmentConfig): GarmentConfig {
    const db = ensureDbFile();
    const idx = db.garments.findIndex((g) => g.id === garment.id);
    const now = new Date().toISOString();
    const next: GarmentConfig = {
      ...garment,
      updatedAt: now,
      createdAt: idx >= 0 ? db.garments[idx].createdAt : garment.createdAt || now,
    };
    if (idx >= 0) {
      db.garments[idx] = next;
    } else {
      db.garments.push(next);
    }
    saveDb(db);
    return next;
  },

  deleteGarment(id: string): boolean {
    const db = ensureDbFile();
    const before = db.garments.length;
    db.garments = db.garments.filter((g) => g.id !== id);
    if (db.garments.length !== before) {
      saveDb(db);
      return true;
    }
    return false;
  },

  // --- Pricing Settings ---
  getPricingSettings(): PricingSettings {
    return ensureDbFile().pricingSettings;
  },

  updatePricingSettings(settings: PricingSettings): PricingSettings {
    const db = ensureDbFile();
    db.pricingSettings = {
      ...settings,
      updatedAt: new Date().toISOString(),
    };
    saveDb(db);
    return db.pricingSettings;
  },

  // --- Artworks ---
  createArtwork(asset: ArtworkAsset): ArtworkAsset {
    const db = ensureDbFile();
    db.artworks.unshift(asset);
    saveDb(db);
    return asset;
  },

  getArtworkById(id: string): ArtworkAsset | null {
    return ensureDbFile().artworks.find((a) => a.id === id) ?? null;
  },

  // --- Saved Designs ---
  listSavedDesigns(customerRef?: string): SavedDesignRecord[] {
    const db = ensureDbFile();
    if (!customerRef) return db.savedDesigns;
    return db.savedDesigns.filter((d) => d.customerRef === customerRef);
  },

  getSavedDesignById(id: string): SavedDesignRecord | null {
    return ensureDbFile().savedDesigns.find((d) => d.id === id) ?? null;
  },

  saveDesign(record: SavedDesignRecord): SavedDesignRecord {
    const db = ensureDbFile();
    const idx = db.savedDesigns.findIndex((d) => d.id === record.id);
    const now = new Date().toISOString();
    const next: SavedDesignRecord = {
      ...record,
      updatedAt: now,
      createdAt: idx >= 0 ? db.savedDesigns[idx].createdAt : record.createdAt || now,
    };
    if (idx >= 0) {
      db.savedDesigns[idx] = next;
    } else {
      db.savedDesigns.unshift(next);
    }
    saveDb(db);
    return next;
  },

  deleteSavedDesign(id: string, customerRef: string): boolean {
    const db = ensureDbFile();
    const before = db.savedDesigns.length;
    db.savedDesigns = db.savedDesigns.filter(
      (d) => !(d.id === id && d.customerRef === customerRef)
    );
    if (db.savedDesigns.length !== before) {
      saveDb(db);
      return true;
    }
    return false;
  },

  // --- Orders ---
  listOrders(customerRef?: string): OrderRecord[] {
    const db = ensureDbFile();
    if (!customerRef) return db.orders;
    return db.orders.filter((o) => o.customerRef === customerRef);
  },

  createOrder(order: OrderRecord): OrderRecord {
    const db = ensureDbFile();
    db.orders.unshift(order);
    saveDb(db);
    return order;
  },

  updateOrderStatus(id: string, status: OrderStatus): OrderRecord | null {
    const db = ensureDbFile();
    const idx = db.orders.findIndex((o) => o.id === id);
    if (idx < 0) return null;
    db.orders[idx] = {
      ...db.orders[idx],
      status,
      updatedAt: new Date().toISOString(),
    };
    saveDb(db);
    return db.orders[idx];
  },
};
