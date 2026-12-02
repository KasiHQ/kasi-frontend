# Kasi 3D Mascot Asset Guide (`MASCOT_ASSETS.md`)

The `<Mascot />` component (`frontend/src/components/Mascot.tsx`) is already live across the redesigned site using your master character (`frontend/public/images/mascot.png`), complete with:
- **Optimized WebP Rig Base** (`frontend/public/mascot/mascot-rig-base.webp`, ~71 KB vs 909 KB PNG)
- **Live Interactive 3D Eye Gaze** (pupils & glossy catchlights follow both desktop cursor movement and vertical scroll inside the character's eye sockets)
- **Hover Micro-Shiver** (playful grounded fluffy shiver when hovered — the mascot moves itself rather than sliding the image)
- **Periodic Blink** (every 3.2–6.0s), **Click/Tap Status Chip Pop**, **Card Peek Hop**, **Footer Wordmark Perch**, and **`prefers-reduced-motion` Static Mode**
- **Neutral Kasi-Green Capsule Fallback** if an asset path is ever missing.

---

## Files Currently Present in `frontend/public/mascot/`

| File | Size | Purpose |
|---|---|---|
| `mascot-rig-base.webp` | ~71 KB | Eye-socket-cleaned 768×768 transparent WebP derived from `public/images/mascot.png` for live cursor/scroll pupil tracking |
| `mascot-full.webp` | ~71 KB | Full 768×768 transparent WebP copy of `public/images/mascot.png` |
| `avatar.webp` | ~7 KB | Tightly cropped 160×160 circular avatar used in the FAQ chat header and compact badges |

---

## Optional Recraft Pose Files You Can Drop In Later

Whenever you generate dedicated 3D poses in Recraft, export them as **transparent PNG or WebP** (`768×768` or `1024×1024`, keeping ~8–10% padding around fur edges and consistent lighting/fur shade) into `frontend/public/mascot/`:

| Pose Prop | Target Filename in `frontend/public/mascot/` | Where It Appears on Kasi |
|---|---|---|
| `pose="idle"` | `public/mascot/idle.webp` (or `idle.png`) | Hero main state, Activity/Live Operations panel, Contact page |
| `pose="wave"` | `public/mascot/wave.webp` (or `wave.png`) | Hero intro wave on page load, Footer wordmark perch |
| `pose="happy"` | `public/mascot/happy.webp` (or `happy.png`) | How It Works completed step, Pricing & Try Demo highlights |
| `pose="thinking"` | `public/mascot/thinking.webp` (or `thinking.png`) | How It Works active rule/setup steps, 404 Not Found page |
| `pose="pointing"` | `public/mascot/pointing.webp` (or `pointing.png`) | Closing CTA bands and interactive walkthrough prompts |
| `pose="headset"` | `public/mascot/headset.webp` (or `headset.png`) | Homepage Pastel Card 1 (`It sells` — Sales Engine) |
| `pose="holding-box"` | `public/mascot/holding-box.webp` (or `holding-box.png`) | Homepage Pastel Card 2 (`It fulfils` — Fulfilment Center) |
| `pose="holding-card"` | `public/mascot/holding-card.webp` (or `holding-card.png`) | Homepage Pastel Card 3 (`It grows` — Customers & Analytics) |

### Optional Advanced Motion Assets (Supported Convention)
- `public/mascot/idle.webm` — Transparent VP9/WebM alpha loop if you export a pre-rendered turntable/fur loop.
- `public/mascot/body.png`, `eyes.png`, `arm.png`, `accessory.png` — Layered rig parts if separating limbs in the future.
- `public/mascot/mascot.riv` or `public/mascot/mascot.json` — Rive or Lottie state machine file.

---

## How to Swap In Any New Pose (1-Line Change)

Open `frontend/src/components/Mascot.tsx` and update the single matching line in `MASCOT_POSE_ASSETS` (lines 27–37):

```ts
export const MASCOT_POSE_ASSETS: Record<MascotPose, string> = {
  idle: "/mascot/idle.webp",
  wave: "/mascot/wave.webp",
  happy: "/mascot/happy.webp",
  thinking: "/mascot/thinking.webp",
  pointing: "/mascot/pointing.webp",
  headset: "/mascot/headset.webp",
  "holding-card": "/mascot/holding-card.webp",
  "holding-box": "/mascot/holding-box.webp",
  avatar: "/mascot/avatar.webp",
};
```

> **Note:** As soon as any pose points to its own custom file instead of `DEFAULT_RIG_BASE`, `<Mascot />` automatically hides its temporary SVG accessory overlay (headset, parcel card, ledger card, thought bubble) and renders your custom 3D Recraft render directly while preserving hover shiver, bobbing, ground shadow, and click status chips!
