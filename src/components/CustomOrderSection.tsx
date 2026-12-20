"use client";

import React, { useState } from "react";
import { CheckCircle2, MessageCircle, Shirt, Upload, X } from "lucide-react";
import { BRAND, buildWhatsAppUrl } from "@/config/brand";

const SHIRT_COLORS = [
  { name: "Obsidian Black", hex: "#111111" },
  { name: "Charcoal", hex: "#2C2D30" },
  { name: "Warm Cream", hex: "#F5F2EC" },
  { name: "Pure White", hex: "#FFFFFF" },
  { name: "Sand Gold", hex: "#D2A45D" },
  { name: "Deep Navy", hex: "#1B2538" },
];

const SHIRT_SIZES = ["XS", "S", "M", "L", "XL", "XXL", "3XL"];

export function CustomOrderSection() {
  const [name, setName] = useState("");
  const [contact, setContact] = useState("");
  const [color, setColor] = useState(SHIRT_COLORS[0].name);
  const [size, setSize] = useState("L");
  const [quantity, setQuantity] = useState(1);
  const [description, setDescription] = useState("");
  const [artworkFile, setArtworkFile] = useState<{
    name: string;
    sizeKb: number;
    previewUrl: string | null;
  } | null>(null);
  const [submitted, setSubmitted] = useState(false);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const isImage = file.type.startsWith("image/");
    const previewUrl = isImage ? URL.createObjectURL(file) : null;
    setArtworkFile({
      name: file.name,
      sizeKb: Math.max(1, Math.round(file.size / 1024)),
      previewUrl,
    });
  };

  const buildOrderMessage = () => {
    return [
      `Hello ${BRAND.name}, I would like to request a custom DTF T-shirt order:`,
      ``,
      `• Name: ${name || "Not provided"}`,
      `• Contact Number: ${contact || "Not provided"}`,
      `• T-Shirt Color: ${color}`,
      `• Size: ${size}`,
      `• Quantity: ${quantity}`,
      `• Design Idea / Placement: ${description || "To be discussed"}`,
      `• Artwork File Ready: ${artworkFile ? artworkFile.name : "No file attached yet"}`,
      ``,
      `Please confirm pricing and next steps.`,
    ].join("\n");
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitted(true);
  };

  const selectedHex = SHIRT_COLORS.find((c) => c.name === color)?.hex ?? "#111111";

  return (
    <section
      id="custom-design"
      className="relative border-t border-white/10 bg-[#151515] py-24 sm:py-32"
    >
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12">
          {/* Left Studio Preview & Instructions */}
          <div className="flex flex-col justify-between lg:col-span-5">
            <div>
              <p className="font-mono text-xs tracking-[0.26em] text-[#D2A45D] uppercase">
                Custom Apparel Studio
              </p>
              <h2 className="mt-3 font-display text-4xl leading-[0.96] font-extrabold tracking-tight text-white uppercase sm:text-5xl">
                CREATE YOUR OWN.
              </h2>
              <p className="mt-5 text-base leading-relaxed text-[#A5A5A5]">
                Have an original graphic, illustration, brand logo, or personalized concept? Tell
                us your T-shirt preferences and preview your artwork before sending your enquiry
                directly to VEE N DEE.
              </p>

              {/* Live Garment + Artwork Preview Card */}
              <div className="mt-8 border border-white/10 bg-[#080808] p-6">
                <div className="flex items-center justify-between border-b border-white/10 pb-3">
                  <span className="font-mono text-[10px] tracking-[0.22em] text-[#D2A45D] uppercase">
                    Live Selection Summary
                  </span>
                  <span className="font-mono text-[11px] text-[#A5A5A5]">
                    {size} · Qty {quantity}
                  </span>
                </div>

                <div className="mt-5 flex items-center gap-5">
                  <div
                    className="relative flex h-28 w-28 shrink-0 items-center justify-center border border-white/15 transition-colors"
                    style={{ backgroundColor: selectedHex }}
                  >
                    {artworkFile?.previewUrl ? (
                      <img
                        src={artworkFile.previewUrl}
                        alt="Uploaded artwork preview"
                        className="max-h-20 max-w-20 object-contain drop-shadow-md"
                      />
                    ) : (
                      <Shirt
                        className={`h-11 w-11 ${
                          color === "Pure White" || color === "Warm Cream"
                            ? "text-[#080808]/40"
                            : "text-white/30"
                        }`}
                      />
                    )}
                  </div>

                  <div className="space-y-1.5 text-sm">
                    <p className="font-display font-bold text-white uppercase">
                      Custom DTF T-Shirt
                    </p>
                    <p className="text-xs text-[#A5A5A5]">
                      Color: <span className="text-white">{color}</span>
                    </p>
                    <p className="text-xs text-[#A5A5A5]">
                      Size: <span className="text-white">{size}</span> · Quantity:{" "}
                      <span className="text-white">{quantity}</span>
                    </p>
                    <p className="text-xs text-[#A5A5A5]">
                      Artwork:{" "}
                      <span className="text-[#D2A45D]">
                        {artworkFile ? artworkFile.name : "Optional — upload or describe"}
                      </span>
                    </p>
                  </div>
                </div>
              </div>
            </div>

            <div className="mt-8 border border-[#D2A45D]/30 bg-[#080808] p-5">
              <p className="font-mono text-[11px] tracking-[0.2em] text-[#D2A45D] uppercase">
                Prefer Direct Chat?
              </p>
              <p className="mt-2 text-sm text-[#A5A5A5]">
                Send your custom design brief and attach your high-resolution artwork file directly
                in WhatsApp for fast confirmation.
              </p>
              <a
                href={buildWhatsAppUrl(buildOrderMessage())}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-4 inline-flex w-full items-center justify-center gap-2 border border-[#D2A45D] px-5 py-3 text-xs font-bold tracking-[0.2em] text-[#D2A45D] uppercase transition hover:bg-[#D2A45D] hover:text-[#080808]"
              >
                <MessageCircle className="h-4 w-4" />
                Enquire on WhatsApp
              </a>
            </div>
          </div>

          {/* Right Form */}
          <div className="border border-white/10 bg-[#080808] p-6 sm:p-10 lg:col-span-7">
            {submitted ? (
              <div className="flex h-full flex-col justify-center py-8">
                <div className="mb-5 flex h-14 w-14 items-center justify-center rounded-full border border-[#D2A45D]/40 bg-[#D2A45D]/10 text-[#D2A45D]">
                  <CheckCircle2 className="h-7 w-7" />
                </div>
                <h3 className="font-display text-2xl font-extrabold text-white uppercase sm:text-3xl">
                  Enquiry Summary Ready
                </h3>
                <p className="mt-3 text-sm leading-relaxed text-[#A5A5A5]">
                  Your custom T-shirt request has been prepared below. Because online checkout and
                  cloud file storage are not active on this site yet, click the button below to
                  send your formatted enquiry directly to VEE N DEE via WhatsApp (and attach your
                  artwork file in the chat).
                </p>

                <pre className="mt-6 overflow-x-auto border border-white/10 bg-[#151515] p-4 font-mono text-xs leading-relaxed whitespace-pre-wrap text-white/90">
                  {buildOrderMessage()}
                </pre>

                <div className="mt-6 flex flex-wrap gap-3">
                  <a
                    href={buildWhatsAppUrl(buildOrderMessage())}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center gap-2 bg-[#D2A45D] px-6 py-3.5 text-xs font-bold tracking-[0.2em] text-[#080808] uppercase transition hover:bg-[#e5ba78]"
                  >
                    <MessageCircle className="h-4 w-4" />
                    Send Now via WhatsApp
                  </a>
                  <button
                    type="button"
                    onClick={() => setSubmitted(false)}
                    className="border border-white/20 px-6 py-3.5 text-xs font-semibold tracking-[0.2em] text-white uppercase transition hover:border-white/50"
                  >
                    Edit Details
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-6">
                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="custom-name"
                      className="block font-mono text-[11px] tracking-[0.2em] text-[#A5A5A5] uppercase"
                    >
                      Your Name *
                    </label>
                    <input
                      id="custom-name"
                      type="text"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Enter your full name"
                      className="mt-2 w-full border border-white/15 bg-[#151515] px-4 py-3 text-sm text-white placeholder:text-[#666] focus:border-[#D2A45D] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="custom-contact"
                      className="block font-mono text-[11px] tracking-[0.2em] text-[#A5A5A5] uppercase"
                    >
                      Contact Number *
                    </label>
                    <input
                      id="custom-contact"
                      type="tel"
                      required
                      value={contact}
                      onChange={(e) => setContact(e.target.value)}
                      placeholder="WhatsApp or phone number"
                      className="mt-2 w-full border border-white/15 bg-[#151515] px-4 py-3 text-sm text-white placeholder:text-[#666] focus:border-[#D2A45D] focus:outline-none"
                    />
                  </div>
                </div>

                {/* Color Selection */}
                <div>
                  <span className="block font-mono text-[11px] tracking-[0.2em] text-[#A5A5A5] uppercase">
                    T-Shirt Color: <span className="text-white">{color}</span>
                  </span>
                  <div className="mt-3 flex flex-wrap gap-3">
                    {SHIRT_COLORS.map((c) => (
                      <button
                        key={c.name}
                        type="button"
                        onClick={() => setColor(c.name)}
                        className={`flex items-center gap-2 border px-3 py-2 text-xs transition ${
                          color === c.name
                            ? "border-[#D2A45D] bg-[#151515] text-white"
                            : "border-white/10 bg-[#151515]/50 text-[#A5A5A5] hover:border-white/30"
                        }`}
                      >
                        <span
                          className="h-4 w-4 rounded-full border border-white/30"
                          style={{ backgroundColor: c.hex }}
                        />
                        {c.name}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Size & Quantity */}
                <div className="grid grid-cols-1 gap-5 sm:grid-cols-12">
                  <div className="sm:col-span-8">
                    <span className="block font-mono text-[11px] tracking-[0.2em] text-[#A5A5A5] uppercase">
                      T-Shirt Size
                    </span>
                    <div className="mt-2 flex flex-wrap gap-2">
                      {SHIRT_SIZES.map((s) => (
                        <button
                          key={s}
                          type="button"
                          onClick={() => setSize(s)}
                          className={`min-w-11 border px-3 py-2 font-mono text-xs transition ${
                            size === s
                              ? "border-[#D2A45D] bg-[#D2A45D] font-bold text-[#080808]"
                              : "border-white/15 bg-[#151515] text-[#A5A5A5] hover:border-white/40 hover:text-white"
                          }`}
                        >
                          {s}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="sm:col-span-4">
                    <label
                      htmlFor="custom-qty"
                      className="block font-mono text-[11px] tracking-[0.2em] text-[#A5A5A5] uppercase"
                    >
                      Quantity
                    </label>
                    <input
                      id="custom-qty"
                      type="number"
                      min={1}
                      max={1000}
                      value={quantity}
                      onChange={(e) => setQuantity(Math.max(1, Number(e.target.value) || 1))}
                      className="mt-2 w-full border border-white/15 bg-[#151515] px-4 py-2 font-mono text-sm text-white focus:border-[#D2A45D] focus:outline-none"
                    />
                  </div>
                </div>

                {/* Design Description */}
                <div>
                  <label
                    htmlFor="custom-desc"
                    className="block font-mono text-[11px] tracking-[0.2em] text-[#A5A5A5] uppercase"
                  >
                    Describe Your Desired Design *
                  </label>
                  <textarea
                    id="custom-desc"
                    rows={4}
                    required
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="Share your graphic concept, front/back print placement, text, colors, or special notes..."
                    className="mt-2 w-full border border-white/15 bg-[#151515] px-4 py-3 text-sm text-white placeholder:text-[#666] focus:border-[#D2A45D] focus:outline-none"
                  />
                </div>

                {/* Artwork Upload (Local Preview) */}
                <div>
                  <span className="block font-mono text-[11px] tracking-[0.2em] text-[#A5A5A5] uppercase">
                    Upload Artwork (PNG, JPG, SVG, PDF)
                  </span>
                  {artworkFile ? (
                    <div className="mt-2 flex items-center justify-between border border-[#D2A45D]/40 bg-[#151515] px-4 py-3">
                      <div className="flex items-center gap-3 overflow-hidden">
                        {artworkFile.previewUrl && (
                          <img
                            src={artworkFile.previewUrl}
                            alt="Preview"
                            className="h-10 w-10 shrink-0 bg-[#080808] object-contain p-1"
                          />
                        )}
                        <div className="truncate">
                          <p className="truncate text-sm font-medium text-white">
                            {artworkFile.name}
                          </p>
                          <p className="font-mono text-[11px] text-[#A5A5A5]">
                            {artworkFile.sizeKb} KB · Ready for local preview
                          </p>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => setArtworkFile(null)}
                        aria-label="Remove artwork file"
                        className="p-1.5 text-[#A5A5A5] hover:text-white"
                      >
                        <X className="h-4 w-4" />
                      </button>
                    </div>
                  ) : (
                    <label className="mt-2 flex cursor-pointer flex-col items-center justify-center border border-dashed border-white/20 bg-[#151515]/70 px-6 py-7 text-center transition hover:border-[#D2A45D]">
                      <Upload className="h-6 w-6 text-[#D2A45D]" />
                      <span className="mt-2 text-sm font-medium text-white">
                        Click to select your artwork file
                      </span>
                      <span className="mt-1 text-xs text-[#A5A5A5]">
                        Previewed locally in your browser — attach the original file when chatting
                        via WhatsApp
                      </span>
                      <input
                        type="file"
                        accept="image/*,.pdf,.svg"
                        onChange={handleFileChange}
                        className="sr-only"
                      />
                    </label>
                  )}
                </div>

                <div className="flex flex-col gap-3 pt-2 sm:flex-row">
                  <button
                    type="submit"
                    className="flex-1 bg-[#D2A45D] px-6 py-4 text-xs font-bold tracking-[0.22em] text-[#080808] uppercase transition hover:bg-[#e5ba78]"
                  >
                    Prepare Order Enquiry
                  </button>
                  <a
                    href={buildWhatsAppUrl(buildOrderMessage())}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center gap-2 border border-white/20 px-6 py-4 text-xs font-bold tracking-[0.2em] text-white uppercase transition hover:border-[#D2A45D] hover:text-[#D2A45D]"
                  >
                    <MessageCircle className="h-4 w-4" />
                    WhatsApp Direct
                  </a>
                </div>
              </form>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
