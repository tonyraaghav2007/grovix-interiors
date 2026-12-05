import { useEffect, useRef, useState } from "react";
import {
  AnimatePresence,
  motion,
  useMotionValue,
  useScroll,
  useSpring,
  useTransform,
} from "framer-motion";
import { heroProjects } from "../data/projects.js";
import useVerticalScreen from "../hooks/useVerticalScreen.js";

function SocialButtons() {
  return (
    <div className="flex gap-[0.875rem] pointer-events-auto">
      <button
        type="button"
        aria-label="Copy project link"
        className="w-[40px] h-[40px] rounded-full glass flex items-center justify-center text-white transition-transform hover:scale-110"
      >
        <svg
          width="16"
          height="16"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71" />
          <path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71" />
        </svg>
      </button>
      <button
        type="button"
        aria-label="Share project"
        className="w-[40px] h-[40px] rounded-full glass flex items-center justify-center text-white transition-transform hover:scale-110"
      >
        <svg
          width="16"
          height="16"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <line x1="22" y1="2" x2="11" y2="13" />
          <polygon points="22 2 15 22 11 13 2 9 22 2" />
        </svg>
      </button>
      <button
        type="button"
        aria-label="Instagram"
        className="w-[40px] h-[40px] rounded-full glass flex items-center justify-center text-white transition-transform hover:scale-110"
      >
        <svg
          width="16"
          height="16"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <rect x="2" y="2" width="20" height="20" rx="5" ry="5" />
          <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
          <line x1="17.5" y1="6.5" x2="17.51" y2="6.5" />
        </svg>
      </button>
    </div>
  );
}

export default function Hero() {
  const sectionRef = useRef(null);
  const isVertical = useVerticalScreen();
  const [index, setIndex] = useState(0);
  const project = heroProjects[index];

  useEffect(() => {
    heroProjects.forEach((item) => {
      const img = new Image();
      img.src = item.image;
    });

    const timer = setInterval(() => {
      setIndex((current) => (current + 1) % heroProjects.length);
    }, 5000);
    return () => clearInterval(timer);
  }, []);

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start start", "end start"],
  });
  const titleY = useTransform(scrollYProgress, [0, 1], ["0%", "50%"]);
  const imageY = useTransform(scrollYProgress, [0, 1], ["0%", "20%"]);

  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);
  const spring = { damping: 25, stiffness: 150 };
  const smoothX = useSpring(mouseX, spring);
  const smoothY = useSpring(mouseY, spring);
  const imageX = useTransform(smoothX, [-1, 1], ["-1%", "1%"]);
  const contentX = useTransform(smoothX, [-1, 1], ["-3%", "3%"]);
  const contentY = useTransform(smoothY, [-1, 1], ["-3%", "3%"]);

  function onMouseMove(event) {
    if (isVertical) return;
    const { clientX, clientY } = event;
    const { innerWidth, innerHeight } = window;
    mouseX.set((clientX / innerWidth) * 2 - 1);
    mouseY.set((clientY / innerHeight) * 2 - 1);
  }

  if (isVertical) {
    return (
      <div
        ref={sectionRef}
        className="relative w-full min-h-[100svh] overflow-hidden bg-[#111] flex flex-col justify-between pt-[5.5rem] pb-[2rem] px-[1.25rem]"
      >
        <div className="absolute inset-0 w-full h-full">
          <AnimatePresence>
            <motion.img
              key={`bg-m-${project.id}`}
              initial={{ opacity: 0 }}
              animate={{ opacity: 0.78 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 1.2, ease: "easeInOut" }}
              src={project.image}
              alt={project.title}
              className="absolute inset-0 w-full h-full object-cover object-center"
            />
          </AnimatePresence>
          <div className="absolute inset-0 bg-gradient-to-b from-black/60 via-black/25 to-black/90 pointer-events-none" />
        </div>

        <AnimatePresence mode="wait">
          <motion.div
            key={`m-title-${project.id}`}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.75 }}
            className="relative z-10 mt-[1rem]"
          >
            <p className="text-[11px] uppercase tracking-[0.22em] text-primary font-medium mb-[0.35rem]">
              {project.category}
            </p>
            <h1 className="text-[clamp(2.75rem,14vw,4.75rem)] font-bold text-[#F0EBE1] leading-[0.95] tracking-tighter">
              {project.primaryText}
            </h1>
            <h2 className="font-serif italic text-[clamp(2rem,10vw,3.5rem)] text-white/90 font-light leading-tight">
              {project.secondaryText}
            </h2>
          </motion.div>
        </AnimatePresence>

        <div className="relative z-20 mt-auto space-y-[1rem]">
          <AnimatePresence mode="wait">
            <motion.div
              key={`m-info-${project.id}`}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 12 }}
              transition={{ duration: 0.6 }}
              className="glass rounded-2xl p-[1.125rem]"
            >
              <div className="grid grid-cols-2 gap-x-[1rem] gap-y-[0.5rem] text-[0.8125rem] text-white/80">
                <p>
                  <span className="text-white/50 block text-[10px] uppercase tracking-wider">
                    Studio
                  </span>
                  <span className="text-white font-medium">
                    {project.studio}
                  </span>
                </p>
                <p>
                  <span className="text-white/50 block text-[10px] uppercase tracking-wider">
                    Architects
                  </span>
                  <span className="text-white font-medium">
                    {project.architects}
                  </span>
                </p>
                <p>
                  <span className="text-white/50 block text-[10px] uppercase tracking-wider">
                    Location
                  </span>
                  <span className="text-white font-medium">
                    {project.location}
                  </span>
                </p>
                <p>
                  <span className="text-white/50 block text-[10px] uppercase tracking-wider">
                    Area · Year
                  </span>
                  <span className="text-white font-medium">
                    {project.area} · {project.year}
                  </span>
                </p>
              </div>
            </motion.div>
          </AnimatePresence>

          <p className="text-[0.8125rem] text-white/70 leading-relaxed">
            Flexible volume with sliding glazing and concealed thresholds
            embodies a disciplined dialogue between architecture and terrain.
          </p>

          <div className="flex items-center justify-between gap-[1rem] pt-[0.25rem]">
            <SocialButtons />
            <div className="flex items-center gap-[0.4rem]">
              {heroProjects.map((item, idx) => (
                <button
                  key={item.id}
                  type="button"
                  aria-label={`View ${item.title}`}
                  onClick={() => setIndex(idx)}
                  className={`h-[6px] rounded-full transition-all ${
                    idx === index
                      ? "w-[22px] bg-primary"
                      : "w-[8px] bg-white/30"
                  }`}
                />
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div
      ref={sectionRef}
      onMouseMove={onMouseMove}
      className="relative w-full h-screen overflow-hidden bg-[#111]"
    >
      <motion.div
        style={{ y: imageY, x: imageX, scale: 1.05 }}
        className="absolute inset-0 w-full h-full"
      >
        <AnimatePresence>
          <motion.img
            key={`bg-${project.id}`}
            initial={{ opacity: 0 }}
            animate={{ opacity: 0.8 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 1.5, ease: "easeInOut" }}
            src={project.image}
            alt={project.title}
            className="absolute inset-0 w-full h-full object-cover object-center"
          />
        </AnimatePresence>
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-transparent via-black/20 to-black/80 pointer-events-none" />
      </motion.div>

      <AnimatePresence mode="wait">
        <motion.div
          key={`title-${project.id}`}
          initial={{ opacity: 0, y: 50 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -50 }}
          transition={{ duration: 1, ease: "easeInOut" }}
          style={{ y: titleY, x: contentX }}
          className={`absolute inset-0 flex items-start pointer-events-none z-10 ${project.primaryPosition || "justify-center pt-[8vh]"}`}
        >
          <h1 className="text-[13vw] font-bold text-[#F0EBE1] leading-none tracking-tighter select-none drop-shadow-[0_10px_30px_rgba(0,0,0,0.5)] opacity-95">
            {project.primaryText}
          </h1>
        </motion.div>
      </AnimatePresence>

      <AnimatePresence mode="wait">
        <motion.div
          key={`subtitle-${project.id}`}
          initial={{ opacity: 0, x: 50 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -50 }}
          transition={{ duration: 1, ease: "easeInOut" }}
          style={{ x: contentX, y: contentY }}
          className={`absolute z-20 pointer-events-none ${project.secondaryPosition || "bottom-[20%] right-[8%]"}`}
        >
          <h2 className="font-serif italic text-[clamp(3.25rem,8vw,8rem)] text-white/90 font-light drop-shadow-[0_5px_15px_rgba(0,0,0,0.5)]">
            {project.secondaryText}
          </h2>
        </motion.div>
      </AnimatePresence>

      <AnimatePresence mode="wait">
        <motion.div
          key={`info-${project.id}`}
          initial={{ opacity: 0, y: 50 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 50 }}
          transition={{ duration: 0.8, ease: "easeOut" }}
          className="absolute bottom-[5.5rem] left-[2.25rem] z-30 w-[min(22rem,36vw)]"
        >
          <div className="glass rounded-xl p-[1.35rem] relative">
            <div className="absolute -top-[4rem] left-[2.25rem] w-[1px] h-[4rem] bg-white/40">
              <div className="absolute -top-[4px] -left-[4px] w-[10px] h-[10px] rounded-full bg-white shadow-[0_0_10px_rgba(255,255,255,0.8)]" />
            </div>
            <div className="space-y-[0.25rem] text-[0.75rem] text-white/80 font-medium">
              <p>
                Studio: <span className="text-white">{project.studio}</span>
              </p>
              <p>
                Architects:{" "}
                <span className="text-white">{project.architects}</span>
              </p>
              <p>
                Location: <span className="text-white">{project.location}</span>
              </p>
              <p>
                Area: <span className="text-white">{project.area}</span>
              </p>
              <p>
                Year: <span className="text-white">{project.year}</span>
              </p>
              <p>
                Typology: <span className="text-white">{project.category}</span>
              </p>
            </div>
          </div>
        </motion.div>
      </AnimatePresence>

      <div className="absolute bottom-[2rem] left-[2.25rem] right-[2.25rem] z-30 flex items-end justify-between gap-[2rem] pointer-events-none">
        <SocialButtons />
        <div className="flex items-end gap-[2.5rem] max-w-[44rem]">
          <p className="hidden xl:block max-w-[16rem] text-[0.75rem] text-white/60 leading-relaxed font-medium">
            Structural minimalism in elevated topography: a raised timber frame
            shielded by slatted brise-soleil screens opens panoramic sightlines
            to the horizon.
          </p>
          <p className="max-w-[24rem] text-[0.75rem] text-white/60 text-right leading-relaxed font-medium">
            Flexible volume with sliding glazing and concealed thresholds
            embodies a disciplined dialogue between contemporary architecture
            and severe terrain.
          </p>
        </div>
      </div>

      <div className="absolute top-[40%] right-[30%] z-30">
        <div className="w-[10px] h-[10px] rounded-full bg-white shadow-[0_0_10px_rgba(255,255,255,0.8)]" />
      </div>
    </div>
  );
}
