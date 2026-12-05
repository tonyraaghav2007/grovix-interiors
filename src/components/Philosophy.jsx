import { lazy, Suspense } from "react";
import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import useVerticalScreen from "../hooks/useVerticalScreen.js";

const ArchitecturalShowcase3D = lazy(
  () => import("./ArchitecturalShowcase3D.jsx"),
);

function ModelLoader() {
  return (
    <div className="h-full w-full flex items-center justify-center text-[0.75rem] uppercase tracking-widest text-white/40">
      Loading 3D Model...
    </div>
  );
}

export default function Philosophy() {
  const isVertical = useVerticalScreen();

  if (isVertical) {
    return (
      <section className="relative min-h-screen py-[4.5rem] px-[1.25rem] bg-background text-white flex flex-col justify-center gap-[2.5rem]">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-60px" }}
          transition={{ duration: 0.75, ease: "easeOut" }}
          className="space-y-[1.25rem] text-center flex flex-col items-center"
        >
          <h2 className="text-[clamp(2.4rem,10vw,3.5rem)] font-bold tracking-tighter leading-tight">
            Designing <br />
            <span className="font-serif italic font-light text-primary">
              tomorrow&apos;s
            </span>{" "}
            <br />
            heritage.
          </h2>
          <div className="space-y-[0.875rem] text-white/70 text-[0.9375rem] max-w-[30rem] leading-relaxed">
            <p>
              At Grovix Architecture, we don&apos;t just construct buildings; we
              sculpt enduring spatial experiences. Every proportion, raw
              material, and shift of natural light is deliberately composed to
              elevate daily life and harmonize with its surrounding topography.
            </p>
            <p className="text-white/55 text-[0.875rem] leading-relaxed">
              From disciplined glass commercial towers engineered for civic
              clarity to intimate residential blocks alive with warm light,
              deep balconies, and everyday craft, our studio bridges monumental
              structure and human warmth—shaping environments built to gather
              meaning over generations.
            </p>
          </div>
          <Link
            to="/about"
            className="inline-block px-[1.75rem] py-[0.75rem] rounded-full border border-white/25 text-[0.75rem] font-medium tracking-widest uppercase hover:bg-white hover:text-black transition-colors duration-300"
          >
            Discover Our Practice
          </Link>
        </motion.div>

        <div className="space-y-[2rem]">
          <div className="relative h-[23rem] w-full">
            <Suspense fallback={<ModelLoader />}>
              <ArchitecturalShowcase3D variant="commercial" />
            </Suspense>
          </div>
          <div className="relative h-[23rem] w-full">
            <Suspense fallback={<ModelLoader />}>
              <ArchitecturalShowcase3D variant="residential" />
            </Suspense>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="relative min-h-screen py-[5rem] px-[clamp(1.25rem,2.5vw,2.5rem)] bg-background text-white flex items-center">
      <div className="max-w-[92rem] w-full mx-auto grid grid-cols-12 gap-[1.5rem] xl:gap-[2.25rem] items-center">
        <motion.div
          initial={{ opacity: 0, x: -40 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true, margin: "-80px" }}
          transition={{ duration: 0.9, ease: "easeOut" }}
          className="col-span-4 relative min-h-[24rem] h-[min(44rem,74vh)] w-full"
        >
          <Suspense fallback={<ModelLoader />}>
            <ArchitecturalShowcase3D variant="commercial" />
          </Suspense>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-80px" }}
          transition={{ duration: 0.9, ease: "easeOut" }}
          className="col-span-4 space-y-[1.5rem] text-center flex flex-col items-center px-[0.5rem]"
        >
          <h2 className="text-[clamp(2.35rem,3.6vw,3.85rem)] font-bold tracking-tighter leading-tight">
            Designing <br />
            <span className="font-serif italic font-light text-primary">
              tomorrow&apos;s
            </span>{" "}
            <br />
            heritage.
          </h2>
          <div className="space-y-[1rem] text-white/65 text-[0.9375rem] max-w-[28rem] leading-relaxed">
            <p>
              At Grovix Architecture, we don&apos;t just construct buildings; we
              sculpt enduring spatial experiences. Every proportion, raw
              material, and shift of natural light is deliberately composed to
              elevate daily life and harmonize with its surrounding topography.
            </p>
            <p className="text-white/50 text-[0.875rem] leading-relaxed">
              From disciplined glass commercial towers engineered for civic
              clarity to intimate residential blocks alive with warm light,
              deep balconies, and everyday craft, our studio bridges monumental
              structure and human warmth—shaping environments built to gather
              meaning over generations.
            </p>
          </div>
          <Link
            to="/about"
            className="inline-block px-[2rem] py-[0.75rem] rounded-full border border-white/20 text-[0.75rem] font-medium tracking-widest uppercase hover:bg-white hover:text-black transition-colors duration-300"
          >
            Discover Our Practice
          </Link>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, x: 40 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true, margin: "-80px" }}
          transition={{ duration: 0.9, ease: "easeOut" }}
          className="col-span-4 relative min-h-[24rem] h-[min(44rem,74vh)] w-full"
        >
          <Suspense fallback={<ModelLoader />}>
            <ArchitecturalShowcase3D variant="residential" />
          </Suspense>
        </motion.div>
      </div>
    </section>
  );
}
