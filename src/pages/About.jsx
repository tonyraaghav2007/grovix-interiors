import { lazy, Suspense } from "react";
import { motion } from "framer-motion";
import PageTransition from "../components/PageTransition.jsx";
import {
  getLoadedPracticeShowcase,
  preloadPracticeShowcase,
} from "../utils/preloadAssets.js";

const LazyInteriorShowcaseGrid = lazy(() =>
  preloadPracticeShowcase().then((component) => ({ default: component })),
);

export default function About() {
  const PreloadedShowcase = getLoadedPracticeShowcase();

  return (
    <PageTransition>
      <div className="pt-[7.5rem] md:pt-[10rem] pb-[5rem] px-[1.25rem] md:px-[2.5rem] min-h-screen flex flex-col items-center">
        <motion.h1
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5, duration: 1 }}
          className="text-[clamp(2.75rem,7vw,6rem)] font-bold tracking-tighter text-white mb-[2rem] md:mb-[2.5rem] text-center"
        >
          Our{" "}
          <span className="font-serif italic text-primary font-light">
            Practice
          </span>
        </motion.h1>
        <div className="max-w-[52rem] mx-auto space-y-[1.5rem] text-white/75 text-[1rem] md:text-[1.125rem] leading-relaxed text-center">
          <p>
            Founded in 2026, Grovix Architecture emerged from a singular
            discipline: to approach the built environment as functional
            sculpture. Our designs are deeply rooted in site topography,
            microclimate, and tactile materiality, drawing inspiration from the
            raw landscapes they inhabit.
          </p>
          <p>
            We believe that enduring architecture lies in clarity—the seamless
            integration of structural honesty, passive environmental design, and
            natural light.
          </p>
        </div>

        <div className="mt-[4rem] md:mt-[5.5rem] w-full max-w-[82rem] mx-auto">
          <div className="text-center mb-[2.5rem] space-y-[0.75rem]">
            <p className="text-[0.75rem] font-medium uppercase tracking-[0.25em] text-primary">
              Spatial Studies · Interior Possibilities
            </p>
            <h2 className="text-[clamp(1.75rem,3.5vw,2.75rem)] font-bold tracking-tight text-white">
              Crafted from the{" "}
              <span className="font-serif italic font-light text-primary">
                inside
              </span>{" "}
              out
            </h2>
            <p className="text-[0.875rem] text-white/50 max-w-[36rem] mx-auto">
              Six rotating 3D interior volumes exploring material palettes and
              atmospheric lighting across residential, culinary, spa, and study
              typologies. Drag any model to inspect closer.
            </p>
          </div>

          {PreloadedShowcase ? (
            <PreloadedShowcase />
          ) : (
            <Suspense
              fallback={
                <div className="h-[24rem] flex items-center justify-center text-xs uppercase tracking-widest text-white/40">
                  Loading 3D Interior Studies...
                </div>
              }
            >
              <LazyInteriorShowcaseGrid />
            </Suspense>
          )}
        </div>
      </div>
    </PageTransition>
  );
}
