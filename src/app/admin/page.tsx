"use client";

import React, { useEffect, useState } from "react";
import {
  CheckCircle2,
  FolderHeart,
  Loader2,
  Lock,
  LogOut,
  Package,
  Plus,
  Save,
  Settings,
  Shirt,
  Trash2,
  Upload,
} from "lucide-react";
import { StudioNav } from "@/components/StudioNav";
import {
  GarmentConfig,
  OrderRecord,
  OrderStatus,
  PricingSettings,
  SavedDesignRecord,
  SilhouettePreset,
} from "@/types/studio";

type AdminTab = "garments" | "pricing" | "orders" | "designs";

export default function AdminPage() {
  const [authChecked, setAuthChecked] = useState(false);
  const [authenticated, setAuthenticated] = useState(false);
  const [usingDevPassword, setUsingDevPassword] = useState(false);
  const [password, setPassword] = useState("");
  const [authError, setAuthError] = useState<string | null>(null);
  const [loggingIn, setLoggingIn] = useState(false);

  const [tab, setTab] = useState<AdminTab>("garments");
  const [garments, setGarments] = useState<GarmentConfig[]>([]);
  const [pricingSettings, setPricingSettings] = useState<PricingSettings | null>(null);
  const [orders, setOrders] = useState<OrderRecord[]>([]);
  const [designs, setDesigns] = useState<SavedDesignRecord[]>([]);
  const [toast, setToast] = useState<string | null>(null);

  // New garment form
  const [newName, setNewName] = useState("");
  const [newCategory, setNewCategory] = useState("regular-tshirt");
  const [newPreset, setNewPreset] = useState<SilhouettePreset>("regular");
  const [newBasePrice, setNewBasePrice] = useState<string>("");

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 3000);
  };

  const loadAdminData = async () => {
    const [gRes, oRes, dRes] = await Promise.all([
      fetch("/api/garments?all=true"),
      fetch("/api/orders?scope=admin"),
      fetch("/api/designs?scope=admin"),
    ]);
    if (gRes.ok) {
      const gd = await gRes.json();
      setGarments(gd.garments || []);
      setPricingSettings(gd.pricingSettings || null);
    }
    if (oRes.ok) {
      const od = await oRes.json();
      setOrders(od.orders || []);
    }
    if (dRes.ok) {
      const dd = await dRes.json();
      setDesigns(dd.designs || []);
    }
  };

  useEffect(() => {
    fetch("/api/admin/auth")
      .then((r) => r.json())
      .then((d) => {
        setAuthenticated(Boolean(d.authenticated));
        setUsingDevPassword(Boolean(d.usingDefaultDevPassword));
        if (d.authenticated) {
          loadAdminData();
        }
      })
      .finally(() => setAuthChecked(true));
  }, []);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoggingIn(true);
    setAuthError(null);
    const res = await fetch("/api/admin/auth", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ password }),
    });
    setLoggingIn(false);
    if (res.ok) {
      setAuthenticated(true);
      setPassword("");
      loadAdminData();
    } else {
      const d = await res.json();
      setAuthError(d.error || "Invalid credentials.");
    }
  };

  const handleLogout = async () => {
    await fetch("/api/admin/auth", { method: "DELETE" });
    setAuthenticated(false);
  };

  const handleCreateGarment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim()) return;
    const baseTemplate = garments[0];
    const res = await fetch("/api/garments", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: newName.trim(),
        category: newCategory.trim() || "custom",
        silhouettePreset: newPreset,
        basePrice: newBasePrice === "" ? null : Number(newBasePrice),
        colors: baseTemplate?.colors || [{ id: "black", name: "Black", hex: "#141414" }],
        sizes: ["S", "M", "L", "XL"],
        styleOptions: ["Standard"],
        printZones: baseTemplate?.printZones || [],
        isSamplePlaceholder: false,
        active: true,
      }),
    });
    if (res.ok) {
      setNewName("");
      setNewBasePrice("");
      showToast("Garment added to catalogue.");
      loadAdminData();
    }
  };

  const handleUpdateGarment = async (g: GarmentConfig, patch: Partial<GarmentConfig>) => {
    const res = await fetch(`/api/garments/${encodeURIComponent(g.id)}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(patch),
    });
    if (res.ok) {
      showToast(`Updated "${g.name}".`);
      loadAdminData();
    }
  };

  const handleUploadGlb = async (g: GarmentConfig, file: File | null) => {
    if (!file) return;
    const fd = new FormData();
    fd.append("file", file);
    const res = await fetch("/api/uploads/glb", { method: "POST", body: fd });
    const data = await res.json();
    if (!res.ok) {
      showToast(data.error || "GLB upload failed.");
      return;
    }
    await handleUpdateGarment(g, { glbModelPath: data.modelUrl });
  };

  const handleDeleteGarment = async (g: GarmentConfig) => {
    if (!window.confirm(`Delete garment "${g.name}"? This cannot be undone.`)) return;
    const res = await fetch(`/api/garments/${encodeURIComponent(g.id)}`, {
      method: "DELETE",
    });
    if (res.ok) {
      showToast("Garment deleted.");
      loadAdminData();
    }
  };

  const handleSavePricing = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!pricingSettings) return;
    const res = await fetch("/api/pricing", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(pricingSettings),
    });
    if (res.ok) {
      showToast("Pricing & quality settings saved.");
      loadAdminData();
    }
  };

  const handleOrderStatusChange = async (orderId: string, status: OrderStatus) => {
    const res = await fetch(`/api/orders/${encodeURIComponent(orderId)}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });
    if (res.ok) {
      showToast(`Order status updated to ${status.replace(/_/g, " ")}.`);
      loadAdminData();
    }
  };

  return (
    <div className="min-h-screen bg-[#080808] text-white">
      <StudioNav />
      <main className="mx-auto max-w-7xl px-5 py-12 sm:px-8">
        {!authChecked ? (
          <div className="flex items-center justify-center py-24 text-sm text-[#A5A5A5]">
            <Loader2 className="mr-2 h-5 w-5 animate-spin text-[#D2A45D]" />
            Checking admin session...
          </div>
        ) : !authenticated ? (
          <div className="mx-auto max-w-md rounded-xl border border-white/10 bg-[#151515] p-8">
            <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-full border border-[#D2A45D]/40 bg-[#080808] text-[#D2A45D]">
              <Lock className="h-5 w-5" />
            </div>
            <h1 className="font-display text-2xl font-extrabold uppercase">
              VEE N DEE ADMIN
            </h1>
            <p className="mt-2 text-xs leading-relaxed text-[#A5A5A5]">
              Protected administration interface for managing garments, 3D GLB models, print
              zones, pricing rules, and customer orders.
            </p>

            {usingDevPassword && (
              <div className="mt-4 rounded-lg border border-amber-500/30 bg-amber-950/30 p-3 font-mono text-[11px] text-amber-200">
                Development mode: Set <code className="text-white">ADMIN_PASSWORD</code> in your
                environment before deployment. Default dev password:{" "}
                <code className="text-[#D2A45D]">veendee-admin-dev</code>
              </div>
            )}

            <form onSubmit={handleLogin} className="mt-6 space-y-4">
              <div>
                <label className="block font-mono text-[10px] tracking-[0.2em] text-[#A5A5A5] uppercase">
                  Admin Password
                </label>
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="mt-1.5 w-full rounded-md border border-white/15 bg-[#080808] px-3.5 py-2.5 text-sm text-white focus:border-[#D2A45D] focus:outline-none"
                />
              </div>
              {authError && <p className="text-xs text-red-400">{authError}</p>}
              <button
                type="submit"
                disabled={loggingIn}
                className="flex w-full items-center justify-center gap-2 rounded-md bg-[#D2A45D] py-3 text-xs font-bold tracking-[0.2em] text-[#080808] uppercase transition hover:bg-[#e5ba78]"
              >
                {loggingIn && <Loader2 className="h-4 w-4 animate-spin" />}
                Sign In to Admin
              </button>
            </form>
          </div>
        ) : (
          <div className="space-y-8">
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 pb-6">
              <div>
                <p className="font-mono text-xs tracking-[0.24em] text-[#D2A45D] uppercase">
                  Protected Administration
                </p>
                <h1 className="mt-1 font-display text-3xl font-extrabold uppercase sm:text-4xl">
                  STUDIO CONTROL PANEL.
                </h1>
              </div>

              <button
                type="button"
                onClick={handleLogout}
                className="inline-flex items-center gap-2 rounded-md border border-white/15 bg-[#151515] px-4 py-2 text-xs font-semibold uppercase hover:border-red-500/50 hover:text-red-300"
              >
                <LogOut className="h-3.5 w-3.5" />
                Sign Out
              </button>
            </div>

            {toast && (
              <div className="flex items-center gap-2 rounded-lg border border-emerald-500/40 bg-emerald-950/40 px-4 py-3 text-xs text-emerald-200">
                <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                {toast}
              </div>
            )}

            {/* Admin Tabs */}
            <div className="flex flex-wrap gap-2">
              {[
                { id: "garments", label: `Garments (${garments.length})`, icon: Shirt },
                { id: "pricing", label: "Pricing & Quality", icon: Settings },
                { id: "orders", label: `Orders (${orders.length})`, icon: Package },
                { id: "designs", label: `Saved Designs (${designs.length})`, icon: FolderHeart },
              ].map((t) => {
                const Icon = t.icon;
                return (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => setTab(t.id as AdminTab)}
                    className={`inline-flex items-center gap-2 rounded-md px-4 py-2.5 font-mono text-xs uppercase transition ${
                      tab === t.id
                        ? "bg-[#D2A45D] font-bold text-[#080808]"
                        : "border border-white/10 bg-[#151515] text-[#A5A5A5] hover:text-white"
                    }`}
                  >
                    <Icon className="h-3.5 w-3.5" />
                    {t.label}
                  </button>
                );
              })}
            </div>

            {/* GARMENTS MANAGEMENT */}
            {tab === "garments" && (
              <div className="space-y-6">
                <form
                  onSubmit={handleCreateGarment}
                  className="grid grid-cols-1 gap-3 rounded-xl border border-white/10 bg-[#151515] p-5 md:grid-cols-12"
                >
                  <div className="md:col-span-4">
                    <label className="block font-mono text-[10px] text-[#A5A5A5] uppercase">
                      New Garment Name
                    </label>
                    <input
                      type="text"
                      required
                      value={newName}
                      onChange={(e) => setNewName(e.target.value)}
                      placeholder="e.g. Heavyweight Boxy Tee"
                      className="mt-1 w-full rounded border border-white/15 bg-[#080808] px-3 py-2 text-xs text-white"
                    />
                  </div>
                  <div className="md:col-span-3">
                    <label className="block font-mono text-[10px] text-[#A5A5A5] uppercase">
                      Category
                    </label>
                    <input
                      type="text"
                      value={newCategory}
                      onChange={(e) => setNewCategory(e.target.value)}
                      className="mt-1 w-full rounded border border-white/15 bg-[#080808] px-3 py-2 text-xs text-white"
                    />
                  </div>
                  <div className="md:col-span-2">
                    <label className="block font-mono text-[10px] text-[#A5A5A5] uppercase">
                      3D Silhouette
                    </label>
                    <select
                      value={newPreset}
                      onChange={(e) => setNewPreset(e.target.value as SilhouettePreset)}
                      className="mt-1 w-full rounded border border-white/15 bg-[#080808] px-2.5 py-2 text-xs text-white"
                    >
                      <option value="regular">Regular</option>
                      <option value="oversized">Oversized</option>
                      <option value="hoodie">Hoodie</option>
                    </select>
                  </div>
                  <div className="md:col-span-2">
                    <label className="block font-mono text-[10px] text-[#A5A5A5] uppercase">
                      Base Price (blank = quote)
                    </label>
                    <input
                      type="number"
                      step="0.01"
                      value={newBasePrice}
                      onChange={(e) => setNewBasePrice(e.target.value)}
                      placeholder="Optional"
                      className="mt-1 w-full rounded border border-white/15 bg-[#080808] px-3 py-2 font-mono text-xs text-white"
                    />
                  </div>
                  <div className="flex items-end md:col-span-1">
                    <button
                      type="submit"
                      className="flex w-full items-center justify-center gap-1 rounded bg-[#D2A45D] py-2 text-xs font-bold text-[#080808] uppercase"
                    >
                      <Plus className="h-4 w-4" />
                      Add
                    </button>
                  </div>
                </form>

                <div className="space-y-4">
                  {garments.map((g) => (
                    <div
                      key={g.id}
                      className="rounded-xl border border-white/10 bg-[#151515] p-5"
                    >
                      <div className="flex flex-wrap items-start justify-between gap-4">
                        <div>
                          <div className="flex items-center gap-2">
                            <h3 className="font-display text-lg font-bold text-white">
                              {g.name}
                            </h3>
                            <span
                              className={`rounded px-2 py-0.5 font-mono text-[10px] uppercase ${
                                g.active
                                  ? "bg-emerald-950/60 text-emerald-300"
                                  : "bg-zinc-800 text-zinc-400"
                              }`}
                            >
                              {g.active ? "Active" : "Disabled"}
                            </span>
                          </div>
                          <p className="mt-1 font-mono text-[11px] text-[#A5A5A5]">
                            ID: {g.id} · Category: {g.category} · GLB:{" "}
                            {g.glbModelPath || "Using built-in 3D procedural placeholder"}
                          </p>
                        </div>

                        <div className="flex flex-wrap items-center gap-2">
                          <label className="inline-flex cursor-pointer items-center gap-1.5 rounded border border-white/15 bg-[#080808] px-3 py-1.5 font-mono text-[10px] text-white uppercase hover:border-[#D2A45D]">
                            <Upload className="h-3.5 w-3.5 text-[#D2A45D]" />
                            Upload .GLB
                            <input
                              type="file"
                              accept=".glb"
                              className="sr-only"
                              onChange={(e) => handleUploadGlb(g, e.target.files?.[0] || null)}
                            />
                          </label>

                          <button
                            type="button"
                            onClick={() => handleUpdateGarment(g, { active: !g.active })}
                            className="rounded border border-white/15 bg-[#080808] px-3 py-1.5 font-mono text-[10px] uppercase hover:border-[#D2A45D]"
                          >
                            {g.active ? "Disable" : "Enable"}
                          </button>

                          <button
                            type="button"
                            onClick={() => handleDeleteGarment(g)}
                            className="rounded border border-white/15 bg-[#080808] p-1.5 text-[#A5A5A5] hover:border-red-500/50 hover:text-red-400"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </div>

                      {/* Quick Inline Price & Sizes Editor */}
                      <div className="mt-4 grid grid-cols-1 gap-3 border-t border-white/10 pt-4 sm:grid-cols-3">
                        <div>
                          <label className="block font-mono text-[10px] text-[#8E8E8E] uppercase">
                            Base Price ({g.currency})
                          </label>
                          <input
                            type="number"
                            step="0.01"
                            defaultValue={g.basePrice ?? ""}
                            onBlur={(e) => {
                              const val = e.target.value === "" ? null : Number(e.target.value);
                              if (val !== g.basePrice) {
                                handleUpdateGarment(g, { basePrice: val });
                              }
                            }}
                            placeholder="Unset (Quote)"
                            className="mt-1 w-full rounded border border-white/15 bg-[#080808] px-3 py-1.5 font-mono text-xs text-white"
                          />
                        </div>
                        <div>
                          <label className="block font-mono text-[10px] text-[#8E8E8E] uppercase">
                            Sizes (comma separated)
                          </label>
                          <input
                            type="text"
                            defaultValue={g.sizes.join(", ")}
                            onBlur={(e) => {
                              const sizes = e.target.value
                                .split(",")
                                .map((s) => s.trim())
                                .filter(Boolean);
                              if (sizes.length > 0 && sizes.join(",") !== g.sizes.join(",")) {
                                handleUpdateGarment(g, { sizes });
                              }
                            }}
                            className="mt-1 w-full rounded border border-white/15 bg-[#080808] px-3 py-1.5 font-mono text-xs text-white"
                          />
                        </div>
                        <div>
                          <label className="block font-mono text-[10px] text-[#8E8E8E] uppercase">
                            Print Zones Configured
                          </label>
                          <p className="mt-2 font-mono text-xs text-[#D2A45D]">
                            {g.printZones.map((z) => z.name).join(" · ")}
                          </p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* PRICING & QUALITY SETTINGS */}
            {tab === "pricing" && pricingSettings && (
              <form
                onSubmit={handleSavePricing}
                className="max-w-2xl space-y-5 rounded-xl border border-white/10 bg-[#151515] p-6"
              >
                <label className="flex items-center gap-3 text-sm font-medium text-white">
                  <input
                    type="checkbox"
                    checked={pricingSettings.pricingEnabled}
                    onChange={(e) =>
                      setPricingSettings({
                        ...pricingSettings,
                        pricingEnabled: e.target.checked,
                      })
                    }
                    className="h-4 w-4 accent-[#D2A45D]"
                  />
                  Enable Automatic Pricing Display (uncheck to show &ldquo;Pricing not
                  configured&rdquo; / Quotation mode)
                </label>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                  <div>
                    <label className="block font-mono text-[10px] text-[#A5A5A5] uppercase">
                      Currency Code
                    </label>
                    <input
                      type="text"
                      value={pricingSettings.currency}
                      onChange={(e) =>
                        setPricingSettings({
                          ...pricingSettings,
                          currency: e.target.value.toUpperCase().slice(0, 6),
                        })
                      }
                      className="mt-1 w-full rounded border border-white/15 bg-[#080808] px-3 py-2 font-mono text-xs text-white"
                    />
                  </div>
                  <div>
                    <label className="block font-mono text-[10px] text-[#A5A5A5] uppercase">
                      Recommended PPI
                    </label>
                    <input
                      type="number"
                      value={pricingSettings.recommendedPpi}
                      onChange={(e) =>
                        setPricingSettings({
                          ...pricingSettings,
                          recommendedPpi: Number(e.target.value) || 300,
                        })
                      }
                      className="mt-1 w-full rounded border border-white/15 bg-[#080808] px-3 py-2 font-mono text-xs text-white"
                    />
                  </div>
                  <div>
                    <label className="block font-mono text-[10px] text-[#A5A5A5] uppercase">
                      Minimum Warning PPI
                    </label>
                    <input
                      type="number"
                      value={pricingSettings.warningPpi}
                      onChange={(e) =>
                        setPricingSettings({
                          ...pricingSettings,
                          warningPpi: Number(e.target.value) || 150,
                        })
                      }
                      className="mt-1 w-full rounded border border-white/15 bg-[#080808] px-3 py-2 font-mono text-xs text-white"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  className="inline-flex items-center gap-2 rounded-md bg-[#D2A45D] px-6 py-3 text-xs font-bold tracking-[0.18em] text-[#080808] uppercase"
                >
                  <Save className="h-4 w-4" />
                  Save Pricing & Quality Settings
                </button>
              </form>
            )}

            {/* ORDERS */}
            {tab === "orders" && (
              <div className="space-y-4">
                {orders.length === 0 ? (
                  <p className="rounded-xl border border-white/10 bg-[#151515] p-8 text-center text-sm text-[#A5A5A5]">
                    No customer orders submitted yet.
                  </p>
                ) : (
                  orders.map((order) => (
                    <div
                      key={order.id}
                      className="grid grid-cols-1 gap-4 rounded-xl border border-white/10 bg-[#151515] p-5 md:grid-cols-12"
                    >
                      <div className="flex items-center justify-center rounded bg-[#080808] p-2 md:col-span-2">
                        {order.previewImageUrl ? (
                          <img
                            src={order.previewImageUrl}
                            alt={order.orderNumber}
                            className="max-h-28 object-contain"
                          />
                        ) : (
                          <Package className="h-8 w-8 text-[#3A3A3A]" />
                        )}
                      </div>

                      <div className="space-y-1 text-xs md:col-span-7">
                        <p className="font-mono text-[#D2A45D]">{order.orderNumber}</p>
                        <p className="text-sm font-bold text-white">
                          {order.customerName} · {order.customerContact}
                        </p>
                        <p className="text-[#A5A5A5]">
                          {order.garmentName} ({order.colorName}, Size {order.size}, Qty{" "}
                          {order.quantity}) · Quality: {order.qualitySummary.overallStatus}
                        </p>
                        {order.notes && (
                          <p className="text-[#8E8E8E]">Notes: {order.notes}</p>
                        )}
                      </div>

                      <div className="flex flex-col justify-between gap-2 md:col-span-3 md:items-end">
                        <p className="font-mono text-base font-bold text-[#D2A45D]">
                          {order.pricingSnapshot.configured &&
                          order.pricingSnapshot.grandTotal !== null
                            ? `${order.pricingSnapshot.currency} ${order.pricingSnapshot.grandTotal.toFixed(
                                2
                              )}`
                            : "Quotation"}
                        </p>
                        <select
                          value={order.status}
                          onChange={(e) =>
                            handleOrderStatusChange(order.id, e.target.value as OrderStatus)
                          }
                          className="rounded border border-white/15 bg-[#080808] px-3 py-1.5 font-mono text-xs text-white"
                        >
                          <option value="pending_review">Pending Review</option>
                          <option value="confirmed">Confirmed</option>
                          <option value="in_production">In Production</option>
                          <option value="completed">Completed</option>
                          <option value="cancelled">Cancelled</option>
                        </select>
                      </div>
                    </div>
                  ))
                )}
              </div>
            )}

            {/* SAVED DESIGNS */}
            {tab === "designs" && (
              <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                {designs.length === 0 ? (
                  <p className="col-span-full rounded-xl border border-white/10 bg-[#151515] p-8 text-center text-sm text-[#A5A5A5]">
                    No saved customer designs yet.
                  </p>
                ) : (
                  designs.map((d) => (
                    <div
                      key={d.id}
                      className="rounded-xl border border-white/10 bg-[#151515] p-4 text-xs"
                    >
                      {d.previewImageUrl && (
                        <img
                          src={d.previewImageUrl}
                          alt={d.name}
                          className="mb-3 aspect-[4/3] w-full rounded bg-[#080808] object-contain"
                        />
                      )}
                      <p className="font-bold text-white">{d.name}</p>
                      <p className="mt-1 font-mono text-[10px] text-[#A5A5A5]">
                        {d.garmentId} · Size {d.size} · Qty {d.quantity} · {d.layers.length}{" "}
                        layer(s)
                      </p>
                    </div>
                  ))
                )}
              </div>
            )}
          </div>
        )}
      </main>
    </div>
  );
}
