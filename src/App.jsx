import { useEffect, useState } from "react";
import { BrowserRouter } from "react-router-dom";
import { AnimatePresence, LayoutGroup, motion } from "framer-motion";
import Lenis from "lenis";
import Navbar from "./components/Navbar.jsx";
import Footer from "./components/Footer.jsx";
import Preloader from "./components/Preloader.jsx";
import AppRoutes from "./components/AppRoutes.jsx";
import { preloadPracticeShowcase } from "./utils/preloadAssets.js";

export default function App() {
  const [loading, setLoading] = useState(true);

  useEffect(() => {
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

  // Once the initial Home page is loaded, immediately warm Practice page 3D models in background
  useEffect(() => {
    if (loading) return undefined;
    const timer = setTimeout(() => {
      preloadPracticeShowcase();
    }, 60);
    return () => clearTimeout(timer);
  }, [loading]);

  return (
    <BrowserRouter>
      <LayoutGroup>
        <div className="relative min-h-screen bg-background overflow-clip">
          <AnimatePresence>
            {loading && (
              <Preloader key="preloader" onComplete={() => setLoading(false)} />
            )}
          </AnimatePresence>

          {!loading && <Navbar />}

          {/* Mount routes immediately behind the solid Preloader so 3D WebGL shaders and images load before reveal */}
          <motion.div
            initial={false}
            animate={{ opacity: loading ? 0 : 1 }}
            transition={{ duration: 0.75, ease: "easeOut" }}
            aria-hidden={loading}
            className={loading ? "pointer-events-none select-none" : undefined}
          >
            <AppRoutes />
            <Footer />
          </motion.div>
        </div>
      </LayoutGroup>
    </BrowserRouter>
  );
}
