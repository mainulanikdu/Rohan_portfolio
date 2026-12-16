"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { RotateCw } from "lucide-react";
import { portfolioData } from "@/data/portfolio";
import { gsap } from "@/lib/gsap";
import { generateQrSvgData } from "@/lib/qr";

export function ExecutiveKeycard() {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const tiltRef = useRef<HTMLDivElement | null>(null);
  const flipRef = useRef<HTMLDivElement | null>(null);
  const glareFrontRef = useRef<HTMLDivElement | null>(null);
  const glareBackRef = useRef<HTMLDivElement | null>(null);
  const flipTlRef = useRef<gsap.core.Timeline | null>(null);

  const [isFlipped, setIsFlipped] = useState(false);

  const qr = useMemo(
    () => generateQrSvgData(portfolioData.contact.whatsappUrl),
    []
  );

  // Desktop-only 3D tilt & Electric Cobalt foil glare via gsap.quickTo
  useEffect(() => {
    const containerEl = containerRef.current;
    const tiltEl = tiltRef.current;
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

    const updateGlare = (xPct: number, yPct: number, opacity: number) => {
      const bg = `radial-gradient(circle 190px at ${xPct.toFixed(1)}% ${yPct.toFixed(1)}%, rgba(96,165,250,0.28) 0%, rgba(59,130,246,0.12) 42%, transparent 75%)`;
      if (glareFrontRef.current) {
        glareFrontRef.current.style.background = bg;
        glareFrontRef.current.style.opacity = String(opacity);
      }
      if (glareBackRef.current) {
        glareBackRef.current.style.background = bg;
        glareBackRef.current.style.opacity = String(opacity);
      }
    };

    const onPointerMove = (e: PointerEvent) => {
      const rect = containerEl.getBoundingClientRect();
      if (!rect.width || !rect.height) return;

      const px = (e.clientX - rect.left) / rect.width;
      const py = (e.clientY - rect.top) / rect.height;

      const nx = (px - 0.5) * 2;
      const ny = (py - 0.5) * 2;

      quickRotY(nx * 10);
      quickRotX(-ny * 10);
      updateGlare(px * 100, py * 100, 1);
    };

    const onPointerLeave = () => {
      quickRotX(0);
      quickRotY(0);
      updateGlare(50, 50, 0);
    };

    containerEl.addEventListener("pointermove", onPointerMove, {
      passive: true,
    });
    containerEl.addEventListener("pointerleave", onPointerLeave);

    return () => {
      containerEl.removeEventListener("pointermove", onPointerMove);
      containerEl.removeEventListener("pointerleave", onPointerLeave);
      gsap.set(tiltEl, { clearProps: "transform" });
    };
  }, []);

  // Cleanup flip timeline on unmount
  useEffect(() => {
    return () => {
      flipTlRef.current?.kill();
    };
  }, []);

  const handleToggleFlip = () => {
    const flipEl = flipRef.current;
    const nextFlipped = !isFlipped;
    setIsFlipped(nextFlipped);

    if (!flipEl) return;

    flipTlRef.current?.kill();

    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    if (prefersReducedMotion) {
      gsap.set(flipEl, {
        rotationY: nextFlipped ? 180 : 0,
        scale: 1,
      });
      return;
    }

    const tl = gsap.timeline({ defaults: { force3D: true } });
    tl.to(
      flipEl,
      {
        rotationY: nextFlipped ? 180 : 0,
        duration: 0.75,
        ease: "power3.inOut",
      },
      0
    ).to(
      flipEl,
      {
        keyframes: [
          { scale: 1.045, duration: 0.375, ease: "power2.out" },
          { scale: 1, duration: 0.375, ease: "power2.in" },
        ],
      },
      0
    );

    flipTlRef.current = tl;
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      handleToggleFlip();
    }
  };

  return (
    <div
      ref={containerRef}
      role="button"
      tabIndex={0}
      aria-pressed={isFlipped}
      aria-label={
        isFlipped
          ? "Executive keycard back face showing WhatsApp QR code and direct contact details. Activate to flip to front."
          : "Executive keycard front face for Mainul Islam Anik. Activate to flip for QR code and direct access details."
      }
      onClick={handleToggleFlip}
      onKeyDown={handleKeyDown}
      className="group relative my-8 w-full max-w-[390px] cursor-pointer select-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3B82F6] focus-visible:ring-offset-4 focus-visible:ring-offset-[#111827] lg:my-0"
      style={{ perspective: "1200px" }}
    >
      {/* Outer 3D Cursor-Tilt Wrapper */}
      <div
        ref={tiltRef}
        className="relative aspect-[1.586/1] w-full will-change-transform"
        style={{ transformStyle: "preserve-3d" }}
      >
        {/* Inner 180-deg Flip Wrapper */}
        <div
          ref={flipRef}
          className="relative h-full w-full will-change-transform"
          style={{ transformStyle: "preserve-3d" }}
        >
          {/* ================= FRONT FACE ================= */}
          <div
            aria-hidden={isFlipped}
            className="absolute inset-0 flex flex-col justify-between overflow-hidden rounded-[10px] border border-[#1E293B] bg-gradient-to-br from-[#0E1525] via-[#0D1322] to-[#0B0F19] p-5 shadow-[0_24px_54px_-18px_rgba(3,7,18,0.85),inset_0_1px_0_rgba(139,184,255,0.12)] transition-colors duration-300 group-hover:border-[#3B82F6]/55 sm:p-6"
            style={{ backfaceVisibility: "hidden", WebkitBackfaceVisibility: "hidden" }}
          >
            {/* Subtle Swiss Hairline Grid Texture */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 opacity-[0.22]"
              style={{
                backgroundImage:
                  "linear-gradient(to right, rgba(30,41,59,0.55) 1px, transparent 1px), linear-gradient(to bottom, rgba(30,41,59,0.55) 1px, transparent 1px)",
                backgroundSize: "24px 24px",
              }}
            />

            {/* Subtle Top-Right Cobalt Corner Glow */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -top-12 -right-12 h-40 w-40 rounded-full"
              style={{
                background:
                  "radial-gradient(circle, rgba(59,130,246,0.22) 0%, transparent 70%)",
              }}
            />

            {/* Dynamic Cursor-Tracking Electric Cobalt Foil Glare */}
            <div
              ref={glareFrontRef}
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300"
            />

            {/* Top Row: MA Monogram + Minimal Geometric Chip & EST. 2026 */}
            <div className="relative z-10 flex items-start justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <span className="font-display flex h-9 w-9 items-center justify-center border border-[#3B82F6]/50 bg-[#0B0F19]/90 text-[17px] font-black tracking-tight text-[#F3DEC4]">
                  {portfolioData.identity.monogram}
                </span>
                <span className="text-[9px] font-semibold tracking-[0.2em] text-[#B8B2A6] uppercase">
                  Executive Pass
                </span>
              </div>

              <div className="flex items-center gap-2.5">
                {/* Minimal Geometric Chip */}
                <svg
                  aria-hidden="true"
                  width="30"
                  height="22"
                  viewBox="0 0 30 22"
                  fill="none"
                  className="shrink-0 opacity-85"
                >
                  <rect
                    x="0.75"
                    y="0.75"
                    width="28.5"
                    height="20.5"
                    rx="3"
                    stroke="#8BB8FF"
                    strokeOpacity="0.45"
                    strokeWidth="1"
                    fill="#111827"
                  />
                  <path
                    d="M10 1V21M20 1V21M1 8H10M20 8H29M1 14H10M20 14H29"
                    stroke="#8BB8FF"
                    strokeOpacity="0.35"
                    strokeWidth="0.9"
                  />
                </svg>
                <span className="font-mono text-[9.5px] font-semibold tracking-[0.18em] text-[#8BB8FF] uppercase">
                  {portfolioData.identity.established}
                </span>
              </div>
            </div>

            {/* Bottom Identity Block */}
            <div className="relative z-10 mt-auto">
              <div
                aria-hidden="true"
                className="mb-3 h-px w-full bg-gradient-to-r from-[#3B82F6]/60 via-[#1E293B] to-transparent"
              />

              <div className="font-display text-[clamp(1.55rem,4.4vw,1.95rem)] leading-[0.94] font-black tracking-[0.04em] text-[#EDE3D2] uppercase">
                {portfolioData.identity.brandName}
              </div>

              <div className="mt-1.5 flex items-end justify-between gap-2">
                <span className="text-[9.5px] font-bold tracking-[0.16em] text-[#8BB8FF] uppercase sm:text-[10px]">
                  KEY ACCOUNT STRATEGIST · B2B TECH
                </span>

                <span className="inline-flex shrink-0 items-center gap-1 text-[8.5px] font-semibold tracking-[0.16em] text-[#B8B2A6] uppercase transition-colors group-hover:text-[#EDE3D2]">
                  <span>Click to Flip</span>
                  <RotateCw className="h-2.5 w-2.5 text-[#3B82F6]" aria-hidden="true" />
                </span>
              </div>
            </div>
          </div>

          {/* ================= BACK FACE ================= */}
          <div
            aria-hidden={!isFlipped}
            className="absolute inset-0 flex flex-col justify-between overflow-hidden rounded-[10px] border border-[#1E293B] bg-gradient-to-br from-[#0E1525] via-[#0D1322] to-[#0B0F19] shadow-[0_24px_54px_-18px_rgba(3,7,18,0.85),inset_0_1px_0_rgba(139,184,255,0.12)] transition-colors duration-300 group-hover:border-[#3B82F6]/55"
            style={{
              transform: "rotateY(180deg)",
              backfaceVisibility: "hidden",
              WebkitBackfaceVisibility: "hidden",
            }}
          >
            {/* Subtle Swiss Hairline Grid Texture */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 opacity-[0.18]"
              style={{
                backgroundImage:
                  "linear-gradient(to right, rgba(30,41,59,0.55) 1px, transparent 1px), linear-gradient(to bottom, rgba(30,41,59,0.55) 1px, transparent 1px)",
                backgroundSize: "24px 24px",
              }}
            />

            {/* Dynamic Cursor-Tracking Electric Cobalt Foil Glare */}
            <div
              ref={glareBackRef}
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300"
            />

            {/* Sleek Dark Metallic Magnetic Stripe */}
            <div
              aria-hidden="true"
              className="relative z-10 mt-4 h-8 w-full border-y border-[#1E293B] sm:mt-5 sm:h-9"
              style={{
                background:
                  "linear-gradient(90deg, #050811 0%, #141E33 32%, #090E1A 68%, #16213A 100%)",
              }}
            />

            {/* Bottom Content: Real Scannable WhatsApp QR + Direct Access Metadata */}
            <div className="relative z-10 flex flex-1 items-center gap-4 px-5 py-4 sm:gap-5 sm:px-6">
              {/* Crisp High-Contrast QR Frame with Quiet Zone */}
              <div className="shrink-0 rounded-[4px] border border-[#3B82F6]/35 bg-[#F3DEC4] p-1.5 shadow-[0_6px_18px_-6px_rgba(0,0,0,0.7)]">
                <svg
                  role="img"
                  aria-label="Scannable QR code linking to Mainul Islam Anik on WhatsApp"
                  viewBox={`-2 -2 ${qr.size + 4} ${qr.size + 4}`}
                  className="block h-[84px] w-[84px] sm:h-[96px] sm:w-[96px]"
                  shapeRendering="crispEdges"
                >
                  <rect
                    x="-2"
                    y="-2"
                    width={qr.size + 4}
                    height={qr.size + 4}
                    fill="#F3DEC4"
                  />
                  <path d={qr.path} fill="#0B0F19" />
                </svg>
              </div>

              {/* Direct Access Metadata */}
              <div className="flex min-w-0 flex-1 flex-col justify-between self-stretch py-0.5">
                <div>
                  <div className="flex items-center gap-1.5">
                    <span
                      aria-hidden="true"
                      className="h-1.5 w-1.5 rounded-full bg-[#3B82F6] shadow-[0_0_6px_rgba(59,130,246,0.9)]"
                    />
                    <span className="text-[9.5px] font-bold tracking-[0.2em] text-[#8BB8FF] uppercase">
                      Direct Access
                    </span>
                  </div>
                  <p className="mt-1.5 font-mono text-[10px] font-semibold tracking-[0.14em] text-[#B8B2A6] uppercase">
                    DHAKA · GMT+6
                  </p>
                  <p className="mt-2 truncate text-[11.5px] font-semibold text-[#EDE3D2] sm:text-[12px]">
                    {portfolioData.contact.email}
                  </p>
                </div>

                <div className="mt-2 flex items-center justify-between border-t border-[#1E293B] pt-2">
                  <span className="font-mono text-[8.5px] tracking-[0.14em] text-[#8E887E] uppercase">
                    Scan · WhatsApp
                  </span>
                  <span className="inline-flex items-center gap-1 text-[8.5px] font-semibold tracking-[0.14em] text-[#B8B2A6] uppercase transition-colors group-hover:text-[#EDE3D2]">
                    <span>Tap to Flip Back</span>
                    <RotateCw className="h-2.5 w-2.5 text-[#3B82F6]" aria-hidden="true" />
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
