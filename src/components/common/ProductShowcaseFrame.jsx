import React, { useState, useEffect } from "react";
import { ArrowsOutSimple, X } from "@phosphor-icons/react";

const TONE_MAP = {
  sage: "bg-gradient-to-b from-[#E7EBE2]/95 via-[#EDF0E8]/80 to-[#F4F6F1]",
  mint: "bg-gradient-to-br from-[#CCF4E8]/75 via-[#E4F3EB]/70 to-[#F4F6F1]",
  lime: "bg-gradient-to-br from-[#E6F89C]/65 via-[#EFF5DF]/65 to-[#F4F6F1]",
  peach: "bg-gradient-to-br from-[#FDE1D3]/70 via-[#F9ECE4]/70 to-[#F4F6F1]",
  white: "bg-white",
};

/**
 * Architectural screenshot stage that blends Kasi's live workspace captures
 * seamlessly into the page's sage/pastel surface on both mobile and desktop.
 */
export function ProductShowcaseFrame({
  desktopSrc,
  mobileSrc,
  alt,
  caption,
  tone = "sage",
  variant = "section",
  priority = false,
  enableZoom = true,
  aspectClass = "",
  bottomFadeClass = "",
  className = "",
}) {
  const [zoomOpen, setZoomOpen] = useState(false);

  useEffect(() => {
    if (!zoomOpen) return;
    const onKey = (e) => {
      if (e.key === "Escape") setZoomOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [zoomOpen]);

  if (variant === "bento") {
    return (
      <div
        className={`relative w-full ${aspectClass || "aspect-[16/10]"} rounded-[20px] overflow-hidden bg-[#F4F6F1] ring-1 ring-[#0B0F0C]/[0.08] shadow-[0_10px_28px_-14px_rgba(11,15,12,0.14)] ${className}`}
      >
        <picture>
          {mobileSrc && <source media="(max-width: 639px)" srcSet={mobileSrc} />}
          <img
            src={desktopSrc}
            alt={alt}
            loading={priority ? "eager" : "lazy"}
            className="w-full h-full object-cover object-left-top group-hover:scale-[1.02] transition-transform duration-500 ease-out"
          />
        </picture>
        {bottomFadeClass && (
          <div
            aria-hidden="true"
            className={`pointer-events-none absolute inset-x-0 bottom-0 h-10 bg-gradient-to-t ${bottomFadeClass} to-transparent opacity-85`}
          />
        )}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 rounded-[20px] ring-1 ring-inset ring-white/50"
        />
      </div>
    );
  }

  const outerPad =
    variant === "hero"
      ? "rounded-[26px] sm:rounded-[38px] p-2.5 sm:p-5 lg:p-6"
      : "rounded-[24px] sm:rounded-[34px] p-2.5 sm:p-4 lg:p-5";

  const canZoom = Boolean(enableZoom);
  const toneClass = TONE_MAP[tone] || TONE_MAP.sage;

  return (
    <div className={className}>
      <div
        className={`relative ${outerPad} ${toneClass} ring-1 ring-[#0B0F0C]/[0.06] overflow-hidden group`}
      >
        {/* Subtle atmospheric highlight for depth */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 left-1/2 -translate-x-1/2 w-3/4 h-44 bg-white/45 blur-3xl rounded-full"
        />

        <div
          onClick={canZoom ? () => setZoomOpen(true) : undefined}
          role={canZoom ? "button" : undefined}
          tabIndex={canZoom ? 0 : undefined}
          onKeyDown={
            canZoom
              ? (e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    setZoomOpen(true);
                  }
                }
              : undefined
          }
          aria-label={canZoom ? `Expand ${alt}` : undefined}
          className={`relative rounded-[16px] sm:rounded-[22px] overflow-hidden bg-[#F4F6F1] ring-1 ring-[#0B0F0C]/[0.08] shadow-[0_24px_56px_-20px_rgba(11,15,12,0.18),0_4px_14px_-4px_rgba(11,15,12,0.06)] ${
            canZoom ? "cursor-zoom-in" : ""
          }`}
        >
          <picture>
            {mobileSrc && <source media="(max-width: 639px)" srcSet={mobileSrc} />}
            <img
              src={desktopSrc}
              alt={alt}
              loading={priority ? "eager" : "lazy"}
              className="w-full h-auto block object-cover object-left-top transition-transform duration-500 ease-out group-hover:scale-[1.01]"
            />
          </picture>

          {/* Subtle top-edge inner sheen + gentle bottom blend */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 rounded-[16px] sm:rounded-[22px] ring-1 ring-inset ring-white/55"
          />

          {canZoom && (
            <span className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#0B0F0C]/85 text-white text-[11px] font-medium backdrop-blur-md opacity-0 group-hover:opacity-100 transition-opacity duration-200 absolute bottom-3.5 right-3.5 pointer-events-none shadow-md">
              <ArrowsOutSimple size={12} weight="bold" />
              <span>Expand view</span>
            </span>
          )}
        </div>
      </div>

      {caption && (
        <p className="mt-3.5 px-2 text-xs sm:text-sm text-[#4E5851] leading-relaxed">
          {caption}
        </p>
      )}

      {/* Fullscreen Lightbox */}
      {zoomOpen && (
        <div
          className="fixed inset-0 z-[100] bg-[#0B0F0C]/80 backdrop-blur-sm flex items-center justify-center p-3 sm:p-8"
          onClick={() => setZoomOpen(false)}
          role="dialog"
          aria-modal="true"
          aria-label={alt}
        >
          <button
            type="button"
            onClick={() => setZoomOpen(false)}
            className="fixed top-4 right-4 sm:top-6 sm:right-6 w-10 h-10 rounded-full bg-white text-[#0B0F0C] flex items-center justify-center shadow-lg hover:bg-[#DBF361] transition-colors cursor-pointer z-[101]"
            aria-label="Close preview"
          >
            <X size={18} weight="bold" />
          </button>

          <div
            className="relative max-w-[1360px] w-full max-h-[90vh] rounded-[20px] sm:rounded-[26px] overflow-hidden bg-[#F4F6F1] ring-1 ring-white/15 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <picture>
              {mobileSrc && <source media="(max-width: 639px)" srcSet={mobileSrc} />}
              <img
                src={desktopSrc}
                alt={alt}
                className="w-full h-auto max-h-[86vh] object-contain block mx-auto"
              />
            </picture>
          </div>
        </div>
      )}
    </div>
  );
}

export default ProductShowcaseFrame;
