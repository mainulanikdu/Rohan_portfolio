"use client";

import { useEffect } from "react";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { gsap, registerGsapPlugins } from "@/lib/gsap";

export function JellyScrollEffect() {
  useEffect(() => {
    const isDesktop =
      window.matchMedia("(pointer: fine)").matches && window.innerWidth >= 1024;
    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    if (!isDesktop || prefersReducedMotion) return;

    registerGsapPlugins();

    const targets = gsap.utils.toArray<HTMLElement>(
      "#main-content > section, footer#contact"
    );

    if (!targets.length) return;

    gsap.set(targets, { transformOrigin: "center center", force3D: true });

    const setScaleY = gsap.quickSetter(targets, "scaleY");
    const setY = gsap.quickSetter(targets, "y", "px");

    const proxy = { stretch: 0, y: 0 };
    const clampStretch = gsap.utils.clamp(0, 0.048);
    const clampY = gsap.utils.clamp(-20, 20);

    const trigger = ScrollTrigger.create({
      onUpdate: (self) => {
        const velocity = self.getVelocity();
        const targetStretch = clampStretch(Math.abs(velocity) / 36000);
        const targetY = clampY(velocity / 120);

        if (targetStretch > 0.004 && targetStretch > Math.abs(proxy.stretch)) {
          proxy.stretch = targetStretch;
          proxy.y = targetY;

          gsap.to(proxy, {
            stretch: 0,
            y: 0,
            duration: 0.95,
            ease: "elastic.out(0.9, 0.55)",
            overwrite: true,
            onUpdate: () => {
              setScaleY(1 + proxy.stretch);
              setY(proxy.y);
            },
          });
        }
      },
    });

    return () => {
      trigger.kill();
      gsap.killTweensOf(proxy);
      gsap.set(targets, { clearProps: "scaleY,y,transformOrigin" });
    };
  }, []);

  return null;
}
