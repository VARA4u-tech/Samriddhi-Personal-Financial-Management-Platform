import { useEffect } from "react";

// A software keyboard can shrink or pan the visible area without resizing the
// layout viewport. Only fixed dialogs need these overrides. Leave pinch zoom alone.
export function useVisualViewport() {
  useEffect(() => {
    const viewport = window.visualViewport;
    if (!viewport) return;

    const style = document.documentElement.style;
    const clear = () => {
      style.removeProperty("--visible-height");
      style.removeProperty("--visible-top");
    };
    const sync = () => {
      if (viewport.scale !== 1 || viewport.height <= 0 || viewport.height >= window.innerHeight) {
        clear();
        return;
      }
      style.setProperty("--visible-height", viewport.height + "px");
      style.setProperty("--visible-top", Math.max(0, viewport.offsetTop) + "px");
    };

    sync();
    viewport.addEventListener("resize", sync);
    viewport.addEventListener("scroll", sync);
    window.addEventListener("resize", sync);
    return () => {
      viewport.removeEventListener("resize", sync);
      viewport.removeEventListener("scroll", sync);
      window.removeEventListener("resize", sync);
      clear();
    };
  }, []);
}
