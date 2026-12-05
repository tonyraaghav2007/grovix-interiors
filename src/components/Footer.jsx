export default function Footer() {
  return (
    <footer
      id="footer"
      className="bg-[#0a0a0a] text-white pt-[4.5rem] md:pt-[6rem] pb-[2.5rem] px-[1.25rem] md:px-[2.5rem] border-t border-white/10 relative z-20"
    >
      <div className="max-w-[80rem] mx-auto grid grid-cols-1 md:grid-cols-4 gap-[2.5rem] md:gap-[3rem] mb-[3rem] md:mb-[4rem]">
        <div className="col-span-1 md:col-span-2">
          <h2 className="text-3xl font-bold tracking-widest mb-4">
            GROVIX{" "}
            <span className="font-light italic text-white/50">architecture</span>
          </h2>
          <p className="text-white/50 text-sm leading-relaxed max-w-sm">
            Pioneering the intersection of raw topography, structural clarity,
            and sustainable form. We craft spatial environments, not just
            buildings.
          </p>
        </div>
        <div>
          <h4 className="text-white font-semibold tracking-wider mb-6 text-sm">
            STUDIOS
          </h4>
          <ul className="text-white/50 space-y-3 text-sm">
            <li>Zermatt, Switzerland</li>
            <li>Kyoto, Japan</li>
            <li>Aspen, Colorado</li>
          </ul>
        </div>
        <div>
          <h4 className="text-white font-semibold tracking-wider mb-6 text-sm">
            CONTACT
          </h4>
          <ul className="text-white/50 space-y-3 text-sm">
            <li>studio@grovixarchitecture.com</li>
            <li>+41 44 668 18 00</li>
            <li className="pt-4 flex gap-4 text-white">
              <a href="#" className="hover:text-white/70 transition-colors">
                IG
              </a>
              <a href="#" className="hover:text-white/70 transition-colors">
                X
              </a>
              <a href="#" className="hover:text-white/70 transition-colors">
                IN
              </a>
            </li>
          </ul>
        </div>
      </div>
      <div className="max-w-7xl mx-auto border-t border-white/10 pt-8 flex flex-col md:flex-row justify-between items-center text-xs text-white/30 font-medium tracking-wide uppercase">
        <p>© 2026 Grovix Architecture. All rights reserved.</p>
        <div className="flex gap-6 mt-4 md:mt-0">
          <a href="#" className="hover:text-white transition-colors">
            Privacy Policy
          </a>
          <a href="#" className="hover:text-white transition-colors">
            Terms of Service
          </a>
        </div>
      </div>
    </footer>
  );
}
