import React, { useState, useEffect } from "react";
import { BotAvatar, type BotAvatarState, type BotAvatarType } from "bot-avatars";
import { Mascot } from "../components/Mascot";
import KasiLogo from "../components/common/KasiLogo";

/**
 * Custom 100x100 SVG path centred on (50, 50) approximating Kasi's chubby round
 * plush silhouette with its two rounded top ear tufts.
 */
export const KASI_TUFTED_PATH =
  "M 36 19 C 31 8, 18 11, 20 23 C 20 26, 21 28, 23 30 C 13 41, 12 58, 17 73 C 22 87, 35 92, 50 92 C 65 92, 78 87, 83 73 C 88 58, 87 41, 77 30 C 79 28, 80 26, 80 23 C 82 11, 69 8, 64 19 C 57 16, 43 16, 36 19 Z";

type ShapeChoice = "tufted" | "pebble" | "blob" | "pill";

const SHAPE_OPTIONS: { id: ShapeChoice; label: string; type: BotAvatarType; useCustomPath?: boolean }[] = [
  { id: "tufted", label: "Custom Ear-Tuft Path", type: "pebble", useCustomPath: true },
  { id: "pebble", label: "Pebble", type: "pebble" },
  { id: "blob", label: "Blob", type: "blob" },
  { id: "pill", label: "Pill", type: "pill" },
];

const SAMPLED_SWATCHES = [
  { hex: "#95BA87", label: "Mid Fur (#95BA87)" },
  { hex: "#AAC29C", label: "Crown Fur (#AAC29C)" },
  { hex: "#87A071", label: "Cheek Shade (#87A071)" },
];

export default function MascotLab() {
  const [labState, setLabState] = useState<BotAvatarState>("default");
  const [reducedMotion, setReducedMotion] = useState(false);
  const [selectedShape, setSelectedShape] = useState<ShapeChoice>("tufted");
  const [sampledColor, setSampledColor] = useState("#95BA87");

  // Enforce noindex, nofollow on /mascot-lab
  useEffect(() => {
    const prevTitle = document.title;
    document.title = "Mascot Lab (Internal) — Kasi";

    let robotsMeta = document.querySelector('meta[name="robots"]') as HTMLMetaElement | null;
    const prevContent = robotsMeta?.getAttribute("content") ?? null;
    let created = false;

    if (!robotsMeta) {
      robotsMeta = document.createElement("meta");
      robotsMeta.name = "robots";
      document.head.appendChild(robotsMeta);
      created = true;
    }
    robotsMeta.content = "noindex, nofollow";

    return () => {
      document.title = prevTitle;
      if (created && robotsMeta?.parentNode) {
        robotsMeta.parentNode.removeChild(robotsMeta);
      } else if (robotsMeta && prevContent !== null) {
        robotsMeta.content = prevContent;
      }
    };
  }, []);

  const activeShapeObj = SHAPE_OPTIONS.find((s) => s.id === selectedShape) || SHAPE_OPTIONS[0];

  const sharedBotProps = {
    type: activeShapeObj.type,
    path: activeShapeObj.useCustomPath ? KASI_TUFTED_PATH : undefined,
    shading: "fabric" as const,
    face: "mouth" as const,
    color: sampledColor,
    furLength: 1.1,
    furDensity: 1.6,
    furFuzz: 0.9,
    furClumps: 0.5,
    furCurl: 0.7,
    roundness: 1,
    depth: 0.8,
    state: labState,
    paused: reducedMotion,
  };

  return (
    <div className="min-h-screen bg-[#F4F6F1] text-[#0B0F0C] font-bloop pb-20">
      {/* Sticky Lab Controls Bar */}
      <header className="sticky top-0 z-50 bg-[#F4F6F1]/90 backdrop-blur-xl border-b border-[#0B0F0C]/[0.07]">
        <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 py-3.5 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <KasiLogo variant="full" size={28} />
            <span className="px-2.5 py-0.5 rounded-full bg-[#DBF361] text-[#0B0F0C] font-mono-labels text-[10px] font-semibold uppercase tracking-wider">
              /mascot-lab · noindex
            </span>
          </div>

          {/* Interactive State + Reduced Motion + Shape Controls */}
          <div className="flex flex-wrap items-center gap-2.5">
            {/* State Switcher */}
            <div
              role="group"
              aria-label="Mascot state"
              className="inline-flex items-center gap-1 p-1 rounded-full bg-[#E6EAE1]"
            >
              {(["default", "working", "sleeping"] as BotAvatarState[]).map((st) => (
                <button
                  key={st}
                  type="button"
                  onClick={() => setLabState(st)}
                  data-testid={`state-${st}`}
                  className={`px-3.5 py-1.5 rounded-full font-mono-labels text-xs uppercase transition-all cursor-pointer ${
                    labState === st
                      ? "bg-[#0B0F0C] text-white shadow-xs"
                      : "text-[#4E5851] hover:text-[#0B0F0C]"
                  }`}
                >
                  {st}
                </button>
              ))}
            </div>

            {/* Shape Switcher for Version B */}
            <div
              role="group"
              aria-label="Library avatar shape"
              className="inline-flex items-center gap-1 p-1 rounded-full bg-[#E6EAE1]"
            >
              {SHAPE_OPTIONS.map((sh) => (
                <button
                  key={sh.id}
                  type="button"
                  onClick={() => setSelectedShape(sh.id)}
                  data-testid={`shape-${sh.id}`}
                  className={`px-3 py-1.5 rounded-full font-mono-labels text-[11px] transition-all cursor-pointer ${
                    selectedShape === sh.id
                      ? "bg-white text-[#0B0F0C] font-semibold shadow-xs"
                      : "text-[#4E5851] hover:text-[#0B0F0C]"
                  }`}
                >
                  {sh.id}
                </button>
              ))}
            </div>

            {/* Fur Colour Swatches */}
            <div className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-full bg-[#E6EAE1]">
              {SAMPLED_SWATCHES.map((sw) => (
                <button
                  key={sw.hex}
                  type="button"
                  title={sw.label}
                  aria-label={sw.label}
                  onClick={() => setSampledColor(sw.hex)}
                  className={`w-5 h-5 rounded-full border transition-transform cursor-pointer ${
                    sampledColor === sw.hex
                      ? "scale-115 border-[#0B0F0C] ring-2 ring-[#DBF361]"
                      : "border-black/15 opacity-80 hover:opacity-100"
                  }`}
                  style={{ backgroundColor: sw.hex }}
                />
              ))}
            </div>

            {/* Reduced Motion Toggle */}
            <button
              type="button"
              onClick={() => setReducedMotion((v) => !v)}
              data-testid="toggle-reduced-motion"
              aria-pressed={reducedMotion}
              className={`px-3.5 py-1.5 rounded-full font-mono-labels text-xs transition-all cursor-pointer border ${
                reducedMotion
                  ? "bg-[#DBF361] text-[#0B0F0C] border-[#0B0F0C]/20 font-semibold"
                  : "bg-white text-[#4E5851] border-[#0B0F0C]/10 hover:text-[#0B0F0C]"
              }`}
            >
              Reduced Motion: {reducedMotion ? "ON" : "OFF"}
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 pt-10 space-y-12">
        {/* Intro Header */}
        <div className="max-w-3xl">
          <h1 className="font-display font-normal text-3xl sm:text-4xl tracking-[-0.03em] text-[#0B0F0C]">
            Kasi Mascot Motion Lab — A vs B vs C
          </h1>
          <p className="mt-2 text-[15px] text-[#4E5851] leading-relaxed">
            Move your cursor around, click each mascot to test its hop, toggle{" "}
            <code className="font-mono-labels text-xs bg-white px-1.5 py-0.5 rounded">
              default / working / sleeping
            </code>
            , and compare on both the warm Kasi hero surface and the dark rounded footer surface.
          </p>
        </div>

        {/* SURFACE 1: KASI HERO BACKGROUND (#F4F6F1 + Pastel Radial Glow) */}
        <section
          data-testid="surface-hero"
          className="rounded-[40px] bg-[#F4F6F1] border border-[#0B0F0C]/[0.07] shadow-[0_18px_50px_-20px_rgba(11,15,12,0.08)] p-6 sm:p-10"
        >
          <div className="flex flex-wrap items-center justify-between gap-2 mb-8">
            <div>
              <span className="font-mono-labels text-[11px] uppercase tracking-wider text-[#1A7A4A]">
                Surface 01 · Light Hero Background (#F4F6F1)
              </span>
              <h2 className="font-display text-2xl text-[#0B0F0C] mt-0.5">
                Hero Stage Side-by-Side
              </h2>
            </div>
            <span className="font-mono-labels text-xs text-[#4E5851]">
              Active state: <strong>{labState}</strong> · Motion:{" "}
              <strong>{reducedMotion ? "static" : "live"}</strong>
            </span>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* COLUMN A: Recraft Mascot PNG + Hand-Built Motion */}
            <div className="rounded-[32px] bg-white/80 p-6 flex flex-col justify-between min-h-[430px] relative overflow-hidden ring-1 ring-[#0B0F0C]/[0.05]">
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="px-3 py-1 rounded-full bg-[#E6F89C] text-[#0B0F0C] font-mono-labels text-[11px] font-semibold">
                    VERSION A · RECRAFT + RIG
                  </span>
                  <span className="font-mono-labels text-[11px] text-[#4E5851]">Hero Winner</span>
                </div>
                <p className="mt-2.5 text-xs text-[#4E5851] leading-relaxed">
                  3D Kasi fur render with rosy cheeks, lime smile, arms &amp; feet + clipped 3D eye
                  gaze, 4s squash/stretch breath, fur-edge sway, spin-hop &amp; sleep lids.
                </p>
              </div>

              <div className="relative my-4 flex items-center justify-center min-h-[250px]">
                <div
                  aria-hidden="true"
                  className="absolute w-[230px] h-[230px] rounded-full pointer-events-none"
                  style={{
                    background:
                      "radial-gradient(circle, rgba(219,243,97,0.48) 0%, rgba(188,242,226,0.52) 48%, rgba(244,246,241,0) 75%)",
                    filter: "blur(20px)",
                  }}
                />
                <Mascot
                  pose="idle"
                  state={labState}
                  forceReducedMotion={reducedMotion}
                  enableAutoSleep={false}
                  size={230}
                  alt="Version A Recraft Kasi Mascot"
                />
              </div>

              <div className="font-mono-labels text-[11px] text-[#4E5851] pt-3 border-t border-[#0B0F0C]/[0.06] flex items-center justify-between">
                <span>Brand fidelity: 100%</span>
                <span>Click to hop + chip</span>
              </div>
            </div>

            {/* COLUMN B: bot-avatars Procedural Canvas */}
            <div className="rounded-[32px] bg-white/80 p-6 flex flex-col justify-between min-h-[430px] relative overflow-hidden ring-1 ring-[#0B0F0C]/[0.05]">
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="px-3 py-1 rounded-full bg-[#ECEFE8] text-[#0B0F0C] font-mono-labels text-[11px] font-semibold">
                    VERSION B · BOT-AVATARS
                  </span>
                  <span className="font-mono-labels text-[11px] text-[#4E5851]">
                    shape: {activeShapeObj.id}
                  </span>
                </div>
                <p className="mt-2.5 text-xs text-[#4E5851] leading-relaxed">
                  2D canvas plush (`shading=&quot;fabric&quot;`, `face=&quot;mouth&quot;`, furLength
                  1.1, furDensity 1.6, furFuzz 0.9, furClumps 0.5, furCurl 0.7). No arms/feet, dark
                  mouth ink instead of lime smile.
                </p>
              </div>

              <div className="relative my-4 flex flex-col items-center justify-center min-h-[250px]">
                <div
                  aria-hidden="true"
                  className="absolute w-[220px] h-[220px] rounded-full pointer-events-none"
                  style={{
                    background:
                      "radial-gradient(circle, rgba(219,243,97,0.42) 0%, rgba(188,242,226,0.46) 48%, rgba(244,246,241,0) 75%)",
                    filter: "blur(20px)",
                  }}
                />
                <BotAvatar {...sharedBotProps} theme="light" size={220} />
              </div>

              {/* Mini Strip Comparing All 4 Shapes (tufted, pebble, blob, pill) */}
              <div className="pt-3 border-t border-[#0B0F0C]/[0.06] flex items-center justify-between gap-2">
                {SHAPE_OPTIONS.map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setSelectedShape(opt.id)}
                    className={`flex flex-col items-center gap-0.5 px-2 py-1 rounded-2xl transition-colors cursor-pointer ${
                      selectedShape === opt.id ? "bg-[#F4F6F1] ring-1 ring-[#1A7A4A]/40" : "hover:bg-[#F4F6F1]/60"
                    }`}
                  >
                    <BotAvatar
                      type={opt.type}
                      path={opt.useCustomPath ? KASI_TUFTED_PATH : undefined}
                      shading="fabric"
                      face="mouth"
                      color={sampledColor}
                      furLength={1.1}
                      furDensity={1.6}
                      furFuzz={0.9}
                      furClumps={0.5}
                      furCurl={0.7}
                      roundness={1}
                      depth={0.8}
                      theme="light"
                      state={labState}
                      paused={reducedMotion}
                      size={40}
                    />
                    <span className="font-mono-labels text-[9.5px] text-[#4E5851]">{opt.id}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* COLUMN C: Hybrid (A in Hero + B-style in Small Spots) */}
            <div className="rounded-[32px] bg-white/80 p-6 flex flex-col justify-between min-h-[430px] relative overflow-hidden ring-2 ring-[#1A7A4A]/35">
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="px-3 py-1 rounded-full bg-[#CCF4E8] text-[#0B0F0C] font-mono-labels text-[11px] font-semibold">
                    VERSION C · HYBRID SYSTEM
                  </span>
                  <span className="font-mono-labels text-[11px] text-[#1A7A4A] font-semibold">
                    Recommended
                  </span>
                </div>
                <p className="mt-2.5 text-xs text-[#4E5851] leading-relaxed">
                  Keeps Kasi&apos;s signature Recraft mascot in the Hero &amp; feature cards, while
                  using tactile 40–52px `bot-avatars` plush companions for the FAQ badge &amp; live
                  specialist roster.
                </p>
              </div>

              <div className="my-4 flex flex-col items-center gap-4">
                {/* Mini Hero Preview with Mascot A */}
                <div className="w-full rounded-[24px] bg-[#F4F6F1] p-3.5 flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <Mascot
                      pose="idle"
                      state={labState}
                      forceReducedMotion={reducedMotion}
                      enableAutoSleep={false}
                      showShadow={false}
                      size={112}
                      alt="Hybrid Hero Mascot A"
                    />
                    <div>
                      <div className="font-mono-labels text-[10px] uppercase text-[#1A7A4A]">
                        Hero Lead · Version A
                      </div>
                      <div className="text-sm font-semibold text-[#0B0F0C]">
                        Kasi Main Mascot
                      </div>
                      <div className="text-xs text-[#4E5851]">
                        Keeps lime smile, arms &amp; ears
                      </div>
                    </div>
                  </div>
                </div>

                {/* Small Spots Roster using Version B */}
                <div className="w-full grid grid-cols-3 gap-2">
                  <div className="rounded-[20px] bg-[#E6F89C]/55 p-2.5 flex flex-col items-center text-center">
                    <BotAvatar
                      type="pebble"
                      path={KASI_TUFTED_PATH}
                      shading="fabric"
                      face="mouth"
                      color="#95BA87"
                      furLength={1.1}
                      furDensity={1.6}
                      furFuzz={0.9}
                      roundness={1}
                      depth={0.8}
                      theme="light"
                      state={labState}
                      paused={reducedMotion}
                      size={46}
                    />
                    <span className="font-mono-labels text-[10px] text-[#0B0F0C] mt-1">
                      FAQ Helper
                    </span>
                  </div>

                  <div className="rounded-[20px] bg-[#CCF4E8]/65 p-2.5 flex flex-col items-center text-center">
                    <BotAvatar
                      type="pill"
                      shading="fabric"
                      face="mouth"
                      color="#5BB98B"
                      furLength={1.05}
                      furDensity={1.6}
                      furFuzz={0.85}
                      roundness={1}
                      depth={0.8}
                      theme="light"
                      state={labState}
                      paused={reducedMotion}
                      size={46}
                    />
                    <span className="font-mono-labels text-[10px] text-[#0B0F0C] mt-1">
                      Dispatch Bot
                    </span>
                  </div>

                  <div className="rounded-[20px] bg-[#FDE1D3]/65 p-2.5 flex flex-col items-center text-center">
                    <BotAvatar
                      type="clover"
                      shading="fabric"
                      face="mouth"
                      color="#C4DF5A"
                      furLength={1.1}
                      furDensity={1.6}
                      furFuzz={0.9}
                      roundness={1}
                      depth={0.8}
                      theme="light"
                      state={labState}
                      paused={reducedMotion}
                      size={46}
                    />
                    <span className="font-mono-labels text-[10px] text-[#0B0F0C] mt-1">
                      CRM Bot
                    </span>
                  </div>
                </div>
              </div>

              <div className="font-mono-labels text-[11px] text-[#1A7A4A] pt-3 border-t border-[#0B0F0C]/[0.06] flex items-center justify-between">
                <span>Hero identity preserved</span>
                <span>&le;3 canvases lazy + paused</span>
              </div>
            </div>
          </div>
        </section>

        {/* SURFACE 2: DARK FOOTER BACKGROUND (#0B0F0C) */}
        <section
          data-testid="surface-footer"
          className="rounded-[40px] bg-[#0B0F0C] text-white p-6 sm:p-10 shadow-[0_24px_64px_-20px_rgba(11,15,12,0.45)]"
        >
          <div className="flex flex-wrap items-center justify-between gap-2 mb-8">
            <div>
              <span className="font-mono-labels text-[11px] uppercase tracking-wider text-[#DBF361]">
                Surface 02 · Dark Rounded Footer (#0B0F0C)
              </span>
              <h2 className="font-display text-2xl text-white mt-0.5">
                Dark Footer &amp; Wordmark Contrast Test
              </h2>
            </div>
            <span className="font-mono-labels text-xs text-white/60">
              Checking rim lighting, fur silhouette &amp; dark contrast
            </span>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Dark A */}
            <div className="rounded-[30px] bg-white/[0.05] p-6 flex flex-col items-center justify-between min-h-[300px] border border-white/[0.08]">
              <div className="w-full flex items-center justify-between">
                <span className="font-mono-labels text-xs text-[#DBF361]">A · Recraft Rig</span>
                <span className="font-mono-labels text-[11px] text-white/50">Wordmark Perch</span>
              </div>
              <div className="my-4 flex flex-col items-center">
                <Mascot
                  pose="wave"
                  state={labState}
                  forceReducedMotion={reducedMotion}
                  enableAutoSleep={false}
                  showShadow={false}
                  size={150}
                  alt="Dark Footer Mascot A"
                />
                <span className="font-display text-5xl tracking-[-0.05em] leading-none bg-gradient-to-r from-[#DBF361] via-[#9EEAA5] to-[#8BE8CB] bg-clip-text text-transparent -mt-3">
                  kasi
                </span>
              </div>
              <p className="text-xs text-white/60 text-center">
                Crisp silhouette &amp; glowing lime smile pop cleanly against #0B0F0C.
              </p>
            </div>

            {/* Dark B */}
            <div className="rounded-[30px] bg-white/[0.05] p-6 flex flex-col items-center justify-between min-h-[300px] border border-white/[0.08]">
              <div className="w-full flex items-center justify-between">
                <span className="font-mono-labels text-xs text-white/85">
                  B · bot-avatars ({activeShapeObj.id})
                </span>
                <span className="font-mono-labels text-[11px] text-white/50">Canvas Plush</span>
              </div>
              <div className="my-4 flex flex-col items-center">
                <BotAvatar {...sharedBotProps} theme="dark" size={146} />
                <span className="font-display text-5xl tracking-[-0.05em] leading-none bg-gradient-to-r from-[#DBF361] via-[#9EEAA5] to-[#8BE8CB] bg-clip-text text-transparent -mt-2">
                  kasi
                </span>
              </div>
              <p className="text-xs text-white/60 text-center">
                3D turn &amp; rim-lit fur look tactile at badge scale, though lacks Kasi&apos;s arms &amp; lime grin.
              </p>
            </div>

            {/* Dark C: Hybrid Footer */}
            <div className="rounded-[30px] bg-white/[0.07] p-6 flex flex-col items-center justify-between min-h-[300px] border border-[#DBF361]/30">
              <div className="w-full flex items-center justify-between">
                <span className="font-mono-labels text-xs text-[#DBF361]">C · Hybrid Footer</span>
                <span className="font-mono-labels text-[11px] text-[#9EEAA5]">Cohesive Pair</span>
              </div>
              <div className="my-4 flex flex-col items-center gap-4 w-full">
                <div className="inline-flex items-center gap-3 px-4 py-2 rounded-full bg-white/[0.08]">
                  <BotAvatar
                    type="pebble"
                    path={KASI_TUFTED_PATH}
                    shading="fabric"
                    face="mouth"
                    color="#95BA87"
                    furLength={1.1}
                    furDensity={1.6}
                    furFuzz={0.9}
                    roundness={1}
                    depth={0.8}
                    theme="dark"
                    state={labState}
                    paused={reducedMotion}
                    size={36}
                  />
                  <span className="text-xs text-white/90">support@usekasi.com · 24/7 live</span>
                </div>

                <div className="flex flex-col items-center">
                  <Mascot
                    pose="wave"
                    state={labState}
                    forceReducedMotion={reducedMotion}
                    enableAutoSleep={false}
                    showShadow={false}
                    size={96}
                    alt="Perched Mascot A on Wordmark"
                  />
                  <span className="font-display text-5xl tracking-[-0.05em] leading-none bg-gradient-to-r from-[#DBF361] via-[#9EEAA5] to-[#8BE8CB] bg-clip-text text-transparent -mt-2">
                    kasi
                  </span>
                </div>
              </div>
              <p className="text-xs text-white/70 text-center">
                Recraft mascot stays perched on the giant wordmark; tiny plush avatar accents status pill.
              </p>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}
