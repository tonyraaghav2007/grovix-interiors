import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { AnimatePresence, LayoutGroup, motion } from "framer-motion";
import PageTransition from "../components/PageTransition.jsx";
import ProjectCard from "../components/ProjectCard.jsx";
import { featuredWorks, heroProjects } from "../data/projects.js";
import useVerticalScreen from "../hooks/useVerticalScreen.js";

const allProjects = [...heroProjects, ...featuredWorks];

function ProjectDetailWindow({ project, onClose, onStep }) {
  return (
    <>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.25 }}
        onClick={onClose}
        className="fixed inset-0 z-[110] bg-black/80 backdrop-blur-md"
      />
      <div className="fixed inset-0 z-[120] flex items-center justify-center p-[1rem] md:p-[2rem] pointer-events-none">
        <motion.div
          layoutId={`project-card-${project.uid}`}
          data-lenis-prevent
          role="dialog"
          aria-modal="true"
          aria-label={`${project.title} architectural project details`}
          transition={{ layout: { duration: 0.45, ease: [0.22, 1, 0.36, 1] } }}
          className="pointer-events-auto relative w-full max-w-[66rem] max-h-[88vh] overflow-y-auto rounded-3xl border border-white/15 bg-[#101114] shadow-2xl grid grid-cols-1 lg:grid-cols-12"
        >
          <div className="lg:col-span-6 relative h-[16rem] sm:h-[20rem] lg:h-full lg:min-h-[34rem] bg-[#141414]">
            <img
              src={project.image}
              alt={project.title}
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-black/20" />
            <span className="absolute bottom-[1rem] left-[1rem] glass rounded-full px-[0.875rem] py-[0.35rem] text-[0.6875rem] uppercase tracking-[0.2em] text-white/85">
              {project.status}
            </span>
          </div>

          <div className="lg:col-span-6 p-[1.5rem] md:p-[2.25rem] flex flex-col justify-between gap-[1.5rem]">
            <div>
              <div className="flex items-start justify-between gap-[1rem]">
                <div>
                  <p className="text-[0.75rem] font-medium uppercase tracking-[0.22em] text-primary mb-[0.35rem]">
                    {project.category}
                  </p>
                  <h2 className="text-[1.875rem] md:text-[2.5rem] font-bold tracking-tight text-white uppercase leading-none">
                    {project.title}
                  </h2>
                  <p className="text-[0.875rem] text-white/60 mt-[0.45rem] tracking-wider uppercase">
                    {project.location}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Close project details"
                  className="w-[40px] h-[40px] shrink-0 rounded-full glass flex items-center justify-center text-white/80 hover:text-white hover:bg-white/15 transition-colors cursor-pointer"
                >
                  <svg
                    width="18"
                    height="18"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.75"
                    strokeLinecap="round"
                  >
                    <path d="M18 6L6 18M6 6l12 12" />
                  </svg>
                </button>
              </div>

              <p className="mt-[1.25rem] text-[0.9375rem] text-white/75 leading-relaxed">
                {project.description}
              </p>

              <div className="grid grid-cols-2 sm:grid-cols-3 gap-[1rem] border-y border-white/10 py-[1.25rem] my-[1.5rem] text-[0.8125rem]">
                <div>
                  <span className="text-[0.6875rem] uppercase tracking-wider text-white/45 block">
                    Studio
                  </span>
                  <span className="text-white font-medium mt-[0.2rem] block">
                    {project.studio}
                  </span>
                </div>
                <div>
                  <span className="text-[0.6875rem] uppercase tracking-wider text-white/45 block">
                    Architects
                  </span>
                  <span className="text-white font-medium mt-[0.2rem] block">
                    {project.architects}
                  </span>
                </div>
                <div>
                  <span className="text-[0.6875rem] uppercase tracking-wider text-white/45 block">
                    Gross Area
                  </span>
                  <span className="text-white font-medium mt-[0.2rem] block">
                    {project.area}
                  </span>
                </div>
                <div>
                  <span className="text-[0.6875rem] uppercase tracking-wider text-white/45 block">
                    Year
                  </span>
                  <span className="text-white font-medium mt-[0.2rem] block">
                    {project.year}
                  </span>
                </div>
                <div>
                  <span className="text-[0.6875rem] uppercase tracking-wider text-white/45 block">
                    Typology
                  </span>
                  <span className="text-white font-medium mt-[0.2rem] block">
                    {project.category}
                  </span>
                </div>
                <div>
                  <span className="text-[0.6875rem] uppercase tracking-wider text-white/45 block">
                    Status
                  </span>
                  <span className="text-primary font-medium mt-[0.2rem] block">
                    {project.status}
                  </span>
                </div>
              </div>

              <div>
                <span className="text-[0.6875rem] uppercase tracking-[0.2em] text-white/45 block mb-[0.6rem]">
                  Material Palette
                </span>
                <div className="flex flex-wrap gap-[0.5rem]">
                  {project.materials.map((mat) => (
                    <span
                      key={mat}
                      className="rounded-full border border-white/15 bg-white/[0.04] px-[0.75rem] py-[0.3rem] text-[0.75rem] text-white/80"
                    >
                      {mat}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-[0.75rem] pt-[0.5rem]">
              <div className="flex gap-[0.5rem]">
                <button
                  type="button"
                  onClick={() => onStep(-1)}
                  className="rounded-full border border-white/20 px-[1rem] py-[0.55rem] text-[0.75rem] uppercase tracking-wider text-white/80 hover:bg-white/10 hover:text-white transition-colors cursor-pointer"
                >
                  ← Prev
                </button>
                <button
                  type="button"
                  onClick={() => onStep(1)}
                  className="rounded-full border border-white/20 px-[1rem] py-[0.55rem] text-[0.75rem] uppercase tracking-wider text-white/80 hover:bg-white/10 hover:text-white transition-colors cursor-pointer"
                >
                  Next →
                </button>
              </div>
              <Link
                to="/commission"
                className="rounded-full bg-white px-[1.35rem] py-[0.6rem] text-[0.75rem] font-semibold uppercase tracking-widest text-black hover:bg-primary transition-colors"
              >
                Commission Similar →
              </Link>
            </div>
          </div>
        </motion.div>
      </div>
    </>
  );
}

export default function Projects() {
  const isVertical = useVerticalScreen();
  const [selectedUid, setSelectedUid] = useState(null);

  const selectedIndex = selectedUid
    ? allProjects.findIndex((p) => p.uid === selectedUid)
    : -1;
  const selectedProject = selectedIndex >= 0 ? allProjects[selectedIndex] : null;

  function stepProject(delta) {
    if (selectedIndex < 0) return;
    const nextIdx =
      (selectedIndex + delta + allProjects.length) % allProjects.length;
    setSelectedUid(allProjects[nextIdx].uid);
  }

  useEffect(() => {
    if (!selectedUid) return undefined;
    const onKeyDown = (event) => {
      if (event.key === "Escape") {
        setSelectedUid(null);
      } else if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
        const delta = event.key === "ArrowLeft" ? -1 : 1;
        setSelectedUid((current) => {
          const idx = allProjects.findIndex((p) => p.uid === current);
          if (idx < 0) return current;
          return allProjects[(idx + delta + allProjects.length) % allProjects.length].uid;
        });
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [Boolean(selectedUid)]);

  return (
    <PageTransition>
      <LayoutGroup id="projects-grid">
        <div className="pt-[6.5rem] md:pt-[9.5rem] pb-[5rem] px-[1.25rem] md:px-[2.5rem] min-h-screen">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1 }}
            className="max-w-[80rem] mx-auto"
          >
            <h1 className="text-[clamp(2.5rem,6vw,4.5rem)] font-bold tracking-tighter text-white mb-[2.5rem] md:mb-[4rem] text-center">
              Selected{" "}
              <span className="font-serif italic text-primary font-light">
                Projects
              </span>
            </h1>
            <div
              className={`grid gap-[1.25rem] md:gap-[2rem] ${
                isVertical ? "grid-cols-1" : "grid-cols-1 md:grid-cols-3"
              }`}
            >
              {allProjects.map((project) => (
                <ProjectCard
                  key={project.uid}
                  project={project}
                  onSelect={(item) => setSelectedUid(item.uid)}
                />
              ))}
            </div>
          </motion.div>
        </div>

        <AnimatePresence>
          {selectedProject && (
            <ProjectDetailWindow
              project={selectedProject}
              onClose={() => setSelectedUid(null)}
              onStep={stepProject}
            />
          )}
        </AnimatePresence>
      </LayoutGroup>
    </PageTransition>
  );
}
