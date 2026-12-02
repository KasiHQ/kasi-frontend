import React, { useRef, useState, useEffect } from "react";
import { motion, AnimatePresence, useReducedMotion } from "framer-motion";
import { CHANNEL_THEMES } from "./channel-themes";

export function RotatingChannelHeadline({ activeChannel }) {
  const currentTheme = CHANNEL_THEMES[activeChannel];
  const shouldReduceMotion = useReducedMotion();

  const wordRef = useRef(null);
  const [wordWidth, setWordWidth] = useState(240);

  useEffect(() => {
    const updateWidth = () => {
      if (wordRef.current) {
        const rect = wordRef.current.getBoundingClientRect();
        if (rect.width > 0) {
          setWordWidth(Math.round(rect.width));
        }
      }
    };

    updateWidth();
    const timer = setTimeout(updateWidth, 40);
    window.addEventListener("resize", updateWidth);
    return () => {
      clearTimeout(timer);
      window.removeEventListener("resize", updateWidth);
    };
  }, [activeChannel]);

  return (
    <div className="w-full">
      <h1 className="font-display font-normal tracking-[-0.038em] leading-[1.03] text-[#0B0F0C] text-[clamp(2.35rem,1.25rem+3.4vw,4.35rem)]">
        <span className="sr-only">
          Automate your DMs. Answer every WhatsApp, Instagram and Telegram DM.
        </span>

        <span aria-hidden="true" className="block select-none">
          <span className="block md:whitespace-nowrap">Automate your DMs.</span>
          <span className="block mt-1 sm:mt-1.5 md:whitespace-nowrap">Answer every</span>

          <span className="flex items-baseline flex-nowrap mt-1 sm:mt-1.5">
            <span className="relative inline-grid grid-cols-1 grid-rows-1 align-baseline items-baseline">
              {/* Soft pastel pill marker behind active channel word */}
              <motion.span
                key={`highlight-${activeChannel}`}
                className="absolute left-[-0.1em] bottom-[0.04em] h-[0.42em] rounded-full -z-10 pointer-events-none origin-left opacity-75"
                initial={
                  shouldReduceMotion
                    ? false
                    : { clipPath: "inset(0 100% 0 0)", opacity: 0.5 }
                }
                animate={{ clipPath: "inset(0 0% 0 0)", opacity: 0.72 }}
                transition={{
                  duration: shouldReduceMotion ? 0 : 0.45,
                  ease: [0.16, 1, 0.3, 1],
                }}
                style={{
                  width: `${wordWidth + 14}px`,
                  background: currentTheme.highlight,
                }}
              />

              <AnimatePresence mode="popLayout">
                <motion.span
                  key={activeChannel}
                  ref={wordRef}
                  initial={
                    shouldReduceMotion
                      ? false
                      : { y: "0.32em", opacity: 0, filter: "blur(3px)" }
                  }
                  animate={{ y: 0, opacity: 1, filter: "blur(0px)" }}
                  exit={
                    shouldReduceMotion
                      ? undefined
                      : { y: "-0.32em", opacity: 0, filter: "blur(3px)" }
                  }
                  transition={{
                    duration: shouldReduceMotion ? 0 : 0.38,
                    ease: [0.22, 1, 0.36, 1],
                  }}
                  className="col-start-1 row-start-1 whitespace-nowrap font-medium text-[#0B0F0C] z-10"
                >
                  {currentTheme.word}
                </motion.span>
              </AnimatePresence>
            </span>

            <motion.span
              layout
              transition={{
                duration: shouldReduceMotion ? 0 : 0.38,
                ease: [0.22, 1, 0.36, 1],
              }}
              className="inline-block ml-2.5 sm:ml-3.5 text-[#0B0F0C] whitespace-nowrap"
            >
              DM.
            </motion.span>
          </span>
        </span>
      </h1>
    </div>
  );
}

export default RotatingChannelHeadline;
