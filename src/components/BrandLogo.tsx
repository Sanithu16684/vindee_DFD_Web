import React from "react";

interface BrandLogoProps {
  className?: string;
  compact?: boolean;
}

export function BrandLogo({ className = "", compact = false }: BrandLogoProps) {
  return (
    <span className={`inline-flex items-center gap-3 select-none ${className}`}>
      {/* Replace this SVG mark with an <img src="/logo.png" /> once the official VEE N DEE logo file is supplied */}
      <svg
        width="34"
        height="34"
        viewBox="0 0 36 36"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className="shrink-0"
      >
        <rect
          x="1"
          y="1"
          width="34"
          height="34"
          rx="4"
          stroke="#D2A45D"
          strokeWidth="1.5"
        />
        <path
          d="M8.5 11.5L14 24.5L19.5 11.5"
          stroke="#FFFFFF"
          strokeWidth="2.2"
          strokeLinecap="square"
          strokeLinejoin="miter"
        />
        <path
          d="M21.5 11.5H25C27.4853 11.5 29.5 13.5147 29.5 16V20C29.5 22.4853 27.4853 24.5 25 24.5H21.5V11.5Z"
          stroke="#D2A45D"
          strokeWidth="2.2"
          strokeLinejoin="miter"
        />
      </svg>
      {!compact && (
        <span className="flex flex-col leading-none">
          <span className="font-display text-lg font-extrabold tracking-[0.22em] text-white">
            VEE N DEE
          </span>
          <span className="mt-1 font-mono text-[9px] tracking-[0.28em] text-[#D2A45D] uppercase">
            DTF Apparel Studio
          </span>
        </span>
      )}
    </span>
  );
}
