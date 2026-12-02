import React, { Suspense, lazy, useEffect, useId, useRef, useState } from "react";
import { useReducedMotion } from "framer-motion";
import type { BotAvatarState, BotAvatarType } from "bot-avatars";

const LazyBotAvatar = lazy(() =>
  import("bot-avatars").then((mod) => ({ default: mod.BotAvatar }))
);

/**
 * Custom 100x100 SVG path centred on (50, 50) approximating Kasi's chubby round
 * silhouette with its two rounded top ear tufts.
 */
const KASI_TUFTED_SPOT_PATH =
  "M 36 19 C 31 8, 18 11, 20 23 C 20 26, 21 28, 23 30 C 13 41, 12 58, 17 73 C 22 87, 35 92, 50 92 C 65 92, 78 87, 83 73 C 88 58, 87 41, 77 30 C 79 28, 80 26, 80 23 C 82 11, 69 8, 64 19 C 57 16, 43 16, 36 19 Z";

/**
 * Global cap so at most 3 canvas instances animate simultaneously across the viewport.
 */
const MAX_ACTIVE_CANVASES = 3;
const activeSlotIds = new Set<string>();
const slotListeners = new Set<() => void>();

function notifySlotListeners() {
  slotListeners.forEach((fn) => fn());
}

function acquireCanvasSlot(id: string): boolean {
  if (activeSlotIds.has(id)) return true;
  if (activeSlotIds.size < MAX_ACTIVE_CANVASES) {
    activeSlotIds.add(id);
    notifySlotListeners();
    return true;
  }
  return false;
}

function releaseCanvasSlot(id: string) {
  if (activeSlotIds.delete(id)) {
    notifySlotListeners();
  }
}

export type PlushSpotPreset = "faq" | "footer" | "sales" | "fulfilment" | "crm";

const PRESETS: Record<
  PlushSpotPreset,
  { type: BotAvatarType; color: string; useTuftedPath?: boolean; seed: number }
> = {
  faq: { type: "pebble", color: "#95BA87", useTuftedPath: true, seed: 0.14 },
  footer: { type: "pebble", color: "#7ED8BE", useTuftedPath: true, seed: 0.37 },
  sales: { type: "clover", color: "#C8E45B", seed: 0.52 },
  fulfilment: { type: "pill", color: "#6CD8BA", seed: 0.71 },
  crm: { type: "blob", color: "#F2B69B", seed: 0.89 },
};

export interface PlushSpotAvatarProps {
  preset?: PlushSpotPreset;
  size?: number;
  state?: BotAvatarState;
  theme?: "light" | "dark";
  label?: string;
  className?: string;
}

export function PlushSpotAvatar({
  preset = "faq",
  size = 40,
  state = "default",
  theme = "light",
  label = "Kasi helper avatar",
  className = "",
}: PlushSpotAvatarProps) {
  const instanceId = useId();
  const wrapperRef = useRef<HTMLSpanElement>(null);
  const prefersReducedMotion = useReducedMotion();

  const [hasEnteredViewport, setHasEnteredViewport] = useState(false);
  const [isInViewport, setIsInViewport] = useState(false);
  const [isTabHidden, setIsTabHidden] = useState(false);
  const [hasActiveSlot, setHasActiveSlot] = useState(false);

  useEffect(() => {
    const onVis = () => setIsTabHidden(document.visibilityState === "hidden");
    document.addEventListener("visibilitychange", onVis);
    return () => document.removeEventListener("visibilitychange", onVis);
  }, []);

  useEffect(() => {
    const el = wrapperRef.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        const visible = entry.isIntersecting;
        setIsInViewport(visible);
        if (visible) {
          setHasEnteredViewport(true);
        }
      },
      { rootMargin: "80px" }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const syncSlot = () => {
      if (isInViewport && !isTabHidden && !prefersReducedMotion) {
        const granted = acquireCanvasSlot(instanceId);
        setHasActiveSlot(granted);
      } else {
        releaseCanvasSlot(instanceId);
        setHasActiveSlot(false);
      }
    };

    syncSlot();
    slotListeners.add(syncSlot);
    return () => {
      slotListeners.delete(syncSlot);
      releaseCanvasSlot(instanceId);
    };
  }, [instanceId, isInViewport, isTabHidden, prefersReducedMotion]);

  const cfg = PRESETS[preset];
  const isPaused = Boolean(prefersReducedMotion || !isInViewport || isTabHidden || !hasActiveSlot);

  return (
    <span
      ref={wrapperRef}
      style={{ width: size, height: size }}
      className={`relative inline-flex items-center justify-center shrink-0 select-none ${className}`}
    >
      {hasEnteredViewport ? (
        <Suspense
          fallback={
            <span
              aria-hidden="true"
              className="w-[78%] h-[78%] rounded-full"
              style={{ backgroundColor: cfg.color, opacity: 0.45 }}
            />
          }
        >
          <LazyBotAvatar
            type={cfg.type}
            path={cfg.useTuftedPath ? KASI_TUFTED_SPOT_PATH : undefined}
            shading="fabric"
            face="mouth"
            color={cfg.color}
            furLength={1.1}
            furDensity={1.6}
            furFuzz={0.9}
            furClumps={0.5}
            furCurl={0.7}
            roundness={1}
            depth={0.8}
            theme={theme}
            state={state}
            seed={cfg.seed}
            paused={isPaused}
            size={size}
            aria-label={label}
          />
        </Suspense>
      ) : (
        <span
          aria-hidden="true"
          className="w-[78%] h-[78%] rounded-full"
          style={{ backgroundColor: cfg.color, opacity: 0.35 }}
        />
      )}
    </span>
  );
}

export default PlushSpotAvatar;
