"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { Box, FolderHeart, Loader2, Trash2 } from "lucide-react";
import { StudioNav } from "@/components/StudioNav";
import { SavedDesignRecord } from "@/types/studio";

export default function SavedDesignsPage() {
  const [designs, setDesigns] = useState<SavedDesignRecord[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchDesigns = () => {
    setLoading(true);
    fetch("/api/designs")
      .then((r) => r.json())
      .then((d) => setDesigns(d.designs || []))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchDesigns();
  }, []);

  const handleDelete = async (id: string) => {
    const res = await fetch(`/api/designs/${encodeURIComponent(id)}`, { method: "DELETE" });
    if (res.ok) {
      setDesigns((prev) => prev.filter((d) => d.id !== id));
    }
  };

  return (
    <div className="min-h-screen bg-[#080808] text-white">
      <StudioNav />
      <main className="mx-auto max-w-7xl px-5 py-14 sm:px-8">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="font-mono text-xs tracking-[0.26em] text-[#D2A45D] uppercase">
              Your Private Workspace
            </p>
            <h1 className="mt-2 font-display text-4xl font-extrabold uppercase">
              SAVED DESIGNS.
            </h1>
          </div>
          <Link
            href="/customizer"
            className="inline-flex items-center gap-2 rounded-md bg-[#D2A45D] px-5 py-3 text-xs font-bold tracking-[0.18em] text-[#080808] uppercase"
          >
            <Box className="h-4 w-4" />
            New 3D Design
          </Link>
        </div>

        {loading ? (
          <div className="flex items-center justify-center py-24 text-sm text-[#A5A5A5]">
            <Loader2 className="mr-2 h-5 w-5 animate-spin text-[#D2A45D]" />
            Loading your saved designs...
          </div>
        ) : designs.length === 0 ? (
          <div className="mt-12 rounded-xl border border-white/10 bg-[#151515] p-12 text-center">
            <FolderHeart className="mx-auto h-10 w-10 text-[#D2A45D]" />
            <h2 className="mt-4 font-display text-xl font-bold uppercase">
              No Saved Designs Yet
            </h2>
            <p className="mx-auto mt-2 max-w-md text-sm text-[#A5A5A5]">
              Create a custom T-shirt or hoodie in the 3D Studio and click &ldquo;Save Design&rdquo;
              to reopen and edit it anytime.
            </p>
            <Link
              href="/customizer"
              className="mt-6 inline-flex items-center gap-2 rounded-md bg-[#D2A45D] px-6 py-3 text-xs font-bold tracking-[0.18em] text-[#080808] uppercase"
            >
              Open 3D Studio
            </Link>
          </div>
        ) : (
          <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {designs.map((d) => (
              <article
                key={d.id}
                className="flex flex-col overflow-hidden rounded-xl border border-white/10 bg-[#151515]"
              >
                <div className="flex aspect-[4/3] items-center justify-center bg-[#0B0B0B]">
                  {d.previewImageUrl ? (
                    <img
                      src={d.previewImageUrl}
                      alt={d.name}
                      className="h-full w-full object-contain"
                    />
                  ) : (
                    <Box className="h-10 w-10 text-[#3A3A3A]" />
                  )}
                </div>
                <div className="flex flex-1 flex-col justify-between p-5">
                  <div>
                    <h2 className="font-display text-lg font-bold text-white">{d.name}</h2>
                    <p className="mt-1 font-mono text-[11px] text-[#A5A5A5]">
                      Size {d.size} · Qty {d.quantity} · {d.layers.length} layer(s)
                    </p>
                    <p className="mt-1 font-mono text-[10px] text-[#7A7A7A]">
                      Updated {new Date(d.updatedAt).toLocaleString()}
                    </p>
                  </div>

                  <div className="mt-5 flex items-center gap-2">
                    <Link
                      href={`/customizer?design=${encodeURIComponent(d.id)}`}
                      className="flex-1 rounded-md bg-[#D2A45D] py-2.5 text-center text-xs font-bold tracking-[0.16em] text-[#080808] uppercase transition hover:bg-[#e5ba78]"
                    >
                      Continue Editing
                    </Link>
                    <button
                      type="button"
                      onClick={() => handleDelete(d.id)}
                      aria-label={`Delete ${d.name}`}
                      className="flex h-9 w-9 items-center justify-center rounded-md border border-white/15 bg-[#0D0D0D] text-[#A5A5A5] hover:border-red-500/50 hover:text-red-400"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
