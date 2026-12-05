import { useEffect, useRef, useState } from "react";
import { motion, useScroll, useTransform } from "framer-motion";
import { featuredWorks } from "../data/projects.js";
import useVerticalScreen from "../hooks/useVerticalScreen.js";

function WorkCard({ work, mobile = false }) {
  return (
    <div
      className={`group relative overflow-hidden rounded-2xl cursor-pointer ${
        mobile
          ? "h-[20rem] w-full"
          : "h-[min(36rem,58vh)] w-[40vw] flex-shrink-0"
      }`}
    >
      <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/25 to-black/15 group-hover:opacity-80 transition-opacity duration-500 z-10" />
      <img
        src={work.image}
        alt={work.title}
        className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
      />
      <div
        className={`absolute z-20 ${
          mobile
            ? "bottom-[1.5rem] left-[1.5rem]"
            : "bottom-[2.5rem] left-[2.5rem]"
        }`}
      >
        <p className="text-primary font-medium tracking-widest text-[0.75rem] uppercase mb-[0.25rem]">
          {work.typology}
        </p>
        <h3
          className={`font-bold text-white tracking-widest mb-[0.35rem] ${
            mobile ? "text-[1.5rem]" : "text-[1.875rem]"
          }`}
        >
          {work.title}
        </h3>
        <p className="text-white/80 font-medium tracking-wider text-[0.8125rem] uppercase">
          {work.location}
        </p>
      </div>
    </div>
  );
}

function HorizontalWorks() {
  const sectionRef = useRef(null);
  const viewportRef = useRef(null);
  const trackRef = useRef(null);
  const [maxOffset, setMaxOffset] = useState(0);

  useEffect(() => {
    function updateOffset() {
      if (!viewportRef.current || !trackRef.current) return;
      const overflow =
        trackRef.current.scrollWidth - viewportRef.current.clientWidth;
      setMaxOffset(Math.max(0, overflow));
    }

    updateOffset();
    window.addEventListener("resize", updateOffset);
    return () => window.removeEventListener("resize", updateOffset);
  }, []);

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start start", "end end"],
  });
  const x = useTransform(scrollYProgress, [0, 1], [0, -maxOffset]);

  return (
    <section ref={sectionRef} className="relative h-[300vh] bg-background">
      <div
        ref={viewportRef}
        className="sticky top-0 flex h-screen flex-col justify-center overflow-hidden pt-[4.5rem]"
      >
        <div className="w-full text-center px-[1.5rem] mb-[2.25rem] z-10">
          <h2 className="text-[clamp(2.5rem,4vw,3.75rem)] font-bold tracking-tighter text-white">
            Selected{" "}
            <span className="font-serif italic font-light text-primary">
              Works
            </span>
          </h2>
        </div>
        <motion.div
          ref={trackRef}
          style={{ x }}
          className="flex w-max gap-[2.5rem] px-[2.5rem]"
        >
          {featuredWorks.map((work) => (
            <WorkCard key={work.id} work={work} />
          ))}
        </motion.div>
      </div>
    </section>
  );
}

export default function FeaturedEstates() {
  const isVertical = useVerticalScreen();

  if (isVertical) {
    return (
      <section className="relative min-h-screen py-[4.5rem] px-[1.25rem] bg-background">
        <div className="text-center mb-[2rem]">
          <h2 className="text-[clamp(2.25rem,9vw,3.25rem)] font-bold tracking-tighter text-white">
            Selected{" "}
            <span className="font-serif italic font-light text-primary">
              Works
            </span>
          </h2>
        </div>
        <div className="space-y-[1.25rem]">
          {featuredWorks.map((work) => (
            <WorkCard key={work.id} work={work} mobile />
          ))}
        </div>
      </section>
    );
  }

  return <HorizontalWorks />;
}
