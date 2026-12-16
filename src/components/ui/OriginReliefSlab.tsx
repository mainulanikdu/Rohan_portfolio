"use client";

import React, { useEffect, useRef } from "react";
import { Compass } from "lucide-react";
import { gsap } from "@/lib/gsap";

export type OriginCity = "jhalakathi" | "barisal" | "dhaka";

interface CityNode {
  id: OriginCity;
  label: string;
  coords: string;
  milestone: string;
  year: string;
  leftPct: number;
  topPct: number;
  svgX: number;
  svgY: number;
  progress: number;
}

const CITY_NODES: readonly CityNode[] = [
  {
    id: "jhalakathi",
    label: "JHALAKATHI",
    coords: "22.64°N · 90.20°E",
    milestone: "2014 · Foundation",
    year: "2014",
    leftPct: 20,
    topPct: 74,
    svgX: 96,
    svgY: 192,
    progress: 0.08,
  },
  {
    id: "barisal",
    label: "BARISAL",
    coords: "22.70°N · 90.35°E",
    milestone: "2016 · HSC",
    year: "2016",
    leftPct: 48,
    topPct: 60,
    svgX: 230,
    svgY: 156,
    progress: 0.48,
  },
  {
    id: "dhaka",
    label: "DHAKA",
    coords: "23.81°N · 90.41°E",
    milestone: "University of Dhaka · BA & MA",
    year: "2021–22",
    leftPct: 79,
    topPct: 28,
    svgX: 379,
    svgY: 73,
    progress: 1,
  },
] as const;

const ROUTE_PATH =
  "M 96 192 C 146 184, 186 172, 230 156 C 288 134, 336 106, 379 73";

interface OriginReliefSlabProps {
  activeCity: OriginCity;
  onSelectCity: (city: OriginCity) => void;
}

export function OriginReliefSlab({
  activeCity,
  onSelectCity,
}: OriginReliefSlabProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const tiltRef = useRef<HTMLDivElement | null>(null);
  const shadowRef = useRef<HTMLDivElement | null>(null);
  const sheenRef = useRef<HTMLDivElement | null>(null);
  const activeArcRef = useRef<SVGPathElement | null>(null);
  const pulseDotRef = useRef<SVGCircleElement | null>(null);
  const hudReadoutRef = useRef<HTMLDivElement | null>(null);

  const activeNode =
    CITY_NODES.find((c) => c.id === activeCity) ?? CITY_NODES[2];

  // Cursor-tracking 3D tilt (±9deg) + specular cobalt/cream rim sheen (pointer: fine only)
  useEffect(() => {
    const containerEl = containerRef.current;
    const tiltEl = tiltRef.current;
    const shadowEl = shadowRef.current;
    if (!containerEl || !tiltEl) return;

    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    const supportsFinePointer = window.matchMedia("(pointer: fine)").matches;

    if (prefersReducedMotion || !supportsFinePointer) return;

    const quickRotX = gsap.quickTo(tiltEl, "rotationX", {
      duration: 0.45,
      ease: "power3.out",
    });
    const quickRotY = gsap.quickTo(tiltEl, "rotationY", {
      duration: 0.45,
      ease: "power3.out",
    });
    const quickShadowX = shadowEl
      ? gsap.quickTo(shadowEl, "x", { duration: 0.45, ease: "power3.out" })
      : null;
    const quickShadowY = shadowEl
      ? gsap.quickTo(shadowEl, "y", { duration: 0.45, ease: "power3.out" })
      : null;

    const onPointerMove = (e: PointerEvent) => {
      const rect = containerEl.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      const px = (e.clientX - rect.left) / rect.width;
      const py = (e.clientY - rect.top) / rect.height;
      const nx = (px - 0.5) * 2;
      const ny = (py - 0.5) * 2;

      quickRotY(nx * 9);
      quickRotX(-ny * 9);
      quickShadowX?.(-nx * 14);
      quickShadowY?.(-ny * 10 + 14);

      if (sheenRef.current) {
        sheenRef.current.style.background = `radial-gradient(circle 220px at ${(px * 100).toFixed(1)}% ${(py * 100).toFixed(1)}%, rgba(139,184,255,0.24) 0%, rgba(237,227,210,0.12) 32%, transparent 72%)`;
        sheenRef.current.style.opacity = "1";
      }
    };

    const onPointerLeave = () => {
      quickRotX(0);
      quickRotY(0);
      quickShadowX?.(0);
      quickShadowY?.(12);
      if (sheenRef.current) {
        sheenRef.current.style.opacity = "0";
      }
    };

    containerEl.addEventListener("pointermove", onPointerMove, {
      passive: true,
    });
    containerEl.addEventListener("pointerleave", onPointerLeave);

    return () => {
      containerEl.removeEventListener("pointermove", onPointerMove);
      containerEl.removeEventListener("pointerleave", onPointerLeave);
      gsap.set([tiltEl, shadowEl].filter(Boolean), { clearProps: "transform" });
    };
  }, []);

  // Continuous glowing light-pulse traveling smoothly along the Origin -> Capital arc
  useEffect(() => {
    const pathEl = activeArcRef.current;
    const dotEl = pulseDotRef.current;
    if (!pathEl || !dotEl) return;

    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    if (prefersReducedMotion) return;

    const totalLen = pathEl.getTotalLength();
    const proxy = { t: 0 };

    const tween = gsap.to(proxy, {
      t: 1,
      duration: 3.6,
      repeat: -1,
      ease: "power1.inOut",
      onUpdate: () => {
        const pt = pathEl.getPointAtLength(proxy.t * totalLen);
        dotEl.setAttribute("cx", pt.x.toFixed(1));
        dotEl.setAttribute("cy", pt.y.toFixed(1));
      },
    });

    return () => {
      tween.kill();
    };
  }, []);

  // Smoothly animate active arc progress & HUD readout transition on city change
  useEffect(() => {
    const pathEl = activeArcRef.current;
    const hudEl = hudReadoutRef.current;

    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    if (pathEl) {
      const totalLen = pathEl.getTotalLength();
      const targetOffset = totalLen * (1 - activeNode.progress);
      gsap.to(pathEl, {
        strokeDasharray: totalLen,
        strokeDashoffset: targetOffset,
        duration: prefersReducedMotion ? 0 : 0.72,
        ease: "power3.out",
        overwrite: "auto",
      });
    }

    if (hudEl && !prefersReducedMotion) {
      gsap.fromTo(
        hudEl,
        { y: 6, opacity: 0.4 },
        {
          y: 0,
          opacity: 1,
          duration: 0.35,
          ease: "power2.out",
          clearProps: "transform,opacity",
        }
      );
    }
  }, [activeNode]);

  return (
    <div
      ref={containerRef}
      data-reveal-item
      className="relative mt-6 w-full select-none"
      style={{ perspective: "1200px" }}
    >
      {/* Dynamic Floating Floor Cast Shadow */}
      <div
        ref={shadowRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-4 bottom-0 h-[72%] rounded-[14px] opacity-65 blur-2xl will-change-transform"
        style={{
          transform: "translate3d(0, 12px, 0)",
          background:
            "radial-gradient(ellipse at center, rgba(59,130,246,0.28) 0%, rgba(2,6,23,0.92) 66%, transparent 100%)",
        }}
      />

      {/* 3D Machined Obsidian Glass Plaque */}
      <div
        ref={tiltRef}
        className="relative h-[252px] w-full will-change-transform sm:h-[268px]"
        style={{ transformStyle: "preserve-3d" }}
      >
        {/* Physical Machined Bevel Slab Backing Edge */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 rounded-[8px] border border-[#3B82F6]/30 bg-[#080C17]"
          style={{ transform: "translateZ(-4px)" }}
        />

        {/* ========== LAYER 0 (translateZ 0px): Obsidian Glass Base + Topographic Contours ========== */}
        <div
          className="absolute inset-0 overflow-hidden rounded-[8px] border border-[rgba(237,227,210,0.14)] bg-gradient-to-br from-[#111A2E] via-[#0E1525] to-[#0B0F19] shadow-[inset_0_1px_0_rgba(237,227,210,0.15),inset_0_-1px_0_rgba(59,130,246,0.22)]"
          style={{ transform: "translateZ(0px)" }}
        >
          {/* Hairline Coordinate Grid */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 opacity-[0.22]"
            style={{
              backgroundImage:
                "linear-gradient(to right, rgba(30,41,59,0.75) 1px, transparent 1px), linear-gradient(to bottom, rgba(30,41,59,0.75) 1px, transparent 1px)",
              backgroundSize: "28px 28px",
            }}
          />

          {/* Finely Engraved Topographic Contour Rings */}
          <svg
            viewBox="0 0 480 260"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 h-full w-full"
          >
            {/* Dhaka Plateau Contours */}
            <ellipse cx="379" cy="73" rx="92" ry="54" stroke="#3B82F6" strokeOpacity="0.16" />
            <ellipse cx="379" cy="73" rx="64" ry="37" stroke="#8BB8FF" strokeOpacity="0.18" strokeDasharray="3 4" />
            <ellipse cx="379" cy="73" rx="36" ry="21" stroke="#3B82F6" strokeOpacity="0.28" />

            {/* Barisal Basin Contours */}
            <ellipse cx="230" cy="156" rx="76" ry="42" stroke="#1E293B" strokeOpacity="0.85" />
            <ellipse cx="230" cy="156" rx="46" ry="26" stroke="#3B82F6" strokeOpacity="0.18" />

            {/* Jhalakathi Delta Contours */}
            <ellipse cx="96" cy="192" rx="70" ry="38" stroke="#1E293B" strokeOpacity="0.9" />
            <ellipse cx="96" cy="192" rx="40" ry="22" stroke="#3B82F6" strokeOpacity="0.22" strokeDasharray="2 4" />

            {/* Subtle Regional Elevation Drift Lines */}
            <path d="M0 220 Q120 205 240 182 T480 120" stroke="#1E293B" strokeOpacity="0.65" />
            <path d="M0 164 Q140 146 280 110 T480 34" stroke="#1E293B" strokeOpacity="0.45" />
          </svg>

          {/* Corner Precision Registration Crosshairs */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-2.5 flex flex-col justify-between font-mono text-[8px] leading-none text-[#8BB8FF]/40"
          >
            <div className="flex justify-between">
              <span>+</span>
              <span>+</span>
            </div>
            <div className="flex justify-between">
              <span>+</span>
              <span>+</span>
            </div>
          </div>

          {/* Cursor-Tracking Electric Cobalt + Warm Cream Specular Rim Sheen */}
          <div
            ref={sheenRef}
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 opacity-0 mix-blend-screen transition-opacity duration-300"
          />
        </div>

        {/* ========== LAYER 1 (translateZ 18px): Elevated Luminous Trajectory Arc ========== */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{ transform: "translateZ(18px)" }}
        >
          <svg
            viewBox="0 0 480 260"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            className="h-full w-full"
          >
            <defs>
              <filter id="origin-arc-glow" x="-15%" y="-25%" width="130%" height="150%">
                <feGaussianBlur stdDeviation="3.2" result="blur" />
                <feMerge>
                  <feMergeNode in="blur" />
                  <feMergeNode in="SourceGraphic" />
                </feMerge>
              </filter>
            </defs>

            {/* Grounded Shadow Arc */}
            <path
              d={ROUTE_PATH}
              transform="translate(0, 6)"
              stroke="#020617"
              strokeOpacity="0.7"
              strokeWidth="4"
            />

            {/* Full Dashed Blueprint Route */}
            <path
              d={ROUTE_PATH}
              stroke="#334155"
              strokeWidth="1.5"
              strokeDasharray="4 5"
            />

            {/* Illuminated Active Electric Cobalt Trajectory */}
            <path
              ref={activeArcRef}
              d={ROUTE_PATH}
              stroke="#3B82F6"
              strokeWidth="2.4"
              strokeLinecap="round"
              filter="url(#origin-arc-glow)"
            />

            {/* Animated Traveling Light Pulse */}
            <circle
              ref={pulseDotRef}
              cx="96"
              cy="192"
              r="3.2"
              fill="#EDE3D2"
              filter="url(#origin-arc-glow)"
            />
          </svg>
        </div>

        {/* ========== LAYER 2 (translateZ 34px): Physically Raised 3D City Beacon Pins ========== */}
        <div
          className="absolute inset-0"
          style={{ transform: "translateZ(34px)", transformStyle: "preserve-3d" }}
        >
          {CITY_NODES.map((city) => {
            const isActive = city.id === activeCity;
            return (
              <button
                key={city.id}
                type="button"
                onClick={() => onSelectCity(city.id)}
                onMouseEnter={() => onSelectCity(city.id)}
                aria-pressed={isActive}
                aria-label={`Focus ${city.label} (${city.milestone})`}
                className="group/pin absolute -translate-x-1/2 -translate-y-1/2 cursor-pointer p-2 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#3B82F6]"
                style={{
                  left: `${city.leftPct}%`,
                  top: `${city.topPct}%`,
                  transformStyle: "preserve-3d",
                }}
              >
                {/* Grounded Cast Shadow on Layer 0 */}
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute top-1/2 left-1/2 h-4 w-5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#020617]/80 blur-[3px]"
                  style={{ transform: "translateZ(-28px) translateY(6px)" }}
                />

                {/* Pulsing Concentric Radar Halo on Active City */}
                {isActive && (
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute top-1/2 left-1/2 h-9 w-9 -translate-x-1/2 -translate-y-1/2 animate-ping rounded-full bg-[#3B82F6]/30 motion-reduce:animate-none"
                  />
                )}

                {/* Machined Beacon Core */}
                <span
                  className={`relative flex h-4 w-4 items-center justify-center rounded-full border transition-all duration-300 ${
                    isActive
                      ? "scale-110 border-[#EDE3D2] bg-[#3B82F6] shadow-[0_0_16px_rgba(59,130,246,0.95)]"
                      : "border-[#3B82F6]/60 bg-[#0E1525] group-hover/pin:border-[#8BB8FF] group-hover/pin:bg-[#1D4ED8]/40"
                  }`}
                >
                  <span
                    className={`h-1.5 w-1.5 rounded-full ${
                      isActive ? "bg-[#EDE3D2]" : "bg-[#8BB8FF]"
                    }`}
                  />
                </span>

                {/* Crisp City Tag */}
                <span
                  className={`pointer-events-none absolute left-1/2 mt-1.5 -translate-x-1/2 whitespace-nowrap font-mono text-[8.5px] font-bold tracking-[0.14em] uppercase transition-colors ${
                    isActive
                      ? "text-[#EDE3D2]"
                      : "text-[#B8B2A6]/80 group-hover/pin:text-[#EDE3D2]"
                  }`}
                >
                  {city.label}
                </span>
              </button>
            );
          })}
        </div>

        {/* ========== LAYER 3 (translateZ 48px): Floating Frosted-Glass Telemetry HUD ========== */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-3 left-3 z-20 flex items-center gap-2 rounded-[4px] border border-[rgba(59,130,246,0.35)] bg-[#0E1525]/88 px-2.5 py-1.5 shadow-[0_14px_28px_-10px_rgba(2,6,23,0.9)] backdrop-blur-md"
          style={{ transform: "translateZ(48px)" }}
        >
          <Compass className="h-3 w-3 text-[#8BB8FF]" />
          <span className="font-mono text-[8.5px] font-bold tracking-[0.16em] text-[#EDE3D2] uppercase">
            ORIGIN → CAPITAL <span className="text-[#3B82F6]">·</span> 196 KM NORTH
          </span>
        </div>

        <div
          ref={hudReadoutRef}
          className="pointer-events-none absolute right-3 bottom-3 z-20 rounded-[4px] border border-[rgba(237,227,210,0.14)] bg-[#0B0F19]/90 px-3 py-2 text-right shadow-[0_14px_28px_-10px_rgba(2,6,23,0.92)] backdrop-blur-md"
          style={{ transform: "translateZ(48px)" }}
        >
          <span className="block font-mono text-[8.5px] font-bold tracking-[0.16em] text-[#8BB8FF] uppercase">
            {activeNode.coords}
          </span>
          <span className="mt-0.5 block text-[10.5px] font-semibold tracking-[0.04em] text-[#EDE3D2]">
            {activeNode.milestone}
          </span>
        </div>
      </div>
    </div>
  );
}
