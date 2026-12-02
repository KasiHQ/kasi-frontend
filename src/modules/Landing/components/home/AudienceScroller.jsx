import React, { useRef } from "react";
import { CaretLeft, CaretRight } from "@phosphor-icons/react";
import { HOME_COPY } from "../../../../content/home";
import { DesignedPlaceholder } from "../../../../components/common/DesignedPlaceholder";

export function AudienceScroller() {
  const copy = HOME_COPY["2.5"];
  const scrollRef = useRef(null);

  const scroll = (direction) => {
    if (scrollRef.current) {
      const scrollAmount = direction === "left" ? -340 : 340;
      scrollRef.current.scrollBy({ left: scrollAmount, behavior: "smooth" });
    }
  };

  return (
    <section className="py-16 sm:py-24 px-4 sm:px-6 lg:px-8 max-w-[1320px] mx-auto font-bloop">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-6 mb-10 sm:mb-12">
        <div className="max-w-xl">
          <h2 className="font-display font-normal text-3xl sm:text-4xl lg:text-[44px] text-[#0B0F0C] tracking-[-0.032em] leading-[1.08]">
            {copy.heading}
          </h2>
          <p className="mt-3 text-base text-[#4E5851] leading-relaxed">
            Food vendors, fashion and thrift sellers, gadget stores, jewelers, and skincare brands.
          </p>
        </div>

        <div className="flex items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={() => scroll("left")}
            aria-label="Scroll categories left"
            className="w-11 h-11 rounded-full bg-[#ECEFE8] hover:bg-[#E1E6DC] flex items-center justify-center text-[#0B0F0C] transition-colors cursor-pointer"
          >
            <CaretLeft size={18} weight="bold" />
          </button>
          <button
            type="button"
            onClick={() => scroll("right")}
            aria-label="Scroll categories right"
            className="w-11 h-11 rounded-full bg-[#ECEFE8] hover:bg-[#E1E6DC] flex items-center justify-center text-[#0B0F0C] transition-colors cursor-pointer"
          >
            <CaretRight size={18} weight="bold" />
          </button>
        </div>
      </div>

      <div
        ref={scrollRef}
        className="flex gap-5 overflow-x-auto pb-3 scroll-smooth snap-x snap-mandatory scrollbar-hide"
      >
        {copy.categories.map((cat) => (
          <div
            key={cat.title}
            className="snap-start shrink-0 w-[265px] sm:w-[295px] h-[360px] rounded-[32px] overflow-hidden relative group bg-[#0B0F0C]"
          >
            {cat.image ? (
              <img
                src={cat.image}
                alt={cat.title}
                decoding="async"
                className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-transform duration-700 ease-out"
                onError={(e) => {
                  e.currentTarget.style.display = "none";
                  if (e.currentTarget.nextElementSibling) {
                    e.currentTarget.nextElementSibling.style.display = "block";
                  }
                }}
              />
            ) : null}

            <div
              style={{ display: cat.image ? "none" : "block" }}
              className="absolute inset-0 w-full h-full"
            >
              <DesignedPlaceholder
                aspect="3/4"
                caption={cat.title}
                className="w-full h-full"
              />
            </div>

            <div
              className="absolute inset-0 bg-gradient-to-t from-[#0B0F0C]/80 via-[#0B0F0C]/20 to-transparent pointer-events-none"
              aria-hidden="true"
            />

            <div className="absolute inset-x-0 bottom-0 p-6 flex flex-col justify-end pointer-events-none">
              <span className="font-mono-labels text-[10px] uppercase tracking-wider text-[#DBF361] mb-1">
                Social Commerce
              </span>
              <h3 className="font-display font-medium text-xl text-white tracking-tight">
                {cat.title}
              </h3>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

export default AudienceScroller;
