"use client";

import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useEffect, useRef } from "react";

gsap.registerPlugin(ScrollTrigger);

export function LandingMotion({ children }: { readonly children: React.ReactNode }) {
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced || !rootRef.current) return;

    const ctx = gsap.context(() => {
      // Orchestrated one-shot hero entrance
      gsap.from("[data-hero-enter]", {
        y: 16,
        opacity: 0,
        duration: 0.55,
        stagger: 0.085,
        ease: "power3.out",
        clearProps: "transform,opacity",
      });

      // Scroll-scrubbed reading hairline pinned under top nav
      gsap.to("[data-scroll-progress]", {
        scaleX: 1,
        ease: "none",
        scrollTrigger: {
          trigger: rootRef.current,
          start: "top top",
          end: "bottom bottom",
          scrub: 0.2,
        },
      });

      // Traveling signal pulse along Find -> Call -> Learn rail
      gsap.fromTo(
        "[data-rail-pulse]",
        { xPercent: -100, opacity: 0.25 },
        {
          xPercent: 400,
          opacity: 1,
          duration: 3.1,
          ease: "none",
          repeat: -1,
        }
      );

      // Single dealt scroll moment: Quirk-loop diff reveal
      gsap.from("[data-quirk-step]", {
        y: 12,
        opacity: 0,
        duration: 0.42,
        stagger: 0.1,
        ease: "power2.out",
        clearProps: "transform,opacity",
        scrollTrigger: {
          trigger: "#quirk-loop",
          start: "top 80%",
          once: true,
        },
      });
    }, rootRef);

    return () => ctx.revert();
  }, []);

  return <div ref={rootRef}>{children}</div>;
}
