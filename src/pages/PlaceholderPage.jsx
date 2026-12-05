import PageTransition from "../components/PageTransition.jsx";

export default function PlaceholderPage({ title }) {
  return (
    <PageTransition>
      <div className="pt-[6.5rem] pb-[4.5rem] px-[1.25rem] md:px-[2.5rem] min-h-screen flex flex-col items-center justify-center">
        <h1 className="text-[clamp(2.5rem,6vw,4.5rem)] font-bold tracking-tighter text-white mb-[1.25rem] text-center">
          {title}
        </h1>
        <p className="text-white/50 tracking-widest uppercase text-sm">
          Coming Soon
        </p>
      </div>
    </PageTransition>
  );
}
