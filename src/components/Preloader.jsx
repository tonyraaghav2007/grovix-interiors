import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { preloadAllSiteAssets } from "../utils/preloadAssets.js";

export default function Preloader({ onComplete }) {
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    let cancelled = false;
    const minDisplayMs = 650;
    const startTime = performance.now();

    preloadAllSiteAssets((pct) => {
      if (!cancelled) {
        setProgress((prev) => Math.max(prev, pct));
      }
    }).then(() => {
      if (cancelled) return;
      const elapsed = performance.now() - startTime;
      const remaining = Math.max(0, minDisplayMs - elapsed);
      setTimeout(() => {
        if (!cancelled) {
          setProgress(100);
          setTimeout(() => {
            if (!cancelled) onComplete();
          }, 320);
        }
      }, remaining);
    });

    return () => {
      cancelled = true;
    };
  }, [onComplete]);

  const shown = Math.min(100, Math.floor(progress));

  return (
    <motion.div
      exit={{ transition: { duration: 0.75 } }}
      className="fixed inset-0 z-[90] flex flex-col items-center justify-center pointer-events-none"
    >
      <motion.div
        exit={{ opacity: 0, transition: { duration: 0.75, ease: "easeInOut" } }}
        className="fixed inset-0 bg-background"
      />
      <motion.span
        layoutId="main-logo"
        transition={{
          layout: { duration: 0.85, ease: [0.22, 1, 0.36, 1] },
        }}
        className="relative z-10 text-white font-bold tracking-widest text-[clamp(2.75rem,8vw,4.5rem)] leading-none inline-block text-center"
      >
        GROVIX
        <br />
        <span className="text-[clamp(0.875rem,2vw,1.5rem)] font-normal tracking-normal text-white/70 block mt-[0.5rem]">
          architecture
        </span>
      </motion.span>
      <motion.div
        exit={{ opacity: 0, y: 10, transition: { duration: 0.25 } }}
        className="relative z-10 flex flex-col items-center"
      >
        <div className="w-[min(16rem,72vw)] h-[3px] bg-white/10 mt-[3.5rem] rounded-full overflow-hidden">
          <motion.div
            className="h-full bg-white"
            animate={{ width: `${Math.min(100, progress)}%` }}
            transition={{ ease: "easeOut", duration: 0.25 }}
          />
        </div>
        <div className="mt-4 text-white/40 text-xs font-mono tracking-widest">
          {shown}% / LOADING ASSETS &amp; 3D
        </div>
      </motion.div>
    </motion.div>
  );
}
