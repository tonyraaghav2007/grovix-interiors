import { useRef } from "react";
import { motion, useMotionValue, useSpring, useTransform } from "framer-motion";
import useVerticalScreen from "../hooks/useVerticalScreen.js";

export default function ProjectCard({ project }) {
  const isVertical = useVerticalScreen();
  const cardRef = useRef(null);
  const pointerX = useMotionValue(0);
  const pointerY = useMotionValue(0);
  const smoothX = useSpring(pointerX, { stiffness: 150, damping: 15 });
  const rotateX = useTransform(
    useSpring(pointerY, { stiffness: 150, damping: 15 }),
    [-0.5, 0.5],
    ["5deg", "-5deg"],
  );
  const rotateY = useTransform(smoothX, [-0.5, 0.5], ["-5deg", "5deg"]);

  function onMouseMove(event) {
    if (isVertical || !cardRef.current) return;
    const bounds = cardRef.current.getBoundingClientRect();
    pointerX.set((event.clientX - bounds.left) / bounds.width - 0.5);
    pointerY.set((event.clientY - bounds.top) / bounds.height - 0.5);
  }

  function onMouseLeave() {
    pointerX.set(0);
    pointerY.set(0);
  }

  return (
    <motion.div
      ref={cardRef}
      onMouseMove={onMouseMove}
      onMouseLeave={onMouseLeave}
      style={
        isVertical
          ? undefined
          : { rotateX, rotateY, transformStyle: "preserve-3d" }
      }
      className={`relative h-[22rem] md:h-[30rem] rounded-3xl cursor-pointer ${
        isVertical ? "col-span-1" : project.colSpan
      } group`}
    >
      <div
        className="absolute inset-0 rounded-3xl overflow-hidden shadow-2xl"
        style={isVertical ? undefined : { transform: "translateZ(0px)" }}
      >
        <img
          src={project.image}
          alt={project.title}
          className="w-full h-full object-cover transition-transform duration-1000 group-hover:scale-110"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-black/10 transition-opacity duration-500 group-hover:opacity-80" />
      </div>
      <div
        className="absolute bottom-[1rem] left-[1rem] right-[1rem] md:bottom-[1.5rem] md:left-[1.5rem] md:right-[1.5rem] p-[1.125rem] md:p-[1.5rem] glass rounded-2xl pointer-events-none flex flex-col justify-end transition-all duration-500 shadow-xl"
        style={isVertical ? undefined : { transform: "translateZ(60px)" }}
      >
        <span className="text-[0.7rem] md:text-[0.75rem] font-medium tracking-widest text-primary uppercase mb-[0.25rem]">
          {project.category}
        </span>
        <h3 className="text-[1.5rem] md:text-[1.875rem] font-bold tracking-widest text-white mb-[0.35rem] uppercase">
          {project.title}
        </h3>
        <div className="flex justify-between items-center gap-[0.5rem] text-white/75 text-[0.8125rem] md:text-[0.875rem] font-medium tracking-wider">
          <span className="truncate">{project.location}</span>
          <div className="flex gap-[0.75rem] md:gap-[1rem] shrink-0">
            <span>{project.area}</span>
            <span>{project.year}</span>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
