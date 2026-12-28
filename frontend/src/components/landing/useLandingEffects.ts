import { useEffect, useState, type RefObject } from "react";
import { useReducedMotion } from "framer-motion";

function useMedia(query: string) {
  const [media] = useState(() => window.matchMedia(query));
  const [matches, setMatches] = useState(media.matches);
  useEffect(() => {
    const update = () => setMatches(media.matches);
    update();
    media.addEventListener("change", update);
    return () => media.removeEventListener("change", update);
  }, [media]);
  return matches;
}

export function useLandingEffects(root: RefObject<HTMLDivElement | null>) {
  const compact = useMedia("(max-width: 47.999rem), (max-width: 63.999rem) and (pointer: coarse)");
  const hasMouse = useMedia("(hover: hover) and (pointer: fine)");
  const reduced = useReducedMotion();
  const desktopMotion = !compact && hasMouse && !reduced;

  useEffect(() => {
    const page = root.current;
    if (!page || reduced || !("IntersectionObserver" in window)) return;

    // Content starts visible. A failed observer must never hide a section or anchor.
    const observer = new IntersectionObserver((entries) => {
      for (const { target, isIntersecting } of entries) {
        if (target.hasAttribute("data-reveal")) {
          if (isIntersecting) {
            target.classList.add("landing-revealed");
            observer.unobserve(target);
          }
        } else {
          target.classList.toggle("landing-in-view", isIntersecting);
        }
      }
    });
    page.querySelectorAll("[data-reveal]").forEach((element) => observer.observe(element));
    if (desktopMotion) {
      page
        .querySelectorAll(".flux-float, .flux-marquee")
        .forEach((element) => observer.observe(element));
    }
    return () => observer.disconnect();
  }, [root, compact, desktopMotion, reduced]);

  useEffect(() => {
    if (!desktopMotion) return;
    let disposed = false;
    let scroll: import("lenis").default | undefined;
    void import("lenis")
      .then(({ default: Lenis }) => {
        if (!disposed) scroll = new Lenis({ duration: 1.15, smoothWheel: true, autoRaf: true });
      })
      .catch(() => {
        // Keep native scrolling available if the optional desktop chunk is offline.
      });
    return () => {
      disposed = true;
      scroll?.destroy();
    };
  }, [desktopMotion]);

  return { compact, desktopMotion };
}
