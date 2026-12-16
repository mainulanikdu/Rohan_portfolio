"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { RotateCw, Sparkles } from "lucide-react";
import { portfolioData } from "@/data/portfolio";
import { useSound } from "@/components/providers/SoundProvider";
import { gsap } from "@/lib/gsap";
import { generateQrSvgData } from "@/lib/qr";

export function ExecutiveKeycard() {
  const { playCardFlip } = useSound();
  const containerRef = useRef<HTMLDivElement | null>(null);
  const floatRef = useRef<HTMLDivElement | null>(null);
  const tiltRef = useRef<HTMLDivElement | null>(null);
  const flipRef = useRef<HTMLDivElement | null>(null);
  const shadowRef = useRef<HTMLDivElement | null>(null);
  const glareFrontRef = useRef<HTMLDivElement | null>(null);
  const holoFrontRef = useRef<HTMLDivElement | null>(null);
  const glareBackRef = useRef<HTMLDivElement | null>(null);
  const holoBackRef = useRef<HTMLDivElement | null>(null);
  const flipTlRef = useRef<gsap.core.Timeline | null>(null);

  const [isFlipped, setIsFlipped] = useState(false);

  const qr = useMemo(
    () => generateQrSvgData(portfolioData.contact.whatsappUrl),
    []
  );

  // Desktop-only ambient 3D levitation + ultra-responsive cursor tilt, shadow & holographic foil
  useEffect(() => {
    const containerEl = containerRef.current;
    const floatEl = floatRef.current;
    const tiltEl = tiltRef.current;
    const shadowEl = shadowRef.current;
    if (!containerEl || !tiltEl) return;

    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    const supportsFinePointer = window.matchMedia("(pointer: fine)").matches;

    if (prefersReducedMotion || !supportsFinePointer) return;

    // Subtle ambient 3D levitation so the card feels alive even at rest
    const idleTween = floatEl
      ? gsap.to(floatEl, {
          y: -6,
          rotationX: 2.2,
          rotationY: -2.8,
          duration: 3.4,
          ease: "sine.inOut",
          repeat: -1,
          yoyo: true,
          force3D: true,
        })
      : null;

    const quickRotX = gsap.quickTo(tiltEl, "rotationX", {
      duration: 0.42,
      ease: "power3.out",
    });
    const quickRotY = gsap.quickTo(tiltEl, "rotationY", {
      duration: 0.42,
      ease: "power3.out",
    });
    const quickLiftZ = gsap.quickTo(tiltEl, "z", {
      duration: 0.45,
      ease: "power3.out",
    });
    const quickScale = gsap.quickTo(tiltEl, "scale", {
      duration: 0.45,
      ease: "power3.out",
    });

    const quickShadowX = shadowEl
      ? gsap.quickTo(shadowEl, "x", { duration: 0.45, ease: "power3.out" })
      : null;
    const quickShadowY = shadowEl
      ? gsap.quickTo(shadowEl, "y", { duration: 0.45, ease: "power3.out" })
      : null;
    const quickShadowOpacity = shadowEl
      ? gsap.quickTo(shadowEl, "opacity", { duration: 0.45, ease: "power2.out" })
      : null;

    const updateFoil = (
      xPct: number,
      yPct: number,
      nx: number,
      opacity: number
    ) => {
      const specularBg = `radial-gradient(circle 210px at ${xPct.toFixed(1)}% ${yPct.toFixed(1)}%, rgba(139,184,255,0.34) 0%, rgba(59,130,246,0.16) 38%, transparent 72%)`;
      const angle = 115 + nx * 32;
      const shift = 50 + nx * 28;
      const holoBg = `linear-gradient(${angle.toFixed(0)}deg, transparent ${(shift - 34).toFixed(1)}%, rgba(59,130,246,0.22) ${(shift - 12).toFixed(1)}%, rgba(243,222,196,0.26) ${shift.toFixed(1)}%, rgba(139,184,255,0.22) ${(shift + 12).toFixed(1)}%, transparent ${(shift + 34).toFixed(1)}%)`;

      if (glareFrontRef.current) {
        glareFrontRef.current.style.background = specularBg;
        glareFrontRef.current.style.opacity = String(opacity);
      }
      if (glareBackRef.current) {
        glareBackRef.current.style.background = specularBg;
        glareBackRef.current.style.opacity = String(opacity);
      }
      if (holoFrontRef.current) {
        holoFrontRef.current.style.background = holoBg;
        holoFrontRef.current.style.opacity = String(opacity * 0.9);
      }
      if (holoBackRef.current) {
        holoBackRef.current.style.background = holoBg;
        holoBackRef.current.style.opacity = String(opacity * 0.9);
      }
    };

    const onPointerEnter = () => {
      idleTween?.pause();
      if (floatEl) {
        gsap.to(floatEl, {
          y: 0,
          rotationX: 0,
          rotationY: 0,
          duration: 0.35,
          ease: "power2.out",
          overwrite: "auto",
        });
      }
      quickLiftZ(20);
      quickScale(1.03);
      quickShadowOpacity?.(0.95);
    };

    const onPointerMove = (e: PointerEvent) => {
      const rect = containerEl.getBoundingClientRect();
      if (!rect.width || !rect.height) return;

      const px = (e.clientX - rect.left) / rect.width;
      const py = (e.clientY - rect.top) / rect.height;

      const nx = (px - 0.5) * 2;
      const ny = (py - 0.5) * 2;

      quickRotY(nx * 16);
      quickRotX(-ny * 13);

      // Cast shadow shifts opposite the tilt for real physical elevation
      quickShadowX?.(-nx * 18);
      quickShadowY?.(-ny * 14 + 18);

      updateFoil(px * 100, py * 100, nx, 1);
    };

    const onPointerLeave = () => {
      quickRotX(0);
      quickRotY(0);
      quickLiftZ(0);
      quickScale(1);
      quickShadowX?.(0);
      quickShadowY?.(14);
      quickShadowOpacity?.(0.65);
      updateFoil(50, 50, 0, 0);
      idleTween?.resume();
    };

    containerEl.addEventListener("pointerenter", onPointerEnter);
    containerEl.addEventListener("pointermove", onPointerMove, {
      passive: true,
    });
    containerEl.addEventListener("pointerleave", onPointerLeave);

    return () => {
      idleTween?.kill();
      containerEl.removeEventListener("pointerenter", onPointerEnter);
      containerEl.removeEventListener("pointermove", onPointerMove);
      containerEl.removeEventListener("pointerleave", onPointerLeave);
      gsap.set([tiltEl, floatEl, shadowEl].filter(Boolean), {
        clearProps: "transform,opacity",
      });
    };
  }, []);

  useEffect(() => {
    return () => {
      flipTlRef.current?.kill();
    };
  }, []);

  const handleToggleFlip = () => {
    playCardFlip();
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
        rotationZ: 0,
        z: 0,
        scale: 1,
      });
      return;
    }

    // Weighty 3D metallic card flip with mid-air lift & subtle banking roll
    const tl = gsap.timeline({ defaults: { force3D: true } });
    tl.to(
      flipEl,
      {
        rotationY: nextFlipped ? 180 : 0,
        duration: 0.82,
        ease: "power3.inOut",
      },
      0
    ).to(
      flipEl,
      {
        keyframes: [
          {
            scale: 1.07,
            z: 52,
            rotationZ: nextFlipped ? -3.2 : 3.2,
            duration: 0.41,
            ease: "power2.out",
          },
          {
            scale: 1,
            z: 0,
            rotationZ: 0,
            duration: 0.41,
            ease: "power2.in",
          },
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
      className="group relative my-8 w-full max-w-[395px] cursor-pointer select-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3B82F6] focus-visible:ring-offset-4 focus-visible:ring-offset-[#111827] lg:my-0"
      style={{ perspective: "1300px" }}
    >
      {/* Dynamic Floating Floor Cast Shadow */}
      <div
        ref={shadowRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-4 bottom-0 h-[78%] rounded-[18px] opacity-65 blur-2xl lg:will-change-transform"
        style={{
          transform: "translate3d(0, 14px, 0)",
          background:
            "radial-gradient(ellipse at center, rgba(37,99,235,0.34) 0%, rgba(2,6,23,0.92) 62%, transparent 100%)",
        }}
      />

      {/* Ambient 3D Levitation Wrapper */}
      <div
        ref={floatRef}
        className="relative aspect-[1.586/1] w-full lg:will-change-transform"
        style={{ transformStyle: "preserve-3d" }}
      >
        {/* Interactive 3D Cursor-Tilt Wrapper */}
        <div
          ref={tiltRef}
          className="relative h-full w-full lg:will-change-transform"
          style={{ transformStyle: "preserve-3d" }}
        >
          {/* 180-deg 3D Flip Wrapper */}
          <div
            ref={flipRef}
            className="relative h-full w-full will-change-transform"
            style={{ transformStyle: "preserve-3d" }}
          >
            {/* Physical Brushed-Cobalt Metallic Slab Thickness Layers */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 rounded-[12px] border border-[#3B82F6]/30 bg-[#0A1020]"
              style={{ transform: "translateZ(-2px)" }}
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 rounded-[12px] border border-[#1E293B] bg-[#070B14]"
              style={{ transform: "translateZ(-5px)" }}
            />

            {/* ================= FRONT FACE ================= */}
            <div
              aria-hidden={isFlipped}
              className="absolute inset-0 flex flex-col justify-between rounded-[12px] border border-[#2A3A54] bg-gradient-to-br from-[#121C32] via-[#0D1424] to-[#080C16] p-5 shadow-[inset_0_1px_0_rgba(243,222,196,0.16),inset_0_-1px_0_rgba(59,130,246,0.22)] transition-colors duration-300 group-hover:border-[#3B82F6]/70 sm:p-6"
              style={{
                backfaceVisibility: "hidden",
                WebkitBackfaceVisibility: "hidden",
                transformStyle: "preserve-3d",
              }}
            >
              {/* Clipped Surface Textures, Grid & Specular Foil Layers */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 overflow-hidden rounded-[11px]"
              >
                {/* Brushed Metal Micro-Grain Diagonal Sheen */}
                <div
                  className="absolute inset-0 opacity-[0.14]"
                  style={{
                    backgroundImage:
                      "repeating-linear-gradient(125deg, rgba(243,222,196,0.12) 0px, rgba(243,222,196,0.12) 1px, transparent 1px, transparent 5px)",
                  }}
                />

                {/* Swiss Hairline Coordinate Grid */}
                <div
                  className="absolute inset-0 opacity-[0.24]"
                  style={{
                    backgroundImage:
                      "linear-gradient(to right, rgba(30,41,59,0.65) 1px, transparent 1px), linear-gradient(to bottom, rgba(30,41,59,0.65) 1px, transparent 1px)",
                    backgroundSize: "24px 24px",
                  }}
                />

                {/* Architectural Concentric Orbital Arc Watermark */}
                <div
                  className="absolute -right-14 -bottom-16 h-56 w-56 rounded-full border border-[#3B82F6]/20"
                  style={{
                    boxShadow: "inset 0 0 36px rgba(59,130,246,0.14)",
                  }}
                />
                <div className="absolute -right-6 -bottom-8 h-40 w-40 rounded-full border border-[#F3DEC4]/10" />

                {/* Top-Right Studio Cobalt Rim Glow */}
                <div
                  className="absolute -top-12 -right-10 h-44 w-44 rounded-full"
                  style={{
                    background:
                      "radial-gradient(circle, rgba(59,130,246,0.28) 0%, transparent 70%)",
                  }}
                />

                {/* Holographic Prismatic Sweep Layer */}
                <div
                  ref={holoFrontRef}
                  className="absolute inset-0 opacity-0 mix-blend-screen transition-opacity duration-300"
                />

                {/* Dynamic Cursor-Tracking Specular Spotlight Glare */}
                <div
                  ref={glareFrontRef}
                  className="absolute inset-0 opacity-0 mix-blend-screen transition-opacity duration-300"
                />
              </div>

              {/* Precision Corner Registration Crosshairs (Mid Z-Plane) */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-3 flex flex-col justify-between opacity-35"
                style={{ transform: "translateZ(10px)" }}
              >
                <div className="flex justify-between font-mono text-[8px] leading-none text-[#8BB8FF]">
                  <span>+</span>
                  <span>+</span>
                </div>
                <div className="flex justify-between font-mono text-[8px] leading-none text-[#8BB8FF]">
                  <span>+</span>
                  <span>+</span>
                </div>
              </div>

              {/* Top Row (Elevated Z-Plane: translateZ 26px) */}
              <div
                className="relative z-10 flex items-start justify-between gap-3"
                style={{ transform: "translateZ(26px)" }}
              >
                <div className="flex items-center gap-2.5">
                  <span className="font-display flex h-10 w-10 items-center justify-center rounded-[4px] border border-[#3B82F6]/65 bg-[#0B0F19]/95 text-[18px] font-black tracking-tight text-[#F3DEC4] shadow-[0_8px_18px_-6px_rgba(59,130,246,0.55),inset_0_1px_0_rgba(243,222,196,0.25)]">
                    {portfolioData.identity.monogram}
                  </span>
                  <div className="flex flex-col">
                    <span className="text-[9px] font-bold tracking-[0.22em] text-[#EDE3D2] uppercase">
                      Executive Pass
                    </span>
                    <span className="mt-0.5 flex items-center gap-1 font-mono text-[8.5px] tracking-[0.16em] text-[#8BB8FF] uppercase">
                      <span
                        aria-hidden="true"
                        className="h-1.5 w-1.5 rounded-full bg-[#3B82F6] shadow-[0_0_8px_rgba(59,130,246,0.95)]"
                      />
                      <span>NO. 001 // VIP</span>
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-2.5">
                  {/* Metallic Embossed EMV Chip */}
                  <svg
                    aria-hidden="true"
                    width="34"
                    height="24"
                    viewBox="0 0 34 24"
                    fill="none"
                    className="shrink-0 drop-shadow-[0_4px_10px_rgba(0,0,0,0.65)]"
                  >
                    <defs>
                      <linearGradient id="chipMetal" x1="0" y1="0" x2="34" y2="24" gradientUnits="userSpaceOnUse">
                        <stop offset="0%" stopColor="#F3DEC4" stopOpacity="0.45" />
                        <stop offset="48%" stopColor="#1E293B" stopOpacity="0.95" />
                        <stop offset="100%" stopColor="#8BB8FF" stopOpacity="0.55" />
                      </linearGradient>
                    </defs>
                    <rect
                      x="0.75"
                      y="0.75"
                      width="32.5"
                      height="22.5"
                      rx="3.5"
                      fill="url(#chipMetal)"
                      stroke="#F3DEC4"
                      strokeOpacity="0.4"
                      strokeWidth="1"
                    />
                    <path
                      d="M11 1V23M23 1V23M1 8.5H11M23 8.5H33M1 15.5H11M23 15.5H33M11 12H23"
                      stroke="#EDE3D2"
                      strokeOpacity="0.42"
                      strokeWidth="0.95"
                    />
                  </svg>
                  <span className="font-mono text-[9.5px] font-bold tracking-[0.18em] text-[#F3DEC4]/90 uppercase">
                    {portfolioData.identity.established}
                  </span>
                </div>
              </div>

              {/* Bottom Hero Identity Block (Highest Foreground Z-Plane: translateZ 36px) */}
              <div
                className="relative z-10 mt-auto"
                style={{ transform: "translateZ(36px)" }}
              >
                <div
                  aria-hidden="true"
                  className="mb-3 h-px w-full bg-gradient-to-r from-[#3B82F6] via-[#8BB8FF]/45 to-transparent shadow-[0_0_10px_rgba(59,130,246,0.5)]"
                />

                <div
                  className="font-display text-[clamp(1.65rem,4.6vw,2.1rem)] leading-[0.92] font-black tracking-[0.045em] text-[#F3DEC4] uppercase"
                  style={{
                    textShadow:
                      "0 8px 22px rgba(2,6,23,0.9), 0 1px 0 rgba(243,222,196,0.22)",
                  }}
                >
                  {portfolioData.identity.brandName}
                </div>

                <div className="mt-2 flex items-end justify-between gap-2">
                  <span className="text-[9.5px] font-bold tracking-[0.16em] text-[#8BB8FF] uppercase sm:text-[10px]">
                    KEY ACCOUNT STRATEGIST · B2B TECH
                  </span>

                  <span className="inline-flex shrink-0 items-center gap-1 rounded-full border border-[#3B82F6]/35 bg-[#0B0F19]/80 px-2 py-0.5 text-[8px] font-bold tracking-[0.15em] text-[#EDE3D2] uppercase backdrop-blur-sm transition-all duration-200 group-hover:border-[#8BB8FF]/70 group-hover:bg-[#3B82F6]/20">
                    <span>Click to Flip</span>
                    <RotateCw
                      className="h-2.5 w-2.5 text-[#8BB8FF] transition-transform duration-300 group-hover:rotate-90"
                      aria-hidden="true"
                    />
                  </span>
                </div>
              </div>
            </div>

            {/* ================= BACK FACE ================= */}
            <div
              aria-hidden={!isFlipped}
              className="absolute inset-0 flex flex-col justify-between rounded-[12px] border border-[#2A3A54] bg-gradient-to-br from-[#121C32] via-[#0D1424] to-[#080C16] shadow-[inset_0_1px_0_rgba(243,222,196,0.16),inset_0_-1px_0_rgba(59,130,246,0.22)] transition-colors duration-300 group-hover:border-[#3B82F6]/70"
              style={{
                transform: "rotateY(180deg)",
                backfaceVisibility: "hidden",
                WebkitBackfaceVisibility: "hidden",
                transformStyle: "preserve-3d",
              }}
            >
              {/* Clipped Back Textures & Foil */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 overflow-hidden rounded-[11px]"
              >
                <div
                  className="absolute inset-0 opacity-[0.12]"
                  style={{
                    backgroundImage:
                      "repeating-linear-gradient(125deg, rgba(243,222,196,0.1) 0px, rgba(243,222,196,0.1) 1px, transparent 1px, transparent 5px)",
                  }}
                />
                <div
                  className="absolute inset-0 opacity-[0.2]"
                  style={{
                    backgroundImage:
                      "linear-gradient(to right, rgba(30,41,59,0.6) 1px, transparent 1px), linear-gradient(to bottom, rgba(30,41,59,0.6) 1px, transparent 1px)",
                    backgroundSize: "24px 24px",
                  }}
                />
                <div
                  ref={holoBackRef}
                  className="absolute inset-0 opacity-0 mix-blend-screen transition-opacity duration-300"
                />
                <div
                  ref={glareBackRef}
                  className="absolute inset-0 opacity-0 mix-blend-screen transition-opacity duration-300"
                />
              </div>

              {/* Sleek Dark Metallic Magnetic Stripe */}
              <div
                aria-hidden="true"
                className="relative z-10 mt-4 h-8 w-full border-y border-[#3B82F6]/25 shadow-[0_6px_16px_rgba(0,0,0,0.6)] sm:mt-5 sm:h-9"
                style={{
                  transform: "translateZ(10px)",
                  background:
                    "linear-gradient(90deg, #04070F 0%, #17243F 28%, #070B16 55%, #1A2948 82%, #050914 100%)",
                }}
              />

              {/* Bottom Content: Elevated Scannable WhatsApp QR + Direct Access Metadata */}
              <div
                className="relative z-10 flex flex-1 items-center gap-4 px-5 py-4 sm:gap-5 sm:px-6"
                style={{ transformStyle: "preserve-3d" }}
              >
                {/* Floating Scannable QR Plaque (translateZ 30px) */}
                <div
                  className="relative shrink-0 rounded-[6px] border border-[#3B82F6]/50 bg-[#F3DEC4] p-1.5 shadow-[0_14px_28px_-8px_rgba(2,6,23,0.9),0_0_16px_rgba(59,130,246,0.22)]"
                  style={{ transform: "translateZ(30px)" }}
                >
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

                {/* Elevated Direct Access Metadata (translateZ 22px) */}
                <div
                  className="flex min-w-0 flex-1 flex-col justify-between self-stretch py-0.5"
                  style={{ transform: "translateZ(22px)" }}
                >
                  <div>
                    <div className="flex items-center gap-1.5">
                      <Sparkles
                        className="h-3 w-3 text-[#3B82F6]"
                        aria-hidden="true"
                      />
                      <span className="text-[9.5px] font-bold tracking-[0.22em] text-[#8BB8FF] uppercase">
                        Direct Access
                      </span>
                    </div>
                    <p className="mt-1.5 font-mono text-[10px] font-semibold tracking-[0.14em] text-[#B8B2A6] uppercase">
                      DHAKA · GMT+6
                    </p>
                    <p className="mt-2 truncate text-[11.5px] font-semibold text-[#F3DEC4] sm:text-[12.5px]">
                      {portfolioData.contact.email}
                    </p>
                  </div>

                  <div className="mt-2 flex items-center justify-between border-t border-[#1E293B] pt-2">
                    <span className="font-mono text-[8.5px] tracking-[0.14em] text-[#8BB8FF] uppercase">
                      Scan · WhatsApp
                    </span>
                    <span className="inline-flex items-center gap-1 rounded-full border border-[#3B82F6]/35 bg-[#0B0F19]/80 px-2 py-0.5 text-[8px] font-bold tracking-[0.14em] text-[#EDE3D2] uppercase">
                      <span>Tap to Flip Back</span>
                      <RotateCw
                        className="h-2.5 w-2.5 text-[#8BB8FF]"
                        aria-hidden="true"
                      />
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
