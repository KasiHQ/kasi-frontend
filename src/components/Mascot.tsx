import React, { useEffect, useRef, useState, useCallback, useId } from "react";
import {
  motion,
  AnimatePresence,
  useMotionValue,
  useMotionTemplate,
  useSpring,
  useTransform,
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

export type MascotActivityState = "default" | "working" | "sleeping";
export type MascotSizePreset = "avatar" | "sm" | "md" | "lg" | "hero";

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

/**
 * Optional layered rig paths if separate transparent parts are dropped into public/mascot/.
 * Leaving entries null uses the unified rig-base WebP + live SVG 3D eye overlay.
 */
export const MASCOT_LAYER_ASSETS: {
  body: string | null;
  eyes: string | null;
  arm: string | null;
} = {
  body: null,
  eyes: null,
  arm: null,
};

const SIZE_MAP: Record<MascotSizePreset, number> = {
  avatar: 40,
  sm: 96,
  md: 168,
  lg: 240,
  hero: 380,
};

const REAL_KASI_CHIPS = [
  "Sale closed ✓",
  "Order confirmed ✓",
  "Payment verified · ₦18,500",
  "Replied in 3s ✓",
];

const SLEEP_IDLE_MS = 20_000;

/**
 * Progressive rear cushion extrusion slices for volumetric 3D depth during turns & tilts.
 * Uses CSS mask-image over the mascot silhouette so turns show rounded fur thickness, never a flat sheet.
 */
const VOLUME_DEPTH_SLICES = [
  { z: -4, scale: 0.992, color: "#7B9F6B" },
  { z: -9, scale: 0.98, color: "#688D59" },
  { z: -14, scale: 0.964, color: "#577A49" },
  { z: -19, scale: 0.944, color: "#47683B" },
  { z: -24, scale: 0.918, color: "#39562F" },
];

export interface MascotProps {
  pose?: MascotPose;
  /** Controlled activity state ('default' | 'working' | 'sleeping'). Auto-sleeps after 20s idle when omitted. */
  state?: MascotActivityState;
  size?: number | MascotSizePreset;
  peek?: boolean;
  perched?: boolean;
  priority?: boolean;
  waveOnMount?: boolean;
  interactive?: boolean;
  forcePlaceholder?: boolean;
  forceReducedMotion?: boolean;
  enableAutoSleep?: boolean;
  showShadow?: boolean;
  /** Biases eye + head direction (e.g. { x: 0.78, y: 0.05 } to watch the hero chat card). */
  lookBias?: { x: number; y: number } | null;
  /** Incrementing counter that triggers a celebratory happy hop (e.g. when "REPLIED IN 3S" appears). */
  happyTrigger?: number;
  /** Incrementing counter that triggers a brief glance toward glanceDirection (e.g. on channel switch). */
  glanceTrigger?: number;
  glanceDirection?: { x: number; y: number };
  alt?: string;
  className?: string;
}

function CapsuleFallback({
  eyeX,
  eyeY,
  eyesClosed,
}: {
  eyeX: number;
  eyeY: number;
  eyesClosed: boolean;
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
      <ellipse cx="78" cy="196" rx="18" ry="11" fill="#1A7A4A" />
      <ellipse cx="122" cy="196" rx="18" ry="11" fill="#1A7A4A" />
      <rect x="38" y="24" width="124" height="168" rx="62" fill="url(#kasiCapsuleGrad)" />
      <ellipse cx="64" cy="112" rx="11" ry="7" fill="#F59E8B" opacity="0.45" />
      <ellipse cx="136" cy="112" rx="11" ry="7" fill="#F59E8B" opacity="0.45" />
      <g transform={`translate(${eyeX * 3.2}, ${eyeY * 3.2})`}>
        {eyesClosed ? (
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

function PoseAccessoryOverlay({ pose }: { pose: MascotPose }) {
  if (pose === "headset") {
    return (
      <svg viewBox="0 0 1024 1024" className="absolute inset-0 w-full h-full pointer-events-none" aria-hidden="true">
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
      <svg viewBox="0 0 1024 1024" className="absolute inset-0 w-full h-full pointer-events-none" aria-hidden="true">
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
      <svg viewBox="0 0 1024 1024" className="absolute inset-0 w-full h-full pointer-events-none" aria-hidden="true">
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
      <svg viewBox="0 0 1024 1024" className="absolute inset-0 w-full h-full pointer-events-none" aria-hidden="true">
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
  state: controlledState,
  size = "md",
  peek = false,
  perched = false,
  priority = false,
  waveOnMount = false,
  interactive = true,
  forcePlaceholder = false,
  forceReducedMotion = false,
  enableAutoSleep,
  showShadow = true,
  lookBias = null,
  happyTrigger = 0,
  glanceTrigger = 0,
  glanceDirection = { x: 0.84, y: -0.06 },
  alt = "Kasi mascot",
  className = "",
}: MascotProps) {
  const prefersReducedMotion = useReducedMotion();
  const shouldReduceMotion = Boolean(prefersReducedMotion || forceReducedMotion);
  const uid = useId().replace(/:/g, "");
  const containerRef = useRef<HTMLDivElement>(null);

  const pxSize = typeof size === "number" ? size : SIZE_MAP[size] || 168;
  const isAvatar = pose === "avatar" || size === "avatar" || pxSize <= 56;

  const [assetError, setAssetError] = useState(false);
  const [isHovered, setIsHovered] = useState(false);
  const [isBlinking, setIsBlinking] = useState(false);
  const [isWavingIntro, setIsWavingIntro] = useState(false);
  const [isAutoSleeping, setIsAutoSleeping] = useState(false);
  const [isHappyHopping, setIsHappyHopping] = useState(false);
  const [isGlancing, setIsGlancing] = useState(false);
  const [clickBurst, setClickBurst] = useState<{ id: number; text: string } | null>(null);
  const clickIndexRef = useRef(0);
  const prevHappyRef = useRef(happyTrigger);
  const prevGlanceRef = useRef(glanceTrigger);

  const autoSleepEnabled = enableAutoSleep ?? controlledState === undefined;
  const effectiveState: MascotActivityState =
    controlledState ?? (isAutoSleeping ? "sleeping" : "default");
  const isSleeping = effectiveState === "sleeping";
  const isWorking = effectiveState === "working";

  // Normalized eye & head gaze target in [-1, 1]
  const rawEyeX = useMotionValue(0);
  const rawEyeY = useMotionValue(0);
  const eyeX = useSpring(rawEyeX, { stiffness: 220, damping: 24, mass: 0.55 });
  const eyeY = useSpring(rawEyeY, { stiffness: 220, damping: 24, mass: 0.55 });

  // Subtle smoothed head follow & real 3D stereo turn (small range so plush depth reads cleanly)
  const headX = useTransform(eyeX, [-1, 1], shouldReduceMotion ? [0, 0] : [-4, 4]);
  const headY = useTransform(eyeY, [-1, 1], shouldReduceMotion ? [0, 0] : [-2.5, 2.5]);
  const headTilt = useTransform(eyeX, [-1, 1], shouldReduceMotion ? [0, 0] : [-2, 2]);
  const headRotateY = useTransform(eyeX, [-1, 1], shouldReduceMotion ? [0, 0] : [-12, 12]);
  const headRotateX = useTransform(eyeY, [-1, 1], shouldReduceMotion ? [0, 0] : [8, -8]);

  // Shifting spherical studio highlight + edge contour across the plush belly and forehead
  const sheenSpotX = useTransform(eyeX, [-1, 1], [32, 68]);
  const sheenSpotY = useTransform(eyeY, [-1, 1], [24, 52]);
  const dynamicSheenBg = useMotionTemplate`radial-gradient(circle at ${sheenSpotX}% ${sheenSpotY}%, rgba(255,255,255,0.28) 0%, rgba(219,243,97,0.12) 28%, rgba(255,255,255,0) 56%, rgba(11,15,12,0.2) 100%)`;

  const pupilShiftX = useTransform(eyeX, [-1, 1], shouldReduceMotion ? [0, 0] : [-14.5, 14.5]);
  const pupilShiftY = useTransform(eyeY, [-1, 1], shouldReduceMotion ? [0, 0] : [-11, 11]);

  const lastCursorOffset = useRef({ x: 0, y: 0 });
  const lastTiltOffset = useRef({ x: 0, y: 0 });
  const lastScrollOffset = useRef(0);
  const lookBiasRef = useRef(lookBias);
  const isGlancingRef = useRef(isGlancing);
  const glanceDirRef = useRef(glanceDirection);

  useEffect(() => {
    lookBiasRef.current = lookBias;
    isGlancingRef.current = isGlancing;
    glanceDirRef.current = glanceDirection;
  });

  const syncGaze = useCallback(() => {
    if (shouldReduceMotion || isSleeping) {
      rawEyeX.set(0);
      rawEyeY.set(0);
      return;
    }

    if (isGlancingRef.current) {
      rawEyeX.set(Math.max(-1, Math.min(1, glanceDirRef.current.x)));
      rawEyeY.set(Math.max(-1, Math.min(1, glanceDirRef.current.y)));
      return;
    }

    const bias = lookBiasRef.current;
    const pointerX = lastCursorOffset.current.x || lastTiltOffset.current.x;
    const pointerY = lastCursorOffset.current.y || lastTiltOffset.current.y;

    const targetX = bias ? bias.x * 0.72 + pointerX * 0.28 : pointerX;
    const targetY = bias
      ? bias.y * 0.72 + pointerY * 0.28
      : pointerY + lastScrollOffset.current;

    rawEyeX.set(Math.max(-1, Math.min(1, targetX)));
    rawEyeY.set(Math.max(-1, Math.min(1, targetY)));
  }, [rawEyeX, rawEyeY, shouldReduceMotion, isSleeping]);

  useEffect(() => {
    syncGaze();
  }, [isWorking, isSleeping, isGlancing, lookBias, syncGaze]);

  // 20-second inactivity auto-sleep, waking immediately on pointer/touch/keyboard input
  useEffect(() => {
    if (!autoSleepEnabled || shouldReduceMotion || isAvatar) return;

    let sleepTimer: ReturnType<typeof setTimeout>;
    const resetIdleTimer = () => {
      setIsAutoSleeping((prev) => (prev ? false : prev));
      clearTimeout(sleepTimer);
      sleepTimer = setTimeout(() => {
        setIsAutoSleeping(true);
      }, SLEEP_IDLE_MS);
    };

    resetIdleTimer();
    window.addEventListener("pointermove", resetIdleTimer, { passive: true });
    window.addEventListener("pointerdown", resetIdleTimer, { passive: true });
    window.addEventListener("keydown", resetIdleTimer, { passive: true });
    window.addEventListener("touchstart", resetIdleTimer, { passive: true });

    return () => {
      clearTimeout(sleepTimer);
      window.removeEventListener("pointermove", resetIdleTimer);
      window.removeEventListener("pointerdown", resetIdleTimer);
      window.removeEventListener("keydown", resetIdleTimer);
      window.removeEventListener("touchstart", resetIdleTimer);
    };
  }, [autoSleepEnabled, shouldReduceMotion, isAvatar]);

  // Hero wave-on-load behavior
  useEffect(() => {
    if (!waveOnMount || shouldReduceMotion || isAvatar) return;
    const tStart = setTimeout(() => setIsWavingIntro(true), 320);
    const tEnd = setTimeout(() => setIsWavingIntro(false), 2100);
    return () => {
      clearTimeout(tStart);
      clearTimeout(tEnd);
    };
  }, [waveOnMount, shouldReduceMotion, isAvatar]);

  // React to external happy hop trigger (e.g. "REPLIED IN 3S" in hero chat)
  useEffect(() => {
    if (happyTrigger === prevHappyRef.current) return;
    prevHappyRef.current = happyTrigger;
    if (shouldReduceMotion || isAvatar || isSleeping) return;

    const raf = requestAnimationFrame(() => setIsHappyHopping(true));
    const timer = setTimeout(() => setIsHappyHopping(false), 680);
    return () => {
      cancelAnimationFrame(raf);
      clearTimeout(timer);
    };
  }, [happyTrigger, shouldReduceMotion, isAvatar, isSleeping]);

  // React to external glance trigger (e.g. channel tab switch WhatsApp -> Instagram -> Telegram)
  useEffect(() => {
    if (glanceTrigger === prevGlanceRef.current) return;
    prevGlanceRef.current = glanceTrigger;
    if (shouldReduceMotion || isAvatar || isSleeping) return;

    const raf = requestAnimationFrame(() => setIsGlancing(true));
    const timer = setTimeout(() => setIsGlancing(false), 1150);
    return () => {
      cancelAnimationFrame(raf);
      clearTimeout(timer);
    };
  }, [glanceTrigger, shouldReduceMotion, isAvatar, isSleeping]);

  // Random natural blink every 3.0s to 6.0s
  useEffect(() => {
    if (shouldReduceMotion || isAvatar || isSleeping) return;
    let timeoutId: ReturnType<typeof setTimeout>;
    let closeTimeoutId: ReturnType<typeof setTimeout>;

    const scheduleBlink = () => {
      const nextDelay = 3000 + Math.random() * 3000;
      timeoutId = setTimeout(() => {
        setIsBlinking(true);
        closeTimeoutId = setTimeout(() => {
          setIsBlinking(false);
          scheduleBlink();
        }, 150);
      }, nextDelay);
    };

    scheduleBlink();
    return () => {
      clearTimeout(timeoutId);
      clearTimeout(closeTimeoutId);
    };
  }, [shouldReduceMotion, isAvatar, isSleeping]);

  // Desktop cursor + scroll gaze & mobile deviceorientation tilt tracking
  useEffect(() => {
    if (shouldReduceMotion || isAvatar) return;

    let scrollDecayTimer: ReturnType<typeof setTimeout>;
    let prevScrollY = window.scrollY;

    const handleMouseMove = (e: MouseEvent) => {
      const el = containerRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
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

    const handleDeviceOrientation = (e: DeviceOrientationEvent) => {
      if (e.gamma == null || e.beta == null) return;
      // Only apply tilt when no mouse cursor is driving gaze
      if (lastCursorOffset.current.x !== 0 || lastCursorOffset.current.y !== 0) return;
      const tx = Math.max(-0.75, Math.min(0.75, e.gamma / 28));
      const ty = Math.max(-0.65, Math.min(0.65, (e.beta - 45) / 32));
      lastTiltOffset.current = { x: tx, y: ty };
      syncGaze();
    };

    const handleScroll = () => {
      const currentY = window.scrollY;
      const delta = currentY - prevScrollY;
      prevScrollY = currentY;

      const el = containerRef.current;
      if (el) {
        const rect = el.getBoundingClientRect();
        const viewportProgress =
          (window.innerHeight * 0.5 - (rect.top + rect.height * 0.4)) /
          (window.innerHeight * 0.85);
        const velocityImpulse = Math.max(-0.5, Math.min(0.5, delta / 48));
        lastScrollOffset.current = Math.max(
          -0.8,
          Math.min(0.8, viewportProgress * 0.32 + velocityImpulse * 0.6)
        );
        syncGaze();
      }

      clearTimeout(scrollDecayTimer);
      scrollDecayTimer = setTimeout(() => {
        lastScrollOffset.current *= 0.3;
        syncGaze();
      }, 180);
    };

    window.addEventListener("mousemove", handleMouseMove, { passive: true });
    window.addEventListener("scroll", handleScroll, { passive: true });
    window.addEventListener("deviceorientation", handleDeviceOrientation, { passive: true });
    return () => {
      window.removeEventListener("mousemove", handleMouseMove);
      window.removeEventListener("scroll", handleScroll);
      window.removeEventListener("deviceorientation", handleDeviceOrientation);
      clearTimeout(scrollDecayTimer);
    };
  }, [shouldReduceMotion, isAvatar, syncGaze]);

  const handleMascotClick = () => {
    if (!interactive || isAvatar) return;
    setIsAutoSleeping(false);
    const text = REAL_KASI_CHIPS[clickIndexRef.current % REAL_KASI_CHIPS.length];
    clickIndexRef.current += 1;
    const id = Date.now();
    setClickBurst({ id, text });
    setTimeout(() => {
      setClickBurst((curr) => (curr?.id === id ? null : curr));
    }, 2200);
  };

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

  const getBodyAnimate = () => {
    if (shouldReduceMotion) {
      return { y: 0, rotate: 0, rotateX: 0, rotateY: 0, scaleX: 1, scaleY: 1 };
    }

    // Click / tap: crouch squash -> mid-air stretch hop + volumetric 3D plush twist (no flat 180/360 card flip!)
    if (clickBurst) {
      return {
        y: [0, 5, -26, -22, 4, 0],
        scaleX: [1, 1.09, 0.91, 0.95, 1.1, 1],
        scaleY: [1, 0.89, 1.1, 1.05, 0.89, 1],
        rotate: [0, -4, 6, -3, 1.5, 0],
        rotateY: [0, -10, 20, -14, 6, 0],
        rotateX: [0, 7, -9, 5, -3, 0],
      };
    }

    // Happy hop when "REPLIED IN 3S" lands in the hero chat
    if (isHappyHopping) {
      return {
        y: [0, 4, -22, 3, 0],
        scaleX: [1, 1.07, 0.92, 1.08, 1],
        scaleY: [1, 0.91, 1.09, 0.91, 1],
        rotate: [0, -3.5, 4.5, -2, 0],
        rotateY: [0, 8, -6, 3, 0],
        rotateX: [0, -5, 4, 0, 0],
      };
    }

    // Working mode: attentive small bounces facing the chat with subtle 3D lean
    if (isWorking) {
      return {
        y: [0, -10, 0],
        scaleX: [1.025, 0.975, 1.025],
        scaleY: [0.975, 1.038, 0.975],
        rotate: [1.5, 3.5, 1.5],
        rotateY: [8, 13, 8],
        rotateX: [-2, 3, -2],
      };
    }

    // Sleeping mode: eyes shut, cozy slow deep breathing
    if (isSleeping) {
      return {
        y: [2, 4, 2],
        scaleX: [1, 0.986, 1],
        scaleY: [1, 1.024, 1],
        rotate: [2.8, 3.8, 2.8],
        rotateY: 0,
        rotateX: 4,
      };
    }

    if (isHovered) {
      return peek
        ? { y: -14, rotate: -4, rotateX: -3, rotateY: -6, scaleX: 1.04, scaleY: 1.04 }
        : {
            y: -11,
            rotate: [0, -2.5, 2, 0],
            rotateY: [-6, 8, 0],
            rotateX: [-3, 3, 0],
            scaleX: 1.04,
            scaleY: 1.04,
          };
    }

    if (isWavingIntro || pose === "wave") {
      return {
        y: [0, -6, 0],
        rotate: [0, -3.5, 2.5, -2.5, 1.5, 0],
        rotateY: [0, -10, 8, -5, 3, 0],
        rotateX: [0, -3, 2, 0],
        scaleX: [1, 1.015, 0.99, 1],
        scaleY: [1, 0.985, 1.02, 1],
      };
    }

    if (pose === "happy") {
      return {
        y: [0, -9, 0],
        scaleX: [1, 0.982, 1.02, 1],
        scaleY: [1, 1.025, 0.985, 1],
        rotate: [0, 1.4, -1.4, 0],
        rotateY: [-5, 5, -5],
        rotateX: 0,
      };
    }

    if (pose === "pointing") {
      return {
        y: [0, -5, 0],
        rotate: [-1.5, 1.5, -1.5],
        rotateY: [-7, 7, -7],
        rotateX: 0,
        scaleX: 1,
        scaleY: [1, 1.02, 1],
      };
    }

    // Default breathing: slow 4s scale 1 -> 1.02 + subtle continuous 3D depth sway
    return {
      y: peek ? [4, -1, 4] : [0, -5, 0],
      scaleX: [1, 0.988, 1],
      scaleY: [1, 1.02, 1],
      rotate: [0, 0.55, -0.55, 0],
      rotateY: [-5, 5, -5],
      rotateX: [-2, 2.5, -2],
    };
  };

  const getBodyTransition = () => {
    if (shouldReduceMotion) return { duration: 0 };
    if (clickBurst) return { duration: 0.68, ease: [0.22, 1, 0.36, 1] };
    if (isHappyHopping) return { duration: 0.62, ease: [0.22, 1, 0.36, 1] };
    if (isWorking) {
      return { duration: 0.54, repeat: Infinity, ease: "easeInOut" };
    }
    if (isSleeping) {
      return { duration: 5.6, repeat: Infinity, ease: "easeInOut" };
    }
    if (isHovered) {
      return {
        y: { type: "spring", stiffness: 320, damping: 18 },
        scaleX: { type: "spring", stiffness: 300, damping: 16 },
        scaleY: { type: "spring", stiffness: 300, damping: 16 },
        rotate: { duration: 0.6, ease: [0.22, 1, 0.36, 1] },
      };
    }
    if (isWavingIntro) {
      return { duration: 1.5, ease: "easeInOut" };
    }
    return {
      duration: 4.0,
      repeat: Infinity,
      ease: "easeInOut",
    };
  };

  const getShadowAnimate = () => {
    if (shouldReduceMotion) return { scaleX: 1, scaleY: 1, opacity: 0.18 };
    if (clickBurst) {
      return {
        scaleX: [1, 1.12, 0.56, 0.6, 1.15, 1],
        opacity: [0.2, 0.25, 0.08, 0.09, 0.26, 0.2],
      };
    }
    if (isHappyHopping) {
      return {
        scaleX: [1, 1.08, 0.64, 1.1, 1],
        opacity: [0.2, 0.24, 0.1, 0.24, 0.2],
      };
    }
    if (isWorking) {
      return {
        scaleX: [1.02, 0.78, 1.02],
        opacity: [0.22, 0.12, 0.22],
      };
    }
    if (isSleeping) {
      return {
        scaleX: [1.03, 1.07, 1.03],
        opacity: [0.22, 0.25, 0.22],
      };
    }
    if (isHovered) {
      return { scaleX: 0.78, opacity: 0.12 };
    }
    return {
      scaleX: [1, 0.88, 1],
      opacity: [0.2, 0.13, 0.2],
    };
  };

  const getShadowTransition = () => {
    if (shouldReduceMotion) return { duration: 0 };
    if (clickBurst) return { duration: 0.68, ease: [0.22, 1, 0.36, 1] };
    if (isHappyHopping) return { duration: 0.62, ease: [0.22, 1, 0.36, 1] };
    if (isWorking) return { duration: 0.54, repeat: Infinity, ease: "easeInOut" };
    if (isSleeping) return { duration: 5.6, repeat: Infinity, ease: "easeInOut" };
    if (isHovered) return { duration: 0.3, ease: "easeOut" };
    return { duration: 4.0, repeat: Infinity, ease: "easeInOut" };
  };

  const leftEyeClipId = `kasiLeftEyeClip_${uid}`;
  const rightEyeClipId = `kasiRightEyeClip_${uid}`;
  const irisGlowId = `kasiIrisGlow_${uid}`;
  const eyesClosed = isSleeping || isBlinking;

  const imgSrc = MASCOT_LAYER_ASSETS.body || (isUsingRigBase ? DEFAULT_RIG_BASE_SM : assetSrc);
  const imgSrcSet =
    !MASCOT_LAYER_ASSETS.body && isUsingRigBase
      ? `${DEFAULT_RIG_BASE_SM} 420w, ${DEFAULT_RIG_BASE} 768w`
      : undefined;
  const imgSizes =
    !MASCOT_LAYER_ASSETS.body && isUsingRigBase
      ? `(max-width: 640px) ${Math.min(pxSize, 290)}px, ${pxSize}px`
      : undefined;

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
      data-mascot-state={effectiveState}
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
      style={{ width: pxSize, height: pxSize, perspective: 700 }}
    >
      {/* Playful click/tap reaction chip ("Sale closed ✓") */}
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

      {/* Cozy floating "z z" indicator while sleeping */}
      <AnimatePresence>
        {isSleeping && !shouldReduceMotion && pxSize >= 120 && (
          <motion.div
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: [0.35, 0.85, 0.35], y: [-2, -12, -2] }}
            exit={{ opacity: 0 }}
            transition={{ duration: 3.4, repeat: Infinity, ease: "easeInOut" }}
            aria-hidden="true"
            className="absolute top-[6%] right-[14%] z-30 font-mono-labels text-xs font-semibold text-[#1A7A4A]/75 pointer-events-none select-none"
          >
            z z
          </motion.div>
        )}
      </AnimatePresence>

      {/* Soft radiant pastel aura on hover or working */}
      <motion.div
        aria-hidden="true"
        animate={
          shouldReduceMotion
            ? { opacity: 0, scale: 0.9 }
            : isHovered || isWorking
            ? { opacity: 0.82, scale: 1.07 }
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

      {/* Soft contact shadow beneath feet that scales with hop, working bounce, and bob */}
      {showShadow && !peek && (
        <motion.div
          aria-hidden="true"
          animate={getShadowAnimate()}
          transition={getShadowTransition()}
          className="absolute bottom-[5%] w-[52%] h-[7%] rounded-full bg-[#0B0F0C] blur-md pointer-events-none"
        />
      )}

      {/* Smoothed 3D head/body turn & lean following cursor, tilt, or chat card */}
      <motion.div
        style={{
          x: headX,
          y: headY,
          rotate: headTilt,
          rotateY: headRotateY,
          rotateX: headRotateX,
          transformOrigin: "50% 80%",
          transformStyle: "preserve-3d",
        }}
        className="relative w-full h-full flex items-center justify-center"
      >
        {/* Grounded squash-and-stretch + volumetric 3D twist body */}
        <motion.div
          style={{
            transformOrigin: "50% 85%",
            transformStyle: "preserve-3d",
          }}
          animate={getBodyAnimate()}
          transition={getBodyTransition()}
          className="relative w-full h-full flex items-center justify-center"
        >
          {forcePlaceholder || assetError ? (
            <CapsuleFallback eyeX={0} eyeY={0} eyesClosed={eyesClosed} />
          ) : (
            <>
              {/* Volumetric 3D Extruded Back Slices: reveals rounded fur cushion thickness when turning */}
              {!shouldReduceMotion &&
                pxSize >= 120 &&
                VOLUME_DEPTH_SLICES.map((slice) => (
                  <span
                    key={slice.z}
                    aria-hidden="true"
                    className="absolute inset-0 pointer-events-none select-none"
                    style={{
                      transform: `translateZ(${slice.z}px) scale(${slice.scale})`,
                      backgroundColor: slice.color,
                      WebkitMaskImage: `url(${imgSrc})`,
                      maskImage: `url(${imgSrc})`,
                      WebkitMaskSize: "contain",
                      maskSize: "contain",
                      WebkitMaskRepeat: "no-repeat",
                      maskRepeat: "no-repeat",
                      WebkitMaskPosition: "center",
                      maskPosition: "center",
                    }}
                  />
                ))}

              {/* Subtle plush fur edge-sway layer */}
              {!shouldReduceMotion && pxSize >= 120 && (
                <motion.img
                  src={imgSrc}
                  alt=""
                  aria-hidden="true"
                  width={pxSize}
                  height={pxSize}
                  loading="lazy"
                  decoding="async"
                  draggable={false}
                  animate={{
                    scaleX: [1.02, 1.036, 1.02],
                    scaleY: [1.016, 1.03, 1.016],
                    rotate: [-1.1, 1.1, -1.1],
                  }}
                  transition={{
                    duration: isSleeping ? 5.2 : 3.3,
                    repeat: Infinity,
                    ease: "easeInOut",
                  }}
                  style={{ transform: "translateZ(-1px)" }}
                  className="absolute inset-0 w-full h-full object-contain pointer-events-none select-none opacity-[0.22] blur-[2.5px]"
                />
              )}

              {/* Crisp foreground Recraft Mascot PNG/WebP */}
              <img
                src={imgSrc}
                srcSet={imgSrcSet}
                sizes={imgSizes}
                alt={alt}
                width={pxSize}
                height={pxSize}
                loading={priority || size === "hero" ? "eager" : "lazy"}
                fetchPriority={priority || size === "hero" ? "high" : undefined}
                decoding={priority || size === "hero" ? "sync" : "async"}
                onError={() => setAssetError(true)}
                draggable={false}
                style={{ transform: "translateZ(2px)" }}
                className="relative z-10 w-full h-full object-contain pointer-events-none select-none"
              />

              {/* Dynamic spherical key-light sheen & contour masked to the mascot silhouette */}
              {!shouldReduceMotion && pxSize >= 120 && (
                <motion.span
                  aria-hidden="true"
                  className="absolute inset-0 z-15 pointer-events-none select-none"
                  style={{
                    transform: "translateZ(4px)",
                    background: dynamicSheenBg,
                    mixBlendMode: "soft-light",
                    WebkitMaskImage: `url(${imgSrc})`,
                    maskImage: `url(${imgSrc})`,
                    WebkitMaskSize: "contain",
                    maskSize: "contain",
                    WebkitMaskRepeat: "no-repeat",
                    maskRepeat: "no-repeat",
                    WebkitMaskPosition: "center",
                    maskPosition: "center",
                  }}
                />
              )}

              {/* Optional separate arm layer if provided later */}
              {MASCOT_LAYER_ASSETS.arm && (
                <img
                  src={MASCOT_LAYER_ASSETS.arm}
                  alt=""
                  aria-hidden="true"
                  style={{ transform: "translateZ(8px)" }}
                  className="absolute inset-0 z-20 w-full h-full object-contain pointer-events-none select-none"
                />
              )}

              {/* Live Interactive 3D Eye Rig raised in Z-space for stereo parallax on head turns */}
              {isUsingRigBase && (
                <svg
                  viewBox="0 0 1024 1024"
                  style={{ transform: "translateZ(10px)" }}
                  className="absolute inset-0 z-20 w-full h-full pointer-events-none"
                  aria-hidden="true"
                >
                  <defs>
                    <clipPath id={leftEyeClipId}>
                      <ellipse
                        cx="380"
                        cy="397"
                        rx="41"
                        ry="36"
                        transform="rotate(-14 380 397)"
                      />
                    </clipPath>
                    <clipPath id={rightEyeClipId}>
                      <ellipse
                        cx="622"
                        cy="337"
                        rx="40"
                        ry="37"
                        transform="rotate(-14 622 337)"
                      />
                    </clipPath>
                    <radialGradient id={irisGlowId} cx="50%" cy="68%" r="55%">
                      <stop offset="0%" stopColor="#090D0A" />
                      <stop offset="68%" stopColor="#0E1811" />
                      <stop offset="100%" stopColor="#3B7A49" stopOpacity="0.85" />
                    </radialGradient>
                    <linearGradient id={`kasiLidGrad_${uid}`} x1="0%" y1="0%" x2="0%" y2="100%">
                      <stop offset="0%" stopColor="#ABC69D" />
                      <stop offset="60%" stopColor="#97BA89" />
                      <stop offset="100%" stopColor="#89AE7B" />
                    </linearGradient>
                  </defs>

                  {/* LEFT EYE GAZE LAYER */}
                  <g clipPath={`url(#${leftEyeClipId})`}>
                    <motion.g
                      style={{
                        x: pupilShiftX,
                        y: pupilShiftY,
                        scale: isHovered || isHappyHopping ? 1.08 : 1,
                        transformOrigin: "380px 397px",
                      }}
                    >
                      <circle cx="380" cy="397" r="32" fill={`url(#${irisGlowId})`} />
                      <circle cx="380" cy="395" r="22" fill="#070A08" />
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

                    {/* Sage-green eyelid for natural blink and sleeping */}
                    <motion.g
                      initial={false}
                      animate={{ scaleY: eyesClosed ? 1 : 0 }}
                      transition={{
                        duration: isSleeping ? 0.35 : 0.09,
                        ease: "easeInOut",
                      }}
                      style={{ transformOrigin: "380px 358px" }}
                    >
                      <rect
                        x="328"
                        y="350"
                        width="106"
                        height="94"
                        rx="28"
                        transform="rotate(-14 380 397)"
                        fill={`url(#kasiLidGrad_${uid})`}
                      />
                      {isSleeping && (
                        <path
                          d="M 353 402 Q 382 418 408 389"
                          stroke="#263B25"
                          strokeWidth="7"
                          strokeLinecap="round"
                          fill="none"
                        />
                      )}
                    </motion.g>
                  </g>

                  {/* RIGHT EYE GAZE LAYER */}
                  <g clipPath={`url(#${rightEyeClipId})`}>
                    <motion.g
                      style={{
                        x: pupilShiftX,
                        y: pupilShiftY,
                        scale: isHovered || isHappyHopping ? 1.08 : 1,
                        transformOrigin: "622px 337px",
                      }}
                    >
                      <circle cx="622" cy="337" r="32" fill={`url(#${irisGlowId})`} />
                      <circle cx="622" cy="335" r="22" fill="#070A08" />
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

                    {/* Sage-green eyelid for natural blink and sleeping */}
                    <motion.g
                      initial={false}
                      animate={{ scaleY: eyesClosed ? 1 : 0 }}
                      transition={{
                        duration: isSleeping ? 0.35 : 0.09,
                        ease: "easeInOut",
                      }}
                      style={{ transformOrigin: "622px 298px" }}
                    >
                      <rect
                        x="570"
                        y="290"
                        width="106"
                        height="96"
                        rx="28"
                        transform="rotate(-14 622 337)"
                        fill={`url(#kasiLidGrad_${uid})`}
                      />
                      {isSleeping && (
                        <path
                          d="M 596 342 Q 624 358 650 329"
                          stroke="#263B25"
                          strokeWidth="7"
                          strokeLinecap="round"
                          fill="none"
                        />
                      )}
                    </motion.g>
                  </g>
                </svg>
              )}

              {/* Pose-specific accessories until custom Recraft pose files are swapped in */}
              {!useCustomStaticAsset && (
                <div className="absolute inset-0 z-30 pointer-events-none">
                  <PoseAccessoryOverlay pose={pose} />
                </div>
              )}
            </>
          )}
        </motion.div>
      </motion.div>
    </motion.div>
  );
}

export default Mascot;
