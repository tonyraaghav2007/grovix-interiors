import { useEffect } from "react";
import { Route, Routes, useLocation } from "react-router-dom";
import { AnimatePresence } from "framer-motion";
import Home from "../pages/Home.jsx";
import About from "../pages/About.jsx";
import Projects from "../pages/Projects.jsx";
import Commission from "../pages/Commission.jsx";
import PlaceholderPage from "../pages/PlaceholderPage.jsx";

export default function AppRoutes() {
  const location = useLocation();

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [location.pathname]);

  return (
    <AnimatePresence mode="wait">
      <Routes location={location} key={location.pathname}>
        <Route path="/" element={<Home />} />
        <Route path="/about" element={<About />} />
        <Route path="/projects" element={<Projects />} />
        <Route
          path="/publications"
          element={<PlaceholderPage title="Publications" />}
        />
        <Route path="/cost" element={<PlaceholderPage title="Design Fees" />} />
        <Route path="/commission" element={<Commission />} />
      </Routes>
    </AnimatePresence>
  );
}
