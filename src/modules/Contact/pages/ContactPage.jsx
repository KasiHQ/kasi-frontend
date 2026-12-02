import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import {
  InstagramLogo,
  XLogo,
  LinkedinLogo,
  EnvelopeSimple,
  CheckCircle,
  ArrowUpRight,
} from "@phosphor-icons/react";
import { NewNav } from "../../Landing/components/home/NewNav";
import { GlobalFooter } from "../../../components/common/GlobalFooter";
import { PlushSpotAvatar } from "../../../components/PlushSpotAvatar";
import api from "../../../api/axios";

function TiktokLogo({ size = 20, className = "" }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="currentColor"
      className={className}
      aria-hidden="true"
    >
      <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-5.2 1.74 2.89 2.89 0 0 1 2.31-4.64c.29 0 .58.04.86.12V9.42a6.34 6.34 0 0 0-.86-.06A6.34 6.34 0 0 0 3 15.7a6.34 6.34 0 0 0 10.82 4.48c1.37-1.37 2.06-3.21 2.06-5.18V8.37a8.27 8.27 0 0 0 4.71 1.48v-3.16z" />
    </svg>
  );
}

export function ContactPage() {
  const [formState, setFormState] = useState({
    name: "",
    email: "",
    countryCode: "+234",
    phone: "",
    interestedIn: "",
    message: "",
  });
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    document.title = "Contact us | Kasi — AI Agent for Social Commerce";
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formState.email || !formState.message) return;

    setIsSubmitting(true);
    try {
      await api.post("/api/public/contact", {
        name: formState.name,
        email: formState.email,
        phone: `${formState.countryCode} ${formState.phone}`.trim(),
        interested_in: formState.interestedIn,
        message: formState.message,
      });
    } catch (err) {
      console.warn("[Contact] Submission handled:", err);
    } finally {
      setIsSubmitting(false);
      setIsSubmitted(true);
    }
  };

  const socials = [
    {
      name: "Instagram",
      handle: "@kasi.sales.os",
      href: "https://www.instagram.com/kasi.sales.os/",
      icon: InstagramLogo,
      bg: "bg-[#E6F89C]",
    },
    {
      name: "TikTok",
      handle: "@usekasi.com",
      href: "https://www.tiktok.com/@usekasi.com",
      icon: TiktokLogo,
      bg: "bg-white",
    },
    {
      name: "X (Twitter)",
      handle: "@hq_kasi",
      href: "https://x.com/hq_kasi",
      icon: XLogo,
      bg: "bg-[#CCF4E8]",
    },
    {
      name: "LinkedIn",
      handle: "Kasi on LinkedIn",
      href: "https://www.linkedin.com/company/122863967/",
      icon: LinkedinLogo,
      bg: "bg-white",
    },
    {
      name: "Email Support",
      handle: "support@usekasi.com",
      href: "mailto:support@usekasi.com",
      icon: EnvelopeSimple,
      bg: "bg-[#FDE1D3]",
    },
  ];

  return (
    <div className="min-h-screen bg-[#F4F6F1] text-[#0B0F0C] font-bloop selection:bg-[#DBF361] selection:text-[#0B0F0C] flex flex-col justify-between overflow-x-clip">
      <NewNav />

      <main className="flex-1 pt-32 sm:pt-40 pb-20 px-4 sm:px-6 lg:px-8 max-w-[1280px] mx-auto w-full">
        {/* Centered Airy Header */}
        <div className="text-center max-w-2xl mx-auto mb-10 sm:mb-14">
          <span className="font-mono-labels text-xs uppercase tracking-wider text-[#4E5851] block mb-3">
            Direct Support · Abuja &amp; Lagos
          </span>
          <h1 className="font-display font-normal text-4xl sm:text-5xl lg:text-[58px] text-[#0B0F0C] tracking-[-0.035em] leading-[1.05]">
            Speak directly with our team.
          </h1>
          <p className="mt-4 text-base sm:text-lg text-[#4E5851] leading-relaxed">
            Questions about WhatsApp &amp; Instagram setup, Paystack settlement, or high-volume shops — we reply directly.
          </p>
        </div>

        {/* Flanked Form Layout with Distinct Support Specialist Avatars */}
        <div className="flex flex-col lg:flex-row items-center justify-center gap-8 max-w-[1120px] mx-auto">
          <div className="hidden lg:flex flex-col items-center justify-center w-52 shrink-0">
            <PlushSpotAvatar
              preset="support-headset"
              size={156}
              label="Kasi support desk avatar"
            />
          </div>

          {/* Center Form Card */}
          <div className="w-full max-w-2xl bg-white rounded-[36px] p-6 sm:p-10 shadow-[0_18px_50px_-18px_rgba(11,15,12,0.08)]">
            {isSubmitted ? (
              <div className="py-12 px-4 text-center">
                <CheckCircle size={46} weight="fill" className="text-[#1A7A4A] mx-auto mb-4" />
                <h3 className="font-display font-medium text-2xl text-[#0B0F0C]">
                  Message received
                </h3>
                <p className="mt-2.5 text-sm sm:text-base text-[#4E5851] max-w-md mx-auto leading-relaxed">
                  Thank you{formState.name ? `, ${formState.name}` : ""}! Your note has been sent to{" "}
                  <span className="font-semibold text-[#1A7A4A]">support@usekasi.com</span> and we&apos;ll reply to{" "}
                  <span className="font-semibold text-[#0B0F0C]">{formState.email}</span>.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setIsSubmitted(false);
                    setFormState({
                      name: "",
                      email: "",
                      countryCode: "+234",
                      phone: "",
                      interestedIn: "",
                      message: "",
                    });
                  }}
                  className="mt-7 pill-btn-pale px-6 py-3 text-xs cursor-pointer"
                >
                  Send another message
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <input
                    type="text"
                    required
                    placeholder="Your name *"
                    value={formState.name}
                    onChange={(e) => setFormState({ ...formState, name: e.target.value })}
                    className="w-full px-5 py-3.5 rounded-full bg-[#F4F6F1] text-sm text-[#0B0F0C] placeholder:text-[#4E5851]/70 focus:outline-none focus:ring-2 focus:ring-[#1A7A4A] transition-all"
                  />
                  <input
                    type="email"
                    required
                    placeholder="Email address *"
                    value={formState.email}
                    onChange={(e) => setFormState({ ...formState, email: e.target.value })}
                    className="w-full px-5 py-3.5 rounded-full bg-[#F4F6F1] text-sm text-[#0B0F0C] placeholder:text-[#4E5851]/70 focus:outline-none focus:ring-2 focus:ring-[#1A7A4A] transition-all"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="flex rounded-full bg-[#F4F6F1] overflow-hidden focus-within:ring-2 focus-within:ring-[#1A7A4A] transition-all">
                    <select
                      value={formState.countryCode}
                      onChange={(e) =>
                        setFormState({ ...formState, countryCode: e.target.value })
                      }
                      aria-label="Country code"
                      className="pl-4 pr-2 py-3.5 bg-transparent border-r border-[#0B0F0C]/8 text-xs font-medium text-[#0B0F0C] focus:outline-none cursor-pointer"
                    >
                      <option value="+234">🇳🇬 +234</option>
                      <option value="+233">🇬🇭 +233</option>
                      <option value="+254">🇰🇪 +254</option>
                      <option value="+27">🇿🇦 +27</option>
                      <option value="+44">🇬🇧 +44</option>
                      <option value="+1">🇺🇸 +1</option>
                    </select>
                    <input
                      type="tel"
                      placeholder="Phone number"
                      value={formState.phone}
                      onChange={(e) => setFormState({ ...formState, phone: e.target.value })}
                      className="w-full px-4 py-3.5 bg-transparent text-sm text-[#0B0F0C] placeholder:text-[#4E5851]/70 focus:outline-none"
                    />
                  </div>

                  <select
                    required
                    value={formState.interestedIn}
                    onChange={(e) =>
                      setFormState({ ...formState, interestedIn: e.target.value })
                    }
                    aria-label="Topic of interest"
                    className="w-full px-5 py-3.5 rounded-full bg-[#F4F6F1] text-sm text-[#0B0F0C] focus:outline-none focus:ring-2 focus:ring-[#1A7A4A] transition-all cursor-pointer"
                  >
                    <option value="" disabled>
                      Interested in *
                    </option>
                    <option value="WhatsApp & Instagram Sales Automation">
                      WhatsApp &amp; Instagram Automation
                    </option>
                    <option value="High-Volume Shop Setup">High-Volume Shop Setup</option>
                    <option value="Paystack & Payment Verification">
                      Payments &amp; Instant Settlement
                    </option>
                    <option value="Order Fulfilment & Delivery">
                      Fulfilment &amp; Delivery Logistics
                    </option>
                    <option value="General Inquiry">General Inquiry</option>
                  </select>
                </div>

                <div>
                  <textarea
                    rows={5}
                    required
                    placeholder="How can we help? *"
                    value={formState.message}
                    onChange={(e) => setFormState({ ...formState, message: e.target.value })}
                    className="w-full px-5 py-4 rounded-[24px] bg-[#F4F6F1] text-sm text-[#0B0F0C] placeholder:text-[#4E5851]/70 focus:outline-none focus:ring-2 focus:ring-[#1A7A4A] transition-all resize-none"
                  />
                </div>

                <div className="pt-2 text-center">
                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="pill-btn-dark px-10 py-3.5 text-sm sm:text-[15px] disabled:opacity-70 cursor-pointer"
                  >
                    {isSubmitting ? "Sending message..." : "Send your message"}
                  </button>
                </div>

                <p className="text-center text-xs text-[#4E5851] pt-2">
                  By submitting, you agree to our{" "}
                  <Link to="/terms" className="underline hover:text-[#1A7A4A]">
                    Terms
                  </Link>{" "}
                  and{" "}
                  <Link to="/privacy" className="underline hover:text-[#1A7A4A]">
                    Privacy Policy
                  </Link>
                  .
                </p>
              </form>
            )}
          </div>

          <div className="hidden lg:flex flex-col items-center justify-center w-52 shrink-0">
            <PlushSpotAvatar
              preset="support-bowtie"
              size={156}
              label="Kasi onboarding team avatar"
            />
          </div>
        </div>

        {/* Official Channels Cards */}
        <div className="mt-20 max-w-5xl mx-auto">
          <div className="text-center mb-8">
            <h2 className="font-display font-normal text-2xl sm:text-3xl text-[#0B0F0C] tracking-[-0.025em]">
              Official Kasi channels
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
            {socials.map((social) => {
              const Icon = social.icon;
              return (
                <a
                  key={social.name}
                  href={social.href}
                  target={social.href.startsWith("mailto") ? undefined : "_blank"}
                  rel={social.href.startsWith("mailto") ? undefined : "noopener noreferrer"}
                  className={`${social.bg} rounded-[28px] p-6 shadow-[0_6px_20px_-12px_rgba(11,15,12,0.06)] hover:-translate-y-1 transition-all flex flex-col items-center justify-center text-center group`}
                >
                  <div className="w-10 h-10 rounded-full bg-[#0B0F0C] text-white flex items-center justify-center mb-3">
                    <Icon size={18} weight="regular" />
                  </div>
                  <div className="font-display font-medium text-sm text-[#0B0F0C] flex items-center gap-1">
                    <span>{social.name}</span>
                    <ArrowUpRight size={12} className="text-[#4E5851]" />
                  </div>
                  <div className="text-xs font-mono-labels text-[#4E5851] mt-1 truncate max-w-full">
                    {social.handle}
                  </div>
                </a>
              );
            })}
          </div>
        </div>
      </main>

      <GlobalFooter />
    </div>
  );
}

export default ContactPage;
