import PageTransition from "../components/PageTransition.jsx";
import Hero from "../components/Hero.jsx";
import Philosophy from "../components/Philosophy.jsx";
import FeaturedEstates from "../components/FeaturedEstates.jsx";

export default function Home() {
  return (
    <PageTransition>
      <Hero />
      <Philosophy />
      <FeaturedEstates />
    </PageTransition>
  );
}
