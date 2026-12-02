import React from "react";

/**
 * KasiLogo component
 * Renders the authentic brand logo derived directly from /kasi.png (using sized WebP for fast delivery).
 *
 * @param {'mark' | 'full' | 'avatar'} variant
 * @param {'light' | 'dark'} theme
 * @param {string} className
 * @param {number} size
 */
export function KasiLogo({
  variant = "full",
  theme = "light",
  className = "",
  size = 32,
}) {
  const isDark = theme === "dark";
  const src = size <= 48 ? "/kasi-64.webp" : "/kasi-128.webp";

  if (variant === "avatar") {
    return (
      <div
        className={`rounded-full overflow-hidden shrink-0 flex items-center justify-center bg-[#F4F6F1] shadow-2xs ${className}`}
        style={{ width: `${size}px`, height: `${size}px` }}
      >
        <img
          src={src}
          alt="Kasi avatar"
          width={size}
          height={size}
          className="w-full h-full object-cover select-none scale-110"
        />
      </div>
    );
  }

  if (variant === "mark") {
    return (
      <div className={`inline-flex items-center justify-center shrink-0 ${className}`}>
        <img
          src={src}
          alt="Kasi logo"
          width={size}
          height={size}
          className="select-none object-contain"
          style={{ width: `${size}px`, height: `${size}px` }}
        />
      </div>
    );
  }

  return (
    <div className={`inline-flex items-center gap-2.5 shrink-0 ${className}`}>
      <img
        src={src}
        alt="Kasi logo"
        width={size}
        height={size}
        className="select-none object-contain"
        style={{ width: `${size}px`, height: `${size}px` }}
      />
      <span
        className={`font-display font-semibold tracking-[-0.03em] select-none leading-none lowercase ${
          isDark ? "text-white" : "text-[#0B0F0C]"
        }`}
        style={{ fontSize: `${Math.round(size * 0.78)}px` }}
      >
        kasi
      </span>
    </div>
  );
}

export default KasiLogo;
