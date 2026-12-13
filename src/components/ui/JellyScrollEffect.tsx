"use client";

import { useEffect, useRef } from "react";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { gsap, registerGsapPlugins } from "@/lib/gsap";

export function JellyScrollEffect() {
  const progressBarRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    if (prefersReducedMotion) return;

    registerGsapPlugins();

    const isWideViewport = window.innerWidth >= 768;

    const ctx = gsap.context(() => {
      // 1. Razor-thin 2px Electric Cobalt Scroll Progress Rail (All Devices)
      if (progressBarRef.current) {
        gsap.to(progressBarRef.current, {
          scaleX: 1,
          ease: "none",
          scrollTrigger: {
            trigger: document.documentElement,
            start: "top top",
            end: "bottom bottom",
            scrub: 0.2,
          },
        });
      }

      // 2. Cinematic Depth Deck — Section Rise & Recede (Tablet & Desktop, 100% GPU-Only)
      if (!isWideViewport) return;

      const sections = gsap.utils.toArray<HTMLElement>(
        "#main-content > section, footer#contact"
      );

      sections.forEach((section, index) => {
        // Keep thin full-bleed strips (e.g., KineticMarquee) untouched
        if (section.offsetHeight < 220) return;

        gsap.set(section, {
          transformOrigin: "center center",
          force3D: true,
        });

        // Incoming rise-into-focus (sections below Hero)
        if (index > 0) {
          gsap.fromTo(
            section,
            {
              scale: 0.94,
              y: 44,
              opacity: 0.42,
            },
            {
              scale: 1,
              y: 0,
              opacity: 1,
              ease: "none",
              scrollTrigger: {
                trigger: section,
                start: "top 98%",
                end: "top 58%",
                scrub: 0.55,
              },
            }
          );
        }

        // Outgoing cinematic recede (all sections except footer)
        const isFooter = section.tagName.toLowerCase() === "footer";
        if (!isFooter) {
          gsap.fromTo(
            section,
            {
              scale: 1,
              y: 0,
              opacity: 1,
            },
            {
              scale: 0.945,
              y: 26,
              opacity: 0.38,
              ease: "none",
              immediateRender: false,
              scrollTrigger: {
                trigger: section,
                start: "bottom 42%",
                end: "bottom 4%",
                scrub: 0.55,
              },
            }
          );
        }
      });
    });

    const refreshTimer = window.setTimeout(() => ScrollTrigger.refresh(), 400);

    return () => {
      window.clearTimeout(refreshTimer);
      ctx.revert();
    };
  }, []);

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-x-0 top-0 z-[70] h-[2px] bg-transparent"
    >
      <div
        ref={progressBarRef}
        className="h-full w-full origin-left scale-x-0 bg-gradient-to-r from-[#2563EB] via-[#3B82F6] to-[#8BB8FF] shadow-[0_0_10px_rgba(59,130,246,0.85)] will-change-transform"
      />
    </div>
  );
}
