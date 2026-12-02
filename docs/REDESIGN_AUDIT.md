# KASI Website Redesign Audit (Bloop-Style Visual & Motion System)

**Date:** December 2026  
**Branch:** `redesign/bloop-style` → `staging`  
**Target Codebase:** `frontend/` (Vite 7 + React 19 + Tailwind CSS v4 + Framer Motion 14 + React Router v7)  
**Domain:** `https://www.usekasi.com`  

---

## 1. Complete Route & Page Inventory

Every route declared in `frontend/src/App.jsx` and `frontend/src/routes.ts` has been audited and categorized below. Zero routes or features are removed.

### A. Public Marketing, Content & Product Discovery Routes (Full Bloop-Style Redesign)

| Category | Route | Component File | Redesign Action |
|---|---|---|---|
| **Homepage** | `/` | `src/modules/Landing/pages/LandingPage.jsx` | Full Bloop-style visual & motion redesign: floating pill nav, split hero with animated 3D Kasi mascot + floating dark status chips + preserved `ChatStage` (WhatsApp/IG/Telegram), 2-row counter-scrolling official logo marquee, 3 pastel capability cards (`It sells`, `It fulfils`, `It grows`) with peeking mascot poses, 4-node horizontal stepper (`Connect`, `Load your shop`, `Kasi sells`, `You fulfil`), live activity panel + 3 real product stat cards, interactive Live Chats & Fulfilment proof, explainer video (`/video/Kasi Explainer Video.mp4`), merchant story cards, interactive chat-bubble FAQ with mascot avatar, Market strip, and dark rounded footer with giant gradient `"kasi"` wordmark + perched mascot. |
| **How It Works** | `/how-it-works` | `src/modules/HowItWorks/pages/HowItWorksPage.jsx` | Restyled in Bloop design system: airy hero, custom rounded player for `/video/Kasi How it works video.mp4`, horizontal 4-step setup stepper, 6-stage interactive `JourneyScene` (`Inquiry` → `Recommend` → `Agree price` → `Checkout` → `Paid` → `Delivered`), closing pill CTA card. |
| **Features Hub** | `/features` | `src/modules/Features/pages/FeaturesHub.jsx` | Restyled with pastel/white 36px rounded bento cards, real dashboard overview (`/images/dashboard.png` without fake browser URL bars), mascot accents, and links to all 8 module pages. |
| **Feature — Sales Engine** | `/features/sales-engine` | `src/modules/Features/pages/FeatureSalesEngine.jsx` | Restyled via updated `FeaturePageTemplate.jsx` (`/images/products & store.png`). |
| **Feature — Fulfilment** | `/features/fulfilment` | `src/modules/Features/pages/FeatureFulfilment.jsx` | Restyled via updated `FeaturePageTemplate.jsx` (`/images/fulfilment & orders.png`). |
| **Feature — Delivery & Pricing** | `/features/delivery` | `src/modules/Features/pages/FeatureDelivery.jsx` | Restyled via updated `FeaturePageTemplate.jsx` (`/images/dashboard.png`). |
| **Feature — Payments & Checkout** | `/features/payments` | `src/modules/Features/pages/FeaturePayments.jsx` | Restyled via updated `FeaturePageTemplate.jsx` (`/images/sales & finance.png`). |
| **Feature — Chats & Control** | `/features/chats` | `src/modules/Features/pages/FeatureChats.jsx` | Restyled via updated `FeaturePageTemplate.jsx` (`/images/chats.png`). |
| **Feature — Customers & CRM** | `/features/customers` | `src/modules/Features/pages/FeatureCustomers.jsx` | Restyled via updated `FeaturePageTemplate.jsx` (`/images/customer database.png`). |
| **Feature — Analytics & Bookings** | `/features/analytics` | `src/modules/Features/pages/FeatureAnalytics.jsx` | Restyled via updated `FeaturePageTemplate.jsx` (`/images/analytics.png`). |
| **Platforms & Integrations** | `/platforms` | `src/modules/Features/pages/FeaturePlatforms.jsx` | Restyled via updated `FeaturePageTemplate.jsx` (`/images/platforms.png` + 2-row official logo marquee). |
| **Try It / Live Demo** | `/try` | `src/modules/Try/pages/TryPage.jsx` (upgraded from `PageStub`) | Upgraded from Wave 2 stub into a full Bloop-styled interactive demo page preserving exact `ROUTES.TRY` copy, live WhatsApp demo link, interactive `ChatStage`, and `#book` walkthrough anchor (linked from `HOME_COPY["2.9"]`). |
| **Market (Shop)** | `/market` | `src/modules/Marketplace/pages/Marketplace.jsx` | Restyled header, pill search/category filters, 32px rounded product cards, unified `GlobalFooter`, and preserved live `/api/products/public` API & WhatsApp checkout links. Removed legacy Unsplash `onError` fallback URLs. |
| **Market — Product Detail** | `/market/product/:id` | `src/modules/Marketplace/pages/ProductDetail.jsx` | Restyled in `#F4F6F1` light pill/card design system with unified nav/footer; preserved `/api/products/public/:id` & comparison logic. |
| **Market — Vendor Profile** | `/market/vendor/:vendorId` | `src/modules/Marketplace/pages/VendorProfile.jsx` | Restyled in `#F4F6F1` light pill/card design system with unified nav/footer; preserved `/api/products/public/vendor/:vendorId`. |
| **Pricing** | `/pricing` | `src/modules/Pricing/pages/PricingPage.jsx` | Restyled with pill segmented switcher (`Product Vendors` / `Service Vendors`), pastel + dark 36px rounded tier cards (₦18k/₦29k/₦40k & ₦15k/₦24k/₦32k), Paystack settlement card, and interactive chat-bubble FAQ. |
| **Company / About** | `/about` | `src/modules/About/pages/AboutPage.jsx` | Restyled in Bloop editorial card rhythm: Endogenous Technologies Limited thesis, 3 pastel/clean narrative blocks, founder cards (`Temidayo Aderibigbe`, `Omobolaji Durojaiye`) with local portraits, RC 9599224 registry pill strip. |
| **Contact** | `/contact` | `src/modules/Contact/pages/ContactPage.jsx` | Restyled in Bloop card/pill aesthetic with animated Kasi mascot flanking/greeting, preserved `/api/public/contact` POST submission, country-code selector, and all 5 official social/email channels. |
| **Get Started Alias** | `/get-started` | `src/modules/Auth/pages/Signup.jsx` | Direct route to `<Signup />`, restyled cleanly. |
| **Blog (External)** | `https://blog.usekasi.com` | External link in Nav & Footer | Preserved verbatim (`target="_blank" rel="noopener noreferrer"`). |

### B. Legal Pages (Preserved Verbatim Legal Text + Bloop Layout Chrome)

| Category | Route | Component File | Redesign Action |
|---|---|---|---|
| **Legal Layout** | Shared wrapper | `src/modules/Legal/pages/LegalLayout.jsx` | Restyled with floating pill `NewNav`, `#F4F6F1` warm background, 36px rounded white legal sheet, and `GlobalFooter`. |
| **Privacy Policy** | `/privacy` | `src/modules/Legal/pages/PrivacyPolicy.jsx` | 100% legal copy preserved; styled cleanly in light mode. |
| **Terms of Service** | `/terms` | `src/modules/Legal/pages/TermsOfService.jsx` | 100% legal copy preserved; styled cleanly in light mode. |
| **Data Deletion** | `/data-deletion` | `src/modules/Legal/pages/DataDeletion.jsx` | 100% Meta/GDPR deletion instructions preserved; styled cleanly in light mode. |

### C. Auth, Onboarding & Callback Routes (Preserved Logic + Harmonized Brand/UI)

| Category | Route | Component File | Redesign Action |
|---|---|---|---|
| **Sign In** | `/login` | `src/modules/Auth/pages/Login.jsx` | Preserved Google Identity SDK One-Tap, 2FA OTP, unverified email redirect; harmonized brand panel & pill buttons with Bloop design tokens and mascot accent. |
| **Sign Up** | `/signup` | `src/modules/Auth/pages/Signup.jsx` | Preserved 2-step Product/Service vendor signup, Google signup, password strength, Terms/Consent checks; harmonized brand panel & pill buttons. |
| **Forgot Password** | `/forgot-password` | `src/modules/Auth/pages/ForgotPassword.jsx` | Preserved password reset flow; harmonized card & pill inputs. |
| **Verify Email** | `/verify-email` | `src/modules/Auth/pages/VerifyEmail.jsx` | Preserved OTP verification flow; harmonized card & pill buttons. |
| **Onboarding** | `/onboarding` | `src/modules/Onboarding/OnboardingWizard.jsx` | Preserved 100% (including Official Meta Cloud Embedded Signup). |
| **Payment Success** | `/payment/success` | `src/modules/Payments/pages/PaymentSuccess.jsx` | Preserved 100%. |
| **404 Not Found** | `*` | `src/components/layout/NotFound.jsx` | Restyled with floating pill `NewNav`, peeking/thinking Kasi Mascot, pill navigation cards, and `GlobalFooter`. |

### D. Authenticated Merchant App, Admin & Dev Routes (Preserved 100% Untouched)

- **Merchant Workspace (`MainLayout.jsx`)**: `/dashboard`, `/chats`, `/logistics`, `/fulfilment`, `/customers`, `/clients`, `/sales`, `/invoices`, `/payments`, `/billing`, `/payment/callback`, `/billing/callback`, `/products`, `/services`, `/bookings`, `/analytics`, `/settings`, `/help`.
- **Admin Routes**: `/kasisalienceadministration` and sub-routes (`/users`, `/invoices`, `/transactions`, `/waitlist`, `/audit-logs`, `/broadcasts`, `/blog`, `/staff`).
- **Dev Routes**: `/dev/logos` (`DevLogos.jsx`), `/dev/type` (`DevType.jsx`).

---

## 2. Shared Layouts, Nav, Footer & Components Inventory

- **Shared Public Navigation:** `src/modules/Landing/components/home/NewNav.jsx` — Restyled into sticky floating pill navigation bar (`kasi.png` left, centered soft pill with `How it works`, `Features` dropdown, `Market`, `Pricing`, `Company` dropdown, right `Sign in` + dark `Start free` pill, and clean mobile slide-down pill menu).
- **Shared Public Footer:** `src/components/common/GlobalFooter.jsx` — Restyled into Bloop's rounded `#0B0F0C` dark container with `KasiLogo`, tagline, `support@usekasi.com` pill + one-click `Copy` button, 3 link columns (`Product`, `Talk`, `Legal`), official social icons, required Endogenous Technologies sign-off, and giant gradient `"kasi"` wordmark with perched animated Mascot.
- **Brand Logo Component:** `src/components/common/KasiLogo.jsx` — Uses authentic `/kasi.png` exclusively.
- **Mascot System:** `src/components/Mascot.tsx` (new) — Supports `idle`, `wave`, `happy`, `thinking`, `pointing`, `headset`, `holding-card`, `holding-box` poses, cursor & scroll eye-tracking, hover micro-shiver, periodic blink, click hop + status chip pop, ground shadow scaling, and `prefers-reduced-motion` static fallback.
- **Preserved Hero Chat Demo:** `src/modules/Landing/components/home/ChatStage.jsx` + `chat-scripts.js` + `channel-themes.js` + `RotatingChannelHeadline.jsx` — Preserved intact (Amaka Ankara two-piece size 14 → Kasi replies in 3s → Lekki delivery negotiation → `ORD-8291` `PAID`, plus Instagram & Telegram scripts and channel tabs), restyled into a crisp Bloop-style rounded white card overlapping the hero mascot's bottom-right.

---

## 3. Preserved Assets, Videos, Links, SEO & Configuration

1. **Brand Mark & Favicons:** `public/kasi.png` (primary green `#1A7A4A`, sampled smile lime `#DBF361`), `public/kasi-32.png`, `public/kasi-180.png`, `public/kasi-192.png`, `public/kasi-512.png`, `public/manifest.json`.
2. **Mascot Asset:** `public/images/mascot.png` (1024×1024 3D character) + optimized `public/mascot/` WebP/PNG drop-in convention documented in `MASCOT_ASSETS.md`.
3. **Official Partner SVGs (`public/logos/`):** `whatsapp.svg`, `instagram.svg`, `messenger.svg`, `telegram.svg`, `paystack.svg`, `meta.svg`, `openai.svg`.
4. **Local Product Screenshots (`public/images/`):** `dashboard.png`, `chats.png`, `fulfilment & orders.png`, `products & store.png`, `sales & finance.png`, `customer database.png`, `analytics.png`, `platforms.png` — displayed cleanly without fake browser frames or fake URL bars.
5. **Local Merchant & Founder Photography (`public/images/`):**
   - Testimonials: `testimonials/folake.jpg`, `testimonials/emeka.jpg`, `testimonials/arike.jpg`
   - Founders: `founders/temidayo.jpeg`, `founders/bolaji.jpg`
   - Categories: `categories/food-kitchens.jpg`, `categories/fashion-thrift.jpg`, `categories/gadgets-accessories.jpg`, `categories/jewelry.jpg`, `categories/skincare-beauty.jpg`
   - Shop vignettes: `One assistant. The whole shop/fashion vendor.jpeg`, `retail vendor handing off.jpeg`, `store owner analytics.jpeg`
6. **Videos (`public/video/`):**
   - Homepage Explainer: `/video/Kasi Explainer Video.mp4` (`#demo-video`)
   - How It Works Walkthrough: `/video/Kasi How it works video.mp4`
7. **Official Emails & Social Links:**
   - Support Email: `support@usekasi.com`
   - Instagram: `https://www.instagram.com/kasi.sales.os/` (`@kasi.sales.os`)
   - TikTok: `https://www.tiktok.com/@usekasi.com` (`@usekasi.com`)
   - X / Twitter: `https://x.com/hq_kasi` (`@hq_kasi`)
   - LinkedIn: `https://www.linkedin.com/company/122863967/`
   - Blog: `https://blog.usekasi.com`
8. **Environment Variables:** `VITE_DEMO_WHATSAPP`, `VITE_SUPPORT_WHATSAPP`, `VITE_API_URL`, `VITE_APP_SIGNIN_URL`, `VITE_PRELAUNCH_WAITLIST_MODE`.
9. **SEO & Schema (`index.html`, `public/sitemap.xml`, `public/robots.txt`):**
   - Canonical URL (`https://www.usekasi.com/`), OpenGraph, Twitter Card tags.
   - JSON-LD `SoftwareApplication`, `Organization` (with all three founders: **Temidayo Aderibigbe**, **Omobolaji Durojaiye**, **Euodia Peleg**), and `FAQPage`.

---

## 4. Dead Links, Remote Asset Leaks & Missing Content Found During Audit

1. **Dead Anchor Links in `MarketplaceFooter` (`src/modules/Marketplace/pages/ProductDetail.jsx`):**
   - Found broken links `#dms`, `#invoices`, `#negotiation`, and `#` (for WhatsApp API, Instagram DMs, Paystack) on `/market`, `/market/product/:id`, and `/market/vendor/:vendorId`.
   - **Resolution:** Replaced `MarketplaceFooter` with the unified `GlobalFooter` so every link resolves to a real working route (`/features/chats`, `/features/payments`, `/features/sales-engine`, `/platforms`, etc.).
2. **Remote Unsplash Fallbacks Found & Removed:**
   - `src/modules/Marketplace/pages/Marketplace.jsx`, `ProductDetail.jsx`, and `src/data/testimonials.ts` contained legacy `images.unsplash.com` URLs in `onError` handlers / unused data arrays.
   - **Resolution:** Replaced all Unsplash fallback URLs with local brand/placeholder fallbacks (`/kasi.png` / local testimonial portraits).
3. **`/try` Stub & `/try#book` Hash Link:**
   - `HOME_COPY["2.9"].hrefSecondary` linked to `/try#book`, while `/try` previously rendered a generic Wave 2 `<PageStub />` without `#book`.
   - **Resolution:** Built `src/modules/Try/pages/TryPage.jsx` with the interactive live WhatsApp demo launcher, interactive `ChatStage`, and a dedicated `#book` walkthrough booking section linking to WhatsApp & `/contact`.
4. **Careers Link Note:**
   - `GlobalFooter.jsx` previously linked `Careers` to `/about` (no standalone `/careers` page or open roles data exists in the repository). Preserved routing to `/about` and flagged for future open-roles content if desired.
5. **Founder Portrait Note (`AboutPage.jsx`):**
   - JSON-LD in `index.html` lists all 3 co-founders (Temidayo Aderibigbe, Omobolaji Durojaiye, Euodia Peleg — preserved 100%), while `src/content/about.ts` and `public/images/founders/` contain bios/photos for Temidayo and Bolaji (`temidayo.jpeg`, `bolaji.jpg`). Kept `about.ts` and `index.html` JSON-LD intact without inventing bio/photo content.
