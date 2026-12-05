import { useEffect, useState } from "react";
import { motion } from "framer-motion";

export default function Preloader({ onComplete }) {
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const connection =
      navigator.connection ||
      navigator.mozConnection ||
      navigator.webkitConnection;
    const effectiveType = connection?.effectiveType || "4g";
    let duration = 1500;
    if (effectiveType === "3g") duration = 3000;
    if (effectiveType === "2g" || effectiveType === "slow-2g") duration = 6000;

    let finished = false;
    const ticker = setInterval(() => {
      setProgress((value) => (value >= 90 ? 90 : value + Math.random() * 20));
    }, duration / 10);

    const finish = () => {
      if (finished) return;
      finished = true;
      clearInterval(ticker);
      setProgress(100);
      setTimeout(() => {
        onComplete();
      }, 600);
    };

    let loadTimer;
    if (document.readyState === "complete") {
      loadTimer = setTimeout(finish, duration);
    } else {
      window.addEventListener("load", finish);
      loadTimer = setTimeout(finish, duration * 2.5);
    }

    return () => {
      clearInterval(ticker);
      clearTimeout(loadTimer);
      window.removeEventListener("load", finish);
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
            transition={{ ease: "linear", duration: 0.2 }}
          />
        </div>
        <div className="mt-4 text-white/40 text-xs font-mono tracking-widest">
          {shown}% / INITIALIZING
        </div>
      </motion.div>
    </motion.div>
  );
}
