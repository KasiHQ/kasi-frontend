import React, { useEffect, useRef, useState, useCallback } from "react";
import {
  motion,
  AnimatePresence,
  useMotionValue,
  useSpring,
  useReducedMotion,
} from "framer-motion";

export type MascotPose =
  | "idle"
  | "wave"
  | "happy"
  | "thinking"
  | "pointing"
  | "headset"
  | "holding-card"
  | "holding-box"
  | "avatar";

export type MascotSizePreset = "avatar" | "sm" | "md" | "lg" | "hero";

/**
 * One-line-per-pose asset manifest.
 * Currently wired to the real 3D Kasi mascot (optimized from public/images/mascot.png).
 * When dedicated Recraft renders are dropped into public/mascot/, change any single line below
 * (e.g. headset: "/mascot/headset.png") — zero component code changes needed.
 */
const DEFAULT_RIG_BASE = "/mascot/mascot-rig-base.webp";
const DEFAULT_RIG_BASE_SM = "/mascot/mascot-rig-base-sm.webp";

export const MASCOT_POSE_ASSETS: Record<MascotPose, string> = {
  idle: DEFAULT_RIG_BASE,
  wave: DEFAULT_RIG_BASE,
  happy: DEFAULT_RIG_BASE,
  thinking: DEFAULT_RIG_BASE,
  pointing: DEFAULT_RIG_BASE,
  headset: DEFAULT_RIG_BASE,
  "holding-card": DEFAULT_RIG_BASE,
  "holding-box": DEFAULT_RIG_BASE,
  avatar: "/mascot/avatar.webp",
};

const SIZE_MAP: Record<MascotSizePreset, number> = {
  avatar: 40,
  sm: 96,
  md: 168,
  lg: 240,
  hero: 380,
};

const REAL_KASI_CHIPS = [
  "Order confirmed ✓",
  "Payment verified · ₦18,500",
  "Replied in 3s ✓",
  "Delivery fee locked ✓",
];

export interface MascotProps {
  pose?: MascotPose;
  size?: number | MascotSizePreset;
  peek?: boolean;
  perched?: boolean;
  priority?: boolean;
  waveOnMount?: boolean;
  interactive?: boolean;
  forcePlaceholder?: boolean;
  showShadow?: boolean;
  alt?: string;
  className?: string;
}

/**
 * Neutral Kasi-green capsule fallback rig (used only if asset fails to load or forcePlaceholder=true).
 */
function CapsuleFallback({
  eyeX,
  eyeY,
  isBlinking,
}: {
  eyeX: number;
  eyeY: number;
  isBlinking: boolean;
}) {
  return (
    <svg viewBox="0 0 200 220" className="w-full h-full overflow-visible" aria-hidden="true">
      <defs>
        <linearGradient id="kasiCapsuleGrad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#9BD88E" />
          <stop offset="55%" stopColor="#4BA36E" />
          <stop offset="100%" stopColor="#1A7A4A" />
        </linearGradient>
      </defs>
      {/* Feet */}
      <ellipse cx="78" cy="196" rx="18" ry="11" fill="#1A7A4A" />
      <ellipse cx="122" cy="196" rx="18" ry="11" fill="#1A7A4A" />
      {/* Rounded Capsule Body */}
      <rect x="38" y="24" width="124" height="168" rx="62" fill="url(#kasiCapsuleGrad)" />
      {/* Rosy Cheeks */}
      <ellipse cx="64" cy="112" rx="11" ry="7" fill="#F59E8B" opacity="0.45" />
      <ellipse cx="136" cy="112" rx="11" ry="7" fill="#F59E8B" opacity="0.45" />
      {/* Eyes */}
      <g transform={`translate(${eyeX * 3.2}, ${eyeY * 3.2})`}>
        {isBlinking ? (
          <>
            <path d="M68 96 Q76 102 84 96" stroke="#0B0F0C" strokeWidth="4" strokeLinecap="round" fill="none" />
            <path d="M116 96 Q124 102 132 96" stroke="#0B0F0C" strokeWidth="4" strokeLinecap="round" fill="none" />
          </>
        ) : (
          <>
            <circle cx="76" cy="95" r="9.5" fill="#0B0F0C" />
            <circle cx="73" cy="92" r="3" fill="#FFFFFF" />
            <circle cx="124" cy="95" r="9.5" fill="#0B0F0C" />
            <circle cx="121" cy="92" r="3" fill="#FFFFFF" />
          </>
        )}
      </g>
      {/* Kasi Lime Smile */}
      <path
        d="M86 112 Q100 125 114 112"
        stroke="#DBF361"
        strokeWidth="6"
        strokeLinecap="round"
        fill="none"
      />
    </svg>
  );
}

/**
 * Subtle pose accessories rendered when using the shared base mascot image.
 * Automatically hidden once a dedicated pose PNG/WebP is configured in MASCOT_POSE_ASSETS.
 */
function PoseAccessoryOverlay({ pose }: { pose: MascotPose }) {
  if (pose === "headset") {
    return (
      <svg
        viewBox="0 0 1024 1024"
        className="absolute inset-0 w-full h-full pointer-events-none"
        aria-hidden="true"
      >
        {/* Clean white 3D-styled support headset matching Bloop's Support Agent card */}
        <path
          d="M 235 450 C 205 225, 420 120, 560 155 C 690 188, 765 280, 742 395"
          fill="none"
          stroke="#FFFFFF"
          strokeWidth="26"
          strokeLinecap="round"
        />
        <rect
          x="198"
          y="408"
          width="54"
          height="112"
          rx="27"
          transform="rotate(-12 225 464)"
          fill="#FFFFFF"
          stroke="#DCE3DA"
          strokeWidth="6"
        />
        <rect
          x="714"
          y="330"
          width="50"
          height="106"
          rx="25"
          transform="rotate(-14 739 383)"
          fill="#FFFFFF"
          stroke="#DCE3DA"
          strokeWidth="6"
        />
        <path
          d="M 232 505 Q 290 568, 412 522"
          fill="none"
          stroke="#FFFFFF"
          strokeWidth="14"
          strokeLinecap="round"
        />
        <circle cx="418" cy="520" r="16" fill="#DBF361" stroke="#FFFFFF" strokeWidth="6" />
      </svg>
    );
  }

  if (pose === "holding-box") {
    return (
      <svg
        viewBox="0 0 1024 1024"
        className="absolute inset-0 w-full h-full pointer-events-none"
        aria-hidden="true"
      >
        {/* Crisp mini dispatch/fulfilment parcel badge held in front */}
        <g transform="translate(410, 565) rotate(-5)">
          <rect
            x="0"
            y="0"
            width="225"
            height="168"
            rx="28"
            fill="#FFFFFF"
            stroke="#0B0F0C"
            strokeOpacity="0.08"
            strokeWidth="6"
          />
          <rect x="18" y="18" width="189" height="44" rx="14" fill="#DBF361" />
          <circle cx="48" cy="40" r="10" fill="#0B0F0C" />
          <rect x="72" y="34" width="96" height="12" rx="6" fill="#0B0F0C" opacity="0.75" />
          <rect x="28" y="84" width="130" height="14" rx="7" fill="#0B0F0C" opacity="0.16" />
          <rect x="28" y="112" width="92" height="14" rx="7" fill="#1A7A4A" opacity="0.45" />
          <circle cx="178" cy="118" r="18" fill="#1A7A4A" />
          <path
            d="M170 118 L176 124 L188 112"
            stroke="#FFFFFF"
            strokeWidth="5"
            strokeLinecap="round"
            strokeLinejoin="round"
            fill="none"
          />
        </g>
      </svg>
    );
  }

  if (pose === "holding-card") {
    return (
      <svg
        viewBox="0 0 1024 1024"
        className="absolute inset-0 w-full h-full pointer-events-none"
        aria-hidden="true"
      >
        {/* Crisp mini CRM/ledger card held in front */}
        <g transform="translate(405, 560) rotate(4)">
          <rect
            x="0"
            y="0"
            width="230"
            height="172"
            rx="28"
            fill="#FFFFFF"
            stroke="#0B0F0C"
            strokeOpacity="0.08"
            strokeWidth="6"
          />
          <rect x="26" y="28" width="112" height="16" rx="8" fill="#0B0F0C" opacity="0.78" />
          <rect x="26" y="60" width="176" height="14" rx="7" fill="#0B0F0C" opacity="0.14" />
          <rect x="26" y="88" width="144" height="14" rx="7" fill="#0B0F0C" opacity="0.14" />
          <rect x="26" y="120" width="92" height="28" rx="14" fill="#FDE1D3" />
          <rect x="132" y="120" width="72" height="28" rx="14" fill="#DBF361" />
        </g>
      </svg>
    );
  }

  if (pose === "thinking") {
    return (
      <svg
        viewBox="0 0 1024 1024"
        className="absolute inset-0 w-full h-full pointer-events-none"
        aria-hidden="true"
      >
        <circle cx="775" cy="185" r="16" fill="#FFFFFF" opacity="0.9" />
        <circle cx="825" cy="132" r="26" fill="#FFFFFF" opacity="0.95" />
        <rect x="845" y="46" width="136" height="68" rx="34" fill="#0B0F0C" />
        <circle cx="885" cy="80" r="7" fill="#DBF361" />
        <circle cx="913" cy="80" r="7" fill="#DBF361" opacity="0.7" />
        <circle cx="941" cy="80" r="7" fill="#DBF361" opacity="0.4" />
      </svg>
    );
  }

  return null;
}

export function Mascot({
  pose = "idle",
  size = "md",
  peek = false,
  perched = false,
  priority = false,
  waveOnMount = false,
  interactive = true,
  forcePlaceholder = false,
  showShadow = true,
  alt = "Kasi mascot",
  className = "",
}: MascotProps) {
  const shouldReduceMotion = useReducedMotion();
  const containerRef = useRef<HTMLDivElement>(null);

  const pxSize = typeof size === "number" ? size : SIZE_MAP[size] || 168;
  const isAvatar = pose === "avatar" || size === "avatar" || pxSize <= 56;

  const [assetError, setAssetError] = useState(false);
  const [isHovered, setIsHovered] = useState(false);
  const [isBlinking, setIsBlinking] = useState(false);
  const [isWavingIntro, setIsWavingIntro] = useState(false);
  const [clickBurst, setClickBurst] = useState<{ id: number; text: string } | null>(null);
  const clickIndexRef = useRef(0);

  // Normalized eye gaze target in [-1, 1] combining cursor + scroll!
  const rawEyeX = useMotionValue(0);
  const rawEyeY = useMotionValue(0);
  const eyeX = useSpring(rawEyeX, { stiffness: 260, damping: 24, mass: 0.5 });
  const eyeY = useSpring(rawEyeY, { stiffness: 260, damping: 24, mass: 0.5 });

  // Track smoothed values in state for fallback or SVG transforms where needed,
  // while using motion values directly on the glossy 3D eye rig for 60fps zero-re-render tracking!
  const lastCursorOffset = useRef({ x: 0, y: 0 });
  const lastScrollOffset = useRef(0);

  const syncGaze = useCallback(() => {
    const combinedX = Math.max(-1, Math.min(1, lastCursorOffset.current.x));
    const combinedY = Math.max(
      -1,
      Math.min(1, lastCursorOffset.current.y + lastScrollOffset.current)
    );
    rawEyeX.set(combinedX);
    rawEyeY.set(combinedY);
  }, [rawEyeX, rawEyeY]);

  // Hero wave-on-load behavior
  useEffect(() => {
    if (!waveOnMount || shouldReduceMotion || isAvatar) return;
    const tStart = setTimeout(() => setIsWavingIntro(true), 350);
    const tEnd = setTimeout(() => setIsWavingIntro(false), 2200);
    return () => {
      clearTimeout(tStart);
      clearTimeout(tEnd);
    };
  }, [waveOnMount, shouldReduceMotion, isAvatar]);

  // Natural random blink every 3.2s to 6.0s
  useEffect(() => {
    if (shouldReduceMotion || isAvatar) return;
    let timeoutId: ReturnType<typeof setTimeout>;
    let closeTimeoutId: ReturnType<typeof setTimeout>;

    const scheduleBlink = () => {
      const nextDelay = 3200 + Math.random() * 2800;
      timeoutId = setTimeout(() => {
        setIsBlinking(true);
        closeTimeoutId = setTimeout(() => {
          setIsBlinking(false);
          scheduleBlink();
        }, 145);
      }, nextDelay);
    };

    scheduleBlink();
    return () => {
      clearTimeout(timeoutId);
      clearTimeout(closeTimeoutId);
    };
  }, [shouldReduceMotion, isAvatar]);

  // Cursor + Scroll eye tracking (eyes move inside sockets, NOT the image sliding!)
  useEffect(() => {
    if (shouldReduceMotion || isAvatar) return;

    let scrollDecayTimer: ReturnType<typeof setTimeout>;
    let prevScrollY = window.scrollY;

    const handleMouseMove = (e: MouseEvent) => {
      const el = containerRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      // Only compute if within reasonable viewport proximity
      if (rect.bottom < -300 || rect.top > window.innerHeight + 300) return;

      const eyeCenterX = rect.left + rect.width * 0.49;
      const eyeCenterY = rect.top + rect.height * 0.36;

      const dx = (e.clientX - eyeCenterX) / (window.innerWidth * 0.42);
      const dy = (e.clientY - eyeCenterY) / (window.innerHeight * 0.42);

      lastCursorOffset.current = {
        x: Math.max(-1, Math.min(1, dx)),
        y: Math.max(-1, Math.min(1, dy)),
      };
      syncGaze();
    };

    const handleScroll = () => {
      const currentY = window.scrollY;
      const delta = currentY - prevScrollY;
      prevScrollY = currentY;

      const el = containerRef.current;
      if (el) {
        const rect = el.getBoundingClientRect();
        // Look slightly toward viewport center + scroll velocity impulse
        const viewportProgress =
          (window.innerHeight * 0.5 - (rect.top + rect.height * 0.4)) /
          (window.innerHeight * 0.85);
        const velocityImpulse = Math.max(-0.55, Math.min(0.55, delta / 45));
        lastScrollOffset.current = Math.max(
          -0.85,
          Math.min(0.85, viewportProgress * 0.35 + velocityImpulse * 0.65)
        );
        syncGaze();
      }

      clearTimeout(scrollDecayTimer);
      scrollDecayTimer = setTimeout(() => {
        lastScrollOffset.current *= 0.35;
        syncGaze();
      }, 180);
    };

    window.addEventListener("mousemove", handleMouseMove, { passive: true });
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => {
      window.removeEventListener("mousemove", handleMouseMove);
      window.removeEventListener("scroll", handleScroll);
      clearTimeout(scrollDecayTimer);
    };
  }, [shouldReduceMotion, isAvatar, syncGaze]);

  const handleMascotClick = () => {
    if (!interactive || isAvatar) return;
    const text = REAL_KASI_CHIPS[clickIndexRef.current % REAL_KASI_CHIPS.length];
    clickIndexRef.current += 1;
    const id = Date.now();
    setClickBurst({ id, text });
    setTimeout(() => {
      setClickBurst((curr) => (curr?.id === id ? null : curr));
    }, 2100);
  };

  // Fast avatar render for FAQ chat & compact badges
  if (isAvatar) {
    return (
      <div
        className={`relative inline-flex items-center justify-center rounded-full overflow-hidden bg-gradient-to-br from-[#E6F89C] to-[#CCF4E8] shrink-0 select-none ${className}`}
        style={{ width: pxSize, height: pxSize }}
      >
        <img
          src={MASCOT_POSE_ASSETS.avatar}
          alt={alt}
          width={pxSize}
          height={pxSize}
          loading="lazy"
          className="w-[88%] h-[88%] object-contain translate-y-[4%]"
        />
      </div>
    );
  }

  const assetSrc = MASCOT_POSE_ASSETS[pose] || DEFAULT_RIG_BASE;
  const isUsingRigBase = assetSrc === DEFAULT_RIG_BASE && !forcePlaceholder && !assetError;
  const useCustomStaticAsset =
    assetSrc !== DEFAULT_RIG_BASE && !forcePlaceholder && !assetError;

  // Maximum pupil travel inside the 1024x1024 SVG coordinate space
  const pupilShiftX = useSpring(0, { stiffness: 260, damping: 22 });
  const pupilShiftY = useSpring(0, { stiffness: 260, damping: 22 });

  useEffect(() => {
    const unsubX = eyeX.on("change", (v) => pupilShiftX.set(v * 14));
    const unsubY = eyeY.on("change", (v) => pupilShiftY.set(v * 11));
    return () => {
      unsubX();
      unsubY();
    };
  }, [eyeX, eyeY, pupilShiftX, pupilShiftY]);

  // Compute organic body animation (grounded at feet so the mascot moves itself, never slides like a flat sticker!)
  const getBodyAnimate = () => {
    if (shouldReduceMotion) {
      return { y: 0, rotate: 0, scaleX: 1, scaleY: 1 };
    }

    if (clickBurst) {
      return {
        y: [0, 6, -18, 0],
        scaleX: [1, 1.07, 0.94, 1.02, 1],
        scaleY: [1, 0.92, 1.07, 0.98, 1],
        rotate: [0, -3, 3, 0],
      };
    }

    if (isHovered) {
      // Smooth elastic lift + joyful tilt & squishy spring bloom (no jittery shiver)
      return peek
        ? {
            y: -14,
            rotate: -4,
            scaleX: 1.04,
            scaleY: 1.04,
          }
        : {
            y: -12,
            rotate: [0, -3.5, 2.5, 0],
            scaleX: 1.045,
            scaleY: 1.045,
          };
    }

    if (isWavingIntro || pose === "wave") {
      return {
        y: [0, -6, 0],
        rotate: [0, -3.5, 2.5, -2.5, 1.5, 0],
        scaleX: [1, 1.015, 0.99, 1],
        scaleY: [1, 0.985, 1.018, 1],
      };
    }

    if (pose === "happy") {
      return {
        y: [0, -8, 0],
        scaleX: [1, 0.985, 1.018, 1],
        scaleY: [1, 1.022, 0.985, 1],
        rotate: [0, 1.2, -1.2, 0],
      };
    }

    if (pose === "pointing") {
      return {
        y: [0, -5, 0],
        rotate: [-1.5, 1.5, -1.5],
        scaleX: 1,
        scaleY: [1, 1.015, 1],
      };
    }

    // Gentle organic breathing + floating bob
    return {
      y: peek ? [4, -2, 4] : [0, -6, 0],
      scaleX: [1, 0.992, 1.008, 1],
      scaleY: [1, 1.014, 0.992, 1],
      rotate: [0, 0.6, -0.6, 0],
    };
  };

  const getBodyTransition = () => {
    if (shouldReduceMotion) return { duration: 0 };
    if (clickBurst) return { duration: 0.52, ease: [0.22, 1, 0.36, 1] };
    if (isHovered) {
      return {
        y: { type: "spring", stiffness: 320, damping: 18 },
        scaleX: { type: "spring", stiffness: 300, damping: 16 },
        scaleY: { type: "spring", stiffness: 300, damping: 16 },
        rotate: { duration: 0.65, ease: [0.22, 1, 0.36, 1] },
      };
    }
    if (isWavingIntro) {
      return { duration: 1.5, ease: "easeInOut" };
    }
    return {
      duration: 4.2,
      repeat: Infinity,
      ease: "easeInOut",
    };
  };

  return (
    <motion.div
      ref={containerRef}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      onClick={handleMascotClick}
      onKeyDown={(e) => {
        if (interactive && (e.key === "Enter" || e.key === " ")) {
          e.preventDefault();
          handleMascotClick();
        }
      }}
      role={interactive ? "button" : undefined}
      tabIndex={interactive ? 0 : undefined}
      aria-label={interactive ? `${alt} — click for live Kasi status` : alt}
      initial={
        perched && !shouldReduceMotion
          ? { opacity: 0, y: 18, scale: 0.85 }
          : undefined
      }
      whileInView={
        perched && !shouldReduceMotion
          ? { opacity: 1, y: 0, scale: 1 }
          : undefined
      }
      viewport={perched ? { once: true, amount: 0.5 } : undefined}
      className={`relative inline-flex flex-col items-center justify-center select-none outline-none focus-visible:ring-2 focus-visible:ring-[#1A7A4A] rounded-3xl ${
        interactive ? "cursor-pointer" : ""
      } ${className}`}
      style={{ width: pxSize, height: pxSize }}
    >
      {/* Playful click/tap reaction chip */}
      <AnimatePresence>
        {clickBurst && (
          <motion.div
            key={clickBurst.id}
            initial={{ opacity: 0, y: 12, scale: 0.82 }}
            animate={{ opacity: 1, y: -14, scale: 1 }}
            exit={{ opacity: 0, y: -26, scale: 0.9 }}
            transition={{ type: "spring", stiffness: 380, damping: 22 }}
            className="absolute -top-6 left-1/2 -translate-x-1/2 z-40 px-3.5 py-1.5 rounded-full bg-[#0B0F0C] text-white font-mono-labels text-[11px] font-medium whitespace-nowrap shadow-lg flex items-center gap-1.5 pointer-events-none"
          >
            <span className="w-2 h-2 rounded-full bg-[#DBF361]" />
            <span>{clickBurst.text}</span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Soft radiant pastel aura on hover */}
      <motion.div
        aria-hidden="true"
        animate={
          shouldReduceMotion
            ? { opacity: 0, scale: 0.9 }
            : isHovered
            ? { opacity: 0.85, scale: 1.08 }
            : { opacity: 0, scale: 0.85 }
        }
        transition={{ duration: 0.35, ease: "easeOut" }}
        className="absolute inset-[10%] rounded-full pointer-events-none"
        style={{
          background:
            "radial-gradient(circle, rgba(219,243,97,0.55) 0%, rgba(188,242,226,0.35) 55%, rgba(255,255,255,0) 75%)",
          filter: "blur(18px)",
        }}
      />

      {/* Soft contact shadow beneath feet that scales inversely with floating bob */}
      {showShadow && !peek && (
        <motion.div
          aria-hidden="true"
          animate={
            shouldReduceMotion
              ? { scaleX: 1, opacity: 0.18 }
              : isHovered
              ? { scaleX: 0.78, opacity: 0.12 }
              : { scaleX: [1, 0.86, 1], opacity: [0.2, 0.12, 0.2] }
          }
          transition={
            shouldReduceMotion
              ? { duration: 0 }
              : { duration: isHovered ? 0.3 : 4.2, repeat: isHovered ? 0 : Infinity, ease: "easeInOut" }
          }
          className="absolute bottom-[5%] w-[52%] h-[7%] rounded-full bg-[#0B0F0C] blur-md pointer-events-none"
        />
      )}

      {/* Grounded animated character body */}
      <motion.div
        style={{ transformOrigin: "50% 88%" }}
        animate={getBodyAnimate()}
        transition={getBodyTransition()}
        className="relative w-full h-full flex items-center justify-center"
      >
        {forcePlaceholder || assetError ? (
          <CapsuleFallback eyeX={0} eyeY={0} isBlinking={isBlinking} />
        ) : (
          <>
            <img
              src={isUsingRigBase ? DEFAULT_RIG_BASE_SM : assetSrc}
              srcSet={
                isUsingRigBase
                  ? `${DEFAULT_RIG_BASE_SM} 420w, ${DEFAULT_RIG_BASE} 768w`
                  : undefined
              }
              sizes={
                isUsingRigBase
                  ? `(max-width: 640px) ${Math.min(pxSize, 290)}px, ${pxSize}px`
                  : undefined
              }
              alt={alt}
              width={pxSize}
              height={pxSize}
              loading={priority || size === "hero" ? "eager" : "lazy"}
              fetchPriority={priority || size === "hero" ? "high" : undefined}
              decoding={priority || size === "hero" ? "sync" : "async"}
              onError={() => setAssetError(true)}
              draggable={false}
              className="w-full h-full object-contain pointer-events-none select-none"
            />

            {/* Live Interactive 3D Eye Rig (tracks cursor + scroll inside exact eye sockets of mascot.png) */}
            {isUsingRigBase && (
              <svg
                viewBox="0 0 1024 1024"
                className="absolute inset-0 w-full h-full pointer-events-none"
                aria-hidden="true"
              >
                <defs>
                  {/* Exact clip masks matching Left Eye (380,397) & Right Eye (622,337) on 1024x1024 */}
                  <clipPath id="kasiLeftEyeClip">
                    <ellipse
                      cx="380"
                      cy="397"
                      rx="38"
                      ry="32"
                      transform="rotate(-14 380 397)"
                    />
                  </clipPath>
                  <clipPath id="kasiRightEyeClip">
                    <ellipse
                      cx="622"
                      cy="337"
                      rx="37"
                      ry="34"
                      transform="rotate(-14 622 337)"
                    />
                  </clipPath>
                  <radialGradient id="kasiIrisGlow" cx="50%" cy="68%" r="55%">
                    <stop offset="0%" stopColor="#090D0A" />
                    <stop offset="68%" stopColor="#0E1811" />
                    <stop offset="100%" stopColor="#3B7A49" stopOpacity="0.85" />
                  </radialGradient>
                </defs>

                {/* LEFT EYE GAZE LAYER */}
                <g clipPath="url(#kasiLeftEyeClip)">
                  <motion.g
                    style={{
                      x: pupilShiftX,
                      y: pupilShiftY,
                      scale: isHovered ? 1.08 : 1,
                      transformOrigin: "380px 397px",
                    }}
                  >
                    <circle cx="380" cy="397" r="32" fill="url(#kasiIrisGlow)" />
                    <circle cx="380" cy="395" r="22" fill="#070A08" />
                    {/* Primary & secondary 3D glossy catchlights */}
                    <ellipse
                      cx="390"
                      cy="383"
                      rx="9.5"
                      ry="8.5"
                      transform="rotate(-15 390 383)"
                      fill="#FFFFFF"
                    />
                    <circle cx="369" cy="406" r="4.2" fill="#FFFFFF" opacity="0.72" />
                  </motion.g>

                  {/* Natural sage-green blink eyelid */}
                  <motion.rect
                    x="332"
                    y="355"
                    width="98"
                    height="84"
                    rx="24"
                    transform="rotate(-14 380 397)"
                    fill="#95BA87"
                    initial={false}
                    animate={{ scaleY: isBlinking ? 1 : 0 }}
                    transition={{ duration: 0.09, ease: "easeInOut" }}
                    style={{ transformOrigin: "380px 360px" }}
                  />
                </g>

                {/* RIGHT EYE GAZE LAYER */}
                <g clipPath="url(#kasiRightEyeClip)">
                  <motion.g
                    style={{
                      x: pupilShiftX,
                      y: pupilShiftY,
                      scale: isHovered ? 1.08 : 1,
                      transformOrigin: "622px 337px",
                    }}
                  >
                    <circle cx="622" cy="337" r="32" fill="url(#kasiIrisGlow)" />
                    <circle cx="622" cy="335" r="22" fill="#070A08" />
                    {/* Primary & secondary 3D glossy catchlights */}
                    <ellipse
                      cx="632"
                      cy="323"
                      rx="9.5"
                      ry="8.5"
                      transform="rotate(-15 632 323)"
                      fill="#FFFFFF"
                    />
                    <circle cx="611" cy="346" r="4.2" fill="#FFFFFF" opacity="0.72" />
                  </motion.g>

                  {/* Natural sage-green blink eyelid */}
                  <motion.rect
                    x="574"
                    y="294"
                    width="98"
                    height="86"
                    rx="24"
                    transform="rotate(-14 622 337)"
                    fill="#95BA87"
                    initial={false}
                    animate={{ scaleY: isBlinking ? 1 : 0 }}
                    transition={{ duration: 0.09, ease: "easeInOut" }}
                    style={{ transformOrigin: "622px 300px" }}
                  />
                </g>

              </svg>
            )}

            {/* Pose-specific accessories until custom Recraft pose files are swapped in */}
            {!useCustomStaticAsset && <PoseAccessoryOverlay pose={pose} />}
          </>
        )}
      </motion.div>
    </motion.div>
  );
}

export default Mascot;
