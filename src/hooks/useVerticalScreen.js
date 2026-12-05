import { useEffect, useState } from "react";

const PORTRAIT_QUERY = "(orientation: portrait)";

function checkIsVertical() {
  if (typeof window === "undefined") return false;
  return window.matchMedia(PORTRAIT_QUERY).matches;
}

/**
 * Returns true only on vertical/portrait screens (height > width) so the
 * mobile-specific layout opens strictly in vertical orientation.
 */
export default function useVerticalScreen() {
  const [isVertical, setIsVertical] = useState(checkIsVertical);

  useEffect(() => {
    const media = window.matchMedia(PORTRAIT_QUERY);
    const update = () => setIsVertical(media.matches);

    update();
    media.addEventListener("change", update);
    window.addEventListener("resize", update);

    return () => {
      media.removeEventListener("change", update);
      window.removeEventListener("resize", update);
    };
  }, []);

  return isVertical;
}
