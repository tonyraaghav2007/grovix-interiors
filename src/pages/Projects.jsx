import { motion } from "framer-motion";
import PageTransition from "../components/PageTransition.jsx";
import ProjectCard from "../components/ProjectCard.jsx";
import { featuredWorks, heroProjects } from "../data/projects.js";
import useVerticalScreen from "../hooks/useVerticalScreen.js";

const allProjects = [...heroProjects, ...featuredWorks];

export default function Projects() {
  const isVertical = useVerticalScreen();
  return (
    <PageTransition>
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
            style={{ perspective: "1500px" }}
          >
            {allProjects.map((project) => (
              <ProjectCard
                key={`${project.title}-${project.id}`}
                project={project}
              />
            ))}
          </div>
        </motion.div>
      </div>
    </PageTransition>
  );
}
