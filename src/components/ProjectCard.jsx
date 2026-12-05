import { motion } from "framer-motion";
import useVerticalScreen from "../hooks/useVerticalScreen.js";

export default function ProjectCard({ project, onSelect }) {
  const isVertical = useVerticalScreen();

  return (
    <motion.button
      type="button"
      layoutId={`project-card-${project.uid}`}
      onClick={() => onSelect(project)}
      whileHover={isVertical ? undefined : { y: -6 }}
      transition={{ layout: { duration: 0.45, ease: [0.22, 1, 0.36, 1] } }}
      className={`relative h-[22rem] md:h-[30rem] w-full text-left rounded-3xl cursor-pointer overflow-hidden bg-[#141414] border border-white/10 shadow-2xl group ${
        isVertical ? "col-span-1" : project.colSpan
      }`}
    >
      <img
        src={project.image}
        alt={project.title}
        loading="eager"
        decoding="async"
        className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
      />
      <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/20 to-black/10 transition-opacity duration-500 group-hover:opacity-90" />

      <div className="hidden md:flex absolute top-[1.25rem] right-[1.25rem] glass rounded-full px-[0.875rem] py-[0.375rem] text-[0.6875rem] uppercase tracking-[0.18em] text-white/80 opacity-0 group-hover:opacity-100 transition-opacity duration-300 items-center gap-[0.35rem]">
        <span>View Project</span>
        <span>↗</span>
      </div>

      <div className="absolute bottom-[1rem] left-[1rem] right-[1rem] md:bottom-[1.5rem] md:left-[1.5rem] md:right-[1.5rem] p-[1.125rem] md:p-[1.5rem] glass rounded-2xl pointer-events-none flex flex-col justify-end shadow-xl">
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
    </motion.button>
  );
}
