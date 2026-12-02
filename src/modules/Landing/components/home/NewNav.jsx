import React, { useState, useEffect, useRef } from "react";
import { Link, useLocation } from "react-router-dom";
import { motion, AnimatePresence, useReducedMotion } from "framer-motion";
import { CaretDown, List, X, ArrowUpRight } from "@phosphor-icons/react";
import KasiLogo from "../../../../components/common/KasiLogo";
import { prefetchLazyRoute } from "../../../../utils/prefetchRoutes";

const FEATURE_LINKS = [
  { title: "All Features", desc: "Complete Kasi overview", href: "/features" },
  { title: "Sales Engine", desc: "Negotiate & close inside DMs", href: "/features/sales-engine" },
  { title: "Fulfilment Center", desc: "Paid orders queued for packing", href: "/features/fulfilment" },
  { title: "Delivery & Pricing", desc: "Road distance fee before checkout", href: "/features/delivery" },
  { title: "Payments & Checkout", desc: "Instant Paystack verification", href: "/features/payments" },
  { title: "Chats & Control", desc: "Live inbox & one-line instructions", href: "/features/chats" },
  { title: "Customers & CRM", desc: "Automatic buyer directory", href: "/features/customers" },
  { title: "Analytics & Bookings", desc: "Takings & deposit schedules", href: "/features/analytics" },
  { title: "Platforms", desc: "WhatsApp, Instagram, Telegram", href: "/platforms" },
];

const COMPANY_LINKS = [
  { title: "About Endogenous", desc: "Our thesis & founders", href: "/about" },
  { title: "Try Live Demo", desc: "Test Kasi as a buyer", href: "/try" },
  { title: "Blog", desc: "Playbooks & seller stories", href: "https://blog.usekasi.com" },
  { title: "Contact", desc: "Talk directly with our team", href: "/contact" },
];

export function NewNav() {
  const [scrolled, setScrolled] = useState(false);
  const [mobileMenuState, setMobileMenuState] = useState({ open: false, path: "" });
  const [openDropdown, setOpenDropdown] = useState(null);
  const [mobileFeaturesExpanded, setMobileFeaturesExpanded] = useState(false);
  const shouldReduceMotion = useReducedMotion();
  const location = useLocation();
  const navContainerRef = useRef(null);
  const hoverOpenedAtRef = useRef({ features: 0, company: 0 });

  const featuresOpen = openDropdown?.key === "features" && openDropdown?.path === location.pathname;
  const companyOpen = openDropdown?.key === "company" && openDropdown?.path === location.pathname;
  const mobileMenuOpen = mobileMenuState.open && mobileMenuState.path === location.pathname;

  const setFeaturesOpen = (val) => {
    setOpenDropdown((prev) => {
      const wasOpen = prev?.key === "features" && prev?.path === location.pathname;
      const next = typeof val === "function" ? val(wasOpen) : val;
      return next ? { key: "features", path: location.pathname } : (wasOpen ? null : prev);
    });
  };

  const setCompanyOpen = (val) => {
    setOpenDropdown((prev) => {
      const wasOpen = prev?.key === "company" && prev?.path === location.pathname;
      const next = typeof val === "function" ? val(wasOpen) : val;
      return next ? { key: "company", path: location.pathname } : (wasOpen ? null : prev);
    });
  };

  const setMobileMenuOpen = (val) => {
    setMobileMenuState((prev) => {
      const wasOpen = prev.open && prev.path === location.pathname;
      const next = typeof val === "function" ? val(wasOpen) : val;
      return { open: next, path: location.pathname };
    });
  };

  useEffect(() => {
    const handlePointerDown = (e) => {
      if (navContainerRef.current && !navContainerRef.current.contains(e.target)) {
        setOpenDropdown(null);
      }
    };
    document.addEventListener("pointerdown", handlePointerDown);
    return () => document.removeEventListener("pointerdown", handlePointerDown);
  }, []);

  const handleDropdownMouseEnter = (key) => {
    hoverOpenedAtRef.current[key] = Date.now();
    setOpenDropdown({ key, path: location.pathname });
  };

  const handleDropdownMouseLeave = (key) => {
    hoverOpenedAtRef.current[key] = 0;
    setOpenDropdown((prev) => (prev?.key === key ? null : prev));
  };

  const handleDropdownClick = (key) => {
    const isOpen = openDropdown?.key === key && openDropdown?.path === location.pathname;
    // Ignore toggle-close when the user just hovered onto the button to click it
    if (isOpen && Date.now() - hoverOpenedAtRef.current[key] < 500) {
      return;
    }
    hoverOpenedAtRef.current[key] = 0;
    setOpenDropdown(isOpen ? null : { key, path: location.pathname });
  };

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 18);
    };
    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === "Escape") {
        setMobileMenuState({ open: false, path: location.pathname });
        setOpenDropdown(null);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [location.pathname]);

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        scrolled
          ? "py-2.5 sm:py-3 bg-[#F4F6F1]/82 backdrop-blur-xl"
          : "py-4 sm:py-5 bg-transparent"
      }`}
    >
      <div ref={navContainerRef} className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between gap-4">
          {/* Left: Official Kasi Logo */}
          <Link
            to="/"
            className="inline-flex items-center rounded-full py-1 px-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1A7A4A]"
          >
            <KasiLogo variant="full" size={32} />
          </Link>

          {/* Center: Floating Soft Pill Nav (Bloop Signature) */}
          <nav
            aria-label="Primary navigation"
            className="hidden lg:flex items-center gap-1 bg-[#ECEFE8]/92 backdrop-blur-md px-2.5 py-1.5 rounded-full shadow-[0_2px_14px_rgba(11,15,12,0.04)]"
          >
            {/* Features / Agents Dropdown */}
            <div
              className="relative"
              onMouseEnter={() => handleDropdownMouseEnter("features")}
              onMouseLeave={() => handleDropdownMouseLeave("features")}
            >
              <button
                type="button"
                onClick={() => handleDropdownClick("features")}
                aria-expanded={featuresOpen}
                className="flex items-center gap-1.5 px-4 py-2 rounded-full text-[14px] font-medium text-[#0B0F0C]/80 hover:text-[#0B0F0C] hover:bg-white/75 transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1A7A4A]"
              >
                <span>Features</span>
                <CaretDown
                  size={13}
                  weight="bold"
                  className={`transition-transform duration-200 ${
                    featuresOpen ? "rotate-180" : ""
                  }`}
                />
              </button>

              <AnimatePresence>
                {featuresOpen && (
                  <motion.div
                    initial={shouldReduceMotion ? false : { opacity: 0, y: 8, scale: 0.98 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={shouldReduceMotion ? undefined : { opacity: 0, y: 6, scale: 0.98 }}
                    transition={{ duration: 0.16 }}
                    className="absolute top-full left-0 pt-3 w-[480px]"
                  >
                    <div className="bg-white rounded-[28px] shadow-[0_24px_60px_-12px_rgba(11,15,12,0.14)] p-3.5 grid grid-cols-2 gap-1">
                      {FEATURE_LINKS.map((item) => (
                        <Link
                          key={item.href}
                          to={item.href}
                          onClick={() => setFeaturesOpen(false)}
                          className={`p-3 rounded-[18px] hover:bg-[#F4F6F1] transition-colors block group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1A7A4A] ${
                            item.href === "/features" ? "col-span-2 bg-[#F4F6F1]/70" : ""
                          }`}
                        >
                          <div className="text-[13px] font-semibold text-[#0B0F0C] group-hover:text-[#1A7A4A] transition-colors flex items-center justify-between">
                            <span>{item.title}</span>
                            {item.href === "/features" && (
                              <span className="font-mono-labels text-[10px] uppercase tracking-wider px-2 py-0.5 rounded-full bg-[#DBF361] text-[#0B0F0C]">
                                Overview
                              </span>
                            )}
                          </div>
                          <div className="text-[11.5px] text-[#4E5851] line-clamp-1 mt-0.5">
                            {item.desc}
                          </div>
                        </Link>
                      ))}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            <Link
              to="/how-it-works"
              className={`px-4 py-2 rounded-full text-[14px] font-medium transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1A7A4A] ${
                location.pathname === "/how-it-works"
                  ? "bg-white text-[#0B0F0C] shadow-2xs"
                  : "text-[#0B0F0C]/80 hover:text-[#0B0F0C] hover:bg-white/75"
              }`}
            >
              How it works
            </Link>

            <Link
              to="/market"
              onMouseEnter={() => prefetchLazyRoute("/market")}
              onFocus={() => prefetchLazyRoute("/market")}
              className={`px-4 py-2 rounded-full text-[14px] font-medium transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1A7A4A] ${
                location.pathname.startsWith("/market")
                  ? "bg-white text-[#0B0F0C] shadow-2xs"
                  : "text-[#0B0F0C]/80 hover:text-[#0B0F0C] hover:bg-white/75"
              }`}
            >
              Market
            </Link>

            <Link
              to="/pricing"
              className={`px-4 py-2 rounded-full text-[14px] font-medium transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1A7A4A] ${
                location.pathname === "/pricing"
                  ? "bg-white text-[#0B0F0C] shadow-2xs"
                  : "text-[#0B0F0C]/80 hover:text-[#0B0F0C] hover:bg-white/75"
              }`}
            >
              Pricing
            </Link>

            {/* Company Dropdown */}
            <div
              className="relative"
              onMouseEnter={() => handleDropdownMouseEnter("company")}
              onMouseLeave={() => handleDropdownMouseLeave("company")}
            >
              <button
                type="button"
                onClick={() => handleDropdownClick("company")}
                aria-expanded={companyOpen}
                className="flex items-center gap-1.5 px-4 py-2 rounded-full text-[14px] font-medium text-[#0B0F0C]/80 hover:text-[#0B0F0C] hover:bg-white/75 transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1A7A4A]"
              >
                <span>About</span>
                <CaretDown
                  size={13}
                  weight="bold"
                  className={`transition-transform duration-200 ${
                    companyOpen ? "rotate-180" : ""
                  }`}
                />
              </button>

              <AnimatePresence>
                {companyOpen && (
                  <motion.div
                    initial={shouldReduceMotion ? false : { opacity: 0, y: 8, scale: 0.98 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={shouldReduceMotion ? undefined : { opacity: 0, y: 6, scale: 0.98 }}
                    transition={{ duration: 0.16 }}
                    className="absolute top-full right-0 pt-3 w-[260px]"
                  >
                    <div className="bg-white rounded-[26px] shadow-[0_24px_60px_-12px_rgba(11,15,12,0.14)] p-2.5 flex flex-col gap-0.5">
                      {COMPANY_LINKS.map((item) =>
                        item.href.startsWith("http") ? (
                          <a
                            key={item.title}
                            href={item.href}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="p-3 rounded-[18px] hover:bg-[#F4F6F1] transition-colors block group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1A7A4A]"
                          >
                            <div className="text-[13px] font-semibold text-[#0B0F0C] group-hover:text-[#1A7A4A] transition-colors flex items-center justify-between">
                              <span>{item.title}</span>
                              <ArrowUpRight size={13} className="text-[#4E5851]" />
                            </div>
                            <div className="text-[11.5px] text-[#4E5851] mt-0.5">
                              {item.desc}
                            </div>
                          </a>
                        ) : (
                          <Link
                            key={item.title}
                            to={item.href}
                            onClick={() => setCompanyOpen(false)}
                            className="p-3 rounded-[18px] hover:bg-[#F4F6F1] transition-colors block group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1A7A4A]"
                          >
                            <div className="text-[13px] font-semibold text-[#0B0F0C] group-hover:text-[#1A7A4A] transition-colors">
                              {item.title}
                            </div>
                            <div className="text-[11.5px] text-[#4E5851] mt-0.5">
                              {item.desc}
                            </div>
                          </Link>
                        )
                      )}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </nav>

          {/* Right: Sign In + Dark Pill CTA */}
          <div className="hidden sm:flex items-center gap-2.5">
            <Link
              to="/login"
              onMouseEnter={() => prefetchLazyRoute("/login")}
              onFocus={() => prefetchLazyRoute("/login")}
              className="px-4 py-2.5 rounded-full text-[14px] font-medium text-[#0B0F0C]/80 hover:text-[#0B0F0C] hover:bg-[#ECEFE8]/80 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1A7A4A]"
            >
              Sign in
            </Link>
            <Link
              to="/signup"
              onMouseEnter={() => prefetchLazyRoute("/signup")}
              onFocus={() => prefetchLazyRoute("/signup")}
              className="pill-btn-dark px-6 py-2.5 text-[14px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1A7A4A] focus-visible:ring-offset-2"
            >
              Start free
            </Link>
          </div>

          {/* Mobile Trigger Pill */}
          <div className="flex sm:hidden items-center gap-2">
            <Link
              to="/signup"
              className="pill-btn-dark px-4 py-2 text-xs"
            >
              Start free
            </Link>
            <button
              type="button"
              onClick={() => setMobileMenuOpen((v) => !v)}
              aria-expanded={mobileMenuOpen}
              aria-label="Toggle navigation menu"
              className="w-10 h-10 rounded-full bg-[#ECEFE8] text-[#0B0F0C] flex items-center justify-center hover:bg-[#E2E6DD] transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1A7A4A]"
            >
              {mobileMenuOpen ? <X size={19} weight="bold" /> : <List size={19} weight="bold" />}
            </button>
          </div>
        </div>

        {/* Clean Slide-Down Pill Menu on Mobile / Tablet */}
        <AnimatePresence>
          {mobileMenuOpen && (
            <motion.div
              initial={shouldReduceMotion ? false : { opacity: 0, y: -12, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={shouldReduceMotion ? undefined : { opacity: 0, y: -10, scale: 0.98 }}
              transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
              className="mt-3 rounded-[32px] bg-white shadow-[0_24px_64px_-12px_rgba(11,15,12,0.18)] p-5 sm:hidden max-h-[82dvh] overflow-y-auto"
            >
              <nav className="flex flex-col gap-1.5" aria-label="Mobile navigation">
                <Link
                  to="/how-it-works"
                  onClick={() => setMobileMenuOpen(false)}
                  className="px-4 py-3 rounded-full text-base font-medium text-[#0B0F0C] hover:bg-[#F4F6F1] transition-colors"
                >
                  How it works
                </Link>

                <div>
                  <button
                    type="button"
                    onClick={() => setMobileFeaturesExpanded((v) => !v)}
                    className="w-full px-4 py-3 rounded-full text-base font-medium text-[#0B0F0C] hover:bg-[#F4F6F1] transition-colors flex items-center justify-between cursor-pointer"
                  >
                    <span>Features</span>
                    <CaretDown
                      size={16}
                      weight="bold"
                      className={`transition-transform ${
                        mobileFeaturesExpanded ? "rotate-180" : ""
                      }`}
                    />
                  </button>
                  <AnimatePresence>
                    {mobileFeaturesExpanded && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: "auto", opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        className="overflow-hidden pl-3 pr-1 py-1 flex flex-col gap-1"
                      >
                        {FEATURE_LINKS.map((f) => (
                          <Link
                            key={f.href}
                            to={f.href}
                            onClick={() => setMobileMenuOpen(false)}
                            className="px-4 py-2 rounded-full text-sm text-[#4E5851] hover:text-[#0B0F0C] hover:bg-[#F4F6F1] transition-colors"
                          >
                            {f.title}
                          </Link>
                        ))}
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>

                <Link
                  to="/market"
                  onClick={() => setMobileMenuOpen(false)}
                  className="px-4 py-3 rounded-full text-base font-medium text-[#0B0F0C] hover:bg-[#F4F6F1] transition-colors"
                >
                  Market
                </Link>

                <Link
                  to="/pricing"
                  onClick={() => setMobileMenuOpen(false)}
                  className="px-4 py-3 rounded-full text-base font-medium text-[#0B0F0C] hover:bg-[#F4F6F1] transition-colors"
                >
                  Pricing
                </Link>

                <Link
                  to="/about"
                  onClick={() => setMobileMenuOpen(false)}
                  className="px-4 py-3 rounded-full text-base font-medium text-[#0B0F0C] hover:bg-[#F4F6F1] transition-colors"
                >
                  About Endogenous
                </Link>

                <Link
                  to="/try"
                  onClick={() => setMobileMenuOpen(false)}
                  className="px-4 py-3 rounded-full text-base font-medium text-[#0B0F0C] hover:bg-[#F4F6F1] transition-colors"
                >
                  Try Live Demo
                </Link>

                <a
                  href="https://blog.usekasi.com"
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => setMobileMenuOpen(false)}
                  className="px-4 py-3 rounded-full text-base font-medium text-[#0B0F0C] hover:bg-[#F4F6F1] transition-colors flex items-center justify-between"
                >
                  <span>Blog</span>
                  <ArrowUpRight size={15} className="text-[#4E5851]" />
                </a>

                <Link
                  to="/contact"
                  onClick={() => setMobileMenuOpen(false)}
                  className="px-4 py-3 rounded-full text-base font-medium text-[#0B0F0C] hover:bg-[#F4F6F1] transition-colors"
                >
                  Contact
                </Link>
              </nav>

              <div className="mt-4 pt-4 border-t border-[#0B0F0C]/8 flex flex-col gap-2.5">
                <Link
                  to="/signup"
                  onClick={() => setMobileMenuOpen(false)}
                  className="pill-btn-dark w-full py-3.5 text-sm"
                >
                  Start free
                </Link>
                <Link
                  to="/login"
                  onClick={() => setMobileMenuOpen(false)}
                  className="pill-btn-pale w-full py-3 text-sm"
                >
                  Sign in
                </Link>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </header>
  );
}

export default NewNav;
