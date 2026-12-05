import { useEffect, useState } from "react";
import { BrowserRouter } from "react-router-dom";
import { AnimatePresence, LayoutGroup, motion } from "framer-motion";
import Lenis from "lenis";
import Navbar from "./components/Navbar.jsx";
import Footer from "./components/Footer.jsx";
import Preloader from "./components/Preloader.jsx";
import AppRoutes from "./components/AppRoutes.jsx";
import { featuredWorks, heroProjects } from "./data/projects.js";

export default function App() {
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    [...heroProjects, ...featuredWorks].forEach((item) => {
      const img = new Image();
      img.src = item.image;
    });

    const lenis = new Lenis({
      duration: 1.2,
      easing: (t) => Math.min(1, 1.001 - 2 ** (-10 * t)),
    });

    let frame = 0;
    function raf(time) {
      lenis.raf(time);
      frame = requestAnimationFrame(raf);
    }
    frame = requestAnimationFrame(raf);

    return () => {
      cancelAnimationFrame(frame);
      lenis.destroy();
    };
  }, []);

  return (
    <BrowserRouter>
      <LayoutGroup>
        <div className="relative min-h-screen bg-background overflow-clip">
          <AnimatePresence>
            {loading && (
              <Preloader key="preloader" onComplete={() => setLoading(false)} />
            )}
          </AnimatePresence>

          {!loading && (
            <>
              <Navbar />
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.85, ease: "easeOut" }}
              >
                <AppRoutes />
                <Footer />
              </motion.div>
            </>
          )}
        </div>
      </LayoutGroup>
    </BrowserRouter>
  );
}
