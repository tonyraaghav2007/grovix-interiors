import { useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import useVerticalScreen from "../hooks/useVerticalScreen.js";

const links = [
  { to: "/", label: "MAIN", activeWeight: "font-semibold" },
  { to: "/about", label: "PRACTICE", activeWeight: "font-medium" },
  { to: "/projects", label: "PROJECTS", activeWeight: "font-medium" },
  { to: "/publications", label: "PUBLICATIONS", activeWeight: "font-medium" },
  { to: "/cost", label: "FEES", activeWeight: "font-medium" },
];

function BrandMark({ compact = false }) {
  return (
    <Link to="/" className="shrink-0">
      <div className="flex items-center gap-[0.65rem]">
        <motion.div
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.45, duration: 0.45, ease: "easeOut" }}
          className="grid grid-cols-3 grid-rows-3 gap-[2px] w-[1.35rem] h-[1.35rem]"
        >
          {Array.from({ length: 9 }, (_, index) => (
            <div key={index} className="bg-white rounded-[2px] w-full h-full" />
          ))}
        </motion.div>
        <motion.span
          layoutId="main-logo"
          transition={{
            layout: { duration: 0.85, ease: [0.22, 1, 0.36, 1] },
          }}
          className={`text-white font-bold tracking-widest leading-none inline-block ${
            compact ? "text-[1rem]" : "text-[1.125rem]"
          }`}
        >
          GROVIX
          <br />
          <span className="text-[10px] font-normal tracking-normal text-white/70 block">
            architecture
          </span>
        </motion.span>
      </div>
    </Link>
  );
}

export default function Navbar() {
  const { pathname } = useLocation();
  const isVertical = useVerticalScreen();
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    setMenuOpen(false);
  }, [pathname, isVertical]);

  useEffect(() => {
    if (!menuOpen) return undefined;
    const onKeyDown = (event) => {
      if (event.key === "Escape") setMenuOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [menuOpen]);

  if (isVertical) {
    return (
      <>
        <nav className="fixed top-0 left-0 w-full z-[100] px-[1.25rem] py-[0.875rem] flex items-center justify-between bg-gradient-to-b from-black/85 via-black/45 to-transparent">
          <BrandMark compact />
          <div className="flex items-center gap-[0.65rem]">
            <Link
              to="/commission"
              className={`rounded-full px-[0.875rem] py-[0.45rem] text-[11px] font-semibold uppercase tracking-wider border transition-colors ${
                pathname === "/commission"
                  ? "bg-primary text-black border-primary"
                  : "border-white/30 text-white bg-black/40 backdrop-blur-md"
              }`}
            >
              Commission
            </Link>
            <button
              type="button"
              onClick={() => setMenuOpen((open) => !open)}
              aria-label="Toggle navigation menu"
              aria-expanded={menuOpen}
              className="w-[42px] h-[42px] rounded-full glass flex items-center justify-center text-white"
            >
              {menuOpen ? (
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
              ) : (
                <svg
                  width="18"
                  height="18"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.75"
                  strokeLinecap="round"
                >
                  <path d="M4 7h16M4 12h16M4 17h16" />
                </svg>
              )}
            </button>
          </div>
        </nav>

        <AnimatePresence>
          {menuOpen && (
            <motion.div
              initial={{ opacity: 0, y: -12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.25, ease: "easeOut" }}
              className="fixed inset-0 z-[95] bg-[#0a0a0a]/95 backdrop-blur-xl pt-[6rem] pb-[2.5rem] px-[1.5rem] flex flex-col justify-between overflow-y-auto"
            >
              <div className="flex flex-col gap-[0.75rem]">
                {links.map((link) => {
                  const active = pathname === link.to;
                  return (
                    <Link
                      key={link.to}
                      to={link.to}
                      onClick={() => setMenuOpen(false)}
                      className={`py-[0.875rem] px-[1.25rem] rounded-2xl text-[1.25rem] font-semibold tracking-wider transition-colors ${
                        active
                          ? "bg-white text-black"
                          : "text-white/85 border border-white/10 hover:bg-white/5"
                      }`}
                    >
                      {link.label}
                    </Link>
                  );
                })}
                <Link
                  to="/commission"
                  onClick={() => setMenuOpen(false)}
                  className="mt-[0.5rem] py-[1rem] px-[1.25rem] rounded-2xl bg-primary text-black text-[1rem] font-semibold uppercase tracking-widest flex items-center justify-between"
                >
                  <span>Commission a Project</span>
                  <span>→</span>
                </Link>
              </div>

              <div className="border-t border-white/10 pt-[1.25rem] text-[0.8125rem] text-white/55 space-y-[0.35rem]">
                <p className="text-white/80 font-medium">
                  studio@grovixarchitecture.com
                </p>
                <p>Zermatt · Kyoto · Aspen</p>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </>
    );
  }

  return (
    <nav className="fixed top-0 left-0 w-full z-[100] px-[1.25rem] lg:px-[2rem] py-[1.125rem] lg:py-[1.5rem] flex justify-between items-center gap-[1rem]">
      <motion.div
        initial={{ y: -16, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ delay: 0.3, duration: 0.6, ease: "easeOut" }}
        className="flex flex-wrap gap-[0.4rem] xl:gap-[0.85rem]"
      >
        {links.map((link) => {
          const active = pathname === link.to;
          return (
            <Link
              key={link.to}
              to={link.to}
              className={`px-[0.85rem] xl:px-[1.35rem] py-[0.45rem] rounded-full whitespace-nowrap ${
                active
                  ? "bg-white text-black"
                  : "border border-white/30 text-white hover:bg-white/10"
              } ${link.activeWeight} text-[11px] xl:text-[0.75rem] tracking-wider backdrop-blur-md transition-all hover:scale-105 inline-block`}
            >
              {link.label}
            </Link>
          );
        })}
      </motion.div>

      <BrandMark />

      <motion.div
        initial={{ y: -16, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ delay: 0.3, duration: 0.6, ease: "easeOut" }}
        className="flex gap-[1rem] xl:gap-[1.5rem] items-center shrink-0"
      >
        <a
          href="#footer"
          className="text-white/80 hover:text-white text-[11px] xl:text-[0.75rem] tracking-wider font-medium uppercase transition-colors whitespace-nowrap"
        >
          Contacts
        </a>
        <Link
          to="/commission"
          className={`flex items-center gap-[0.5rem] text-[11px] xl:text-[0.75rem] tracking-wider font-medium uppercase transition-colors whitespace-nowrap ${
            pathname === "/commission"
              ? "text-primary"
              : "text-white/80 hover:text-white"
          }`}
        >
          Commission a Project
          <svg
            width="20"
            height="20"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.25"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M5 12h14M12 5l7 7-7 7" />
          </svg>
        </Link>
      </motion.div>
    </nav>
  );
}
