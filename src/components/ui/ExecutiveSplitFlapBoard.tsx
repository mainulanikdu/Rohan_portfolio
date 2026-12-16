"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import { RotateCw } from "lucide-react";
import { useSound } from "@/components/providers/SoundProvider";
import { gsap } from "@/lib/gsap";

const BOARD_COLS = 17;

interface BoardPreset {
  code: string;
  rows: readonly [
    { label: string; text: string; accent?: boolean },
    { label: string; text: string; accent?: boolean },
    { label: string; text: string; accent?: boolean },
  ];
}

const PRESETS: readonly BoardPreset[] = [
  {
    code: "01",
    rows: [
      { label: "01 / ROLE", text: "KEY ACCOUNT LEAD", accent: true },
      { label: "02 / FOCUS", text: "B2B RETENTION" },
      { label: "03 / ETHOS", text: "ANALYTICAL RIGOR" },
    ],
  },
  {
    code: "02",
    rows: [
      { label: "01 / ROLE", text: "GROWTH STRATEGIST", accent: true },
      { label: "02 / FOCUS", text: "REVENUE EXPANSION" },
      { label: "03 / ETHOS", text: "HUMAN STEWARDSHIP" },
    ],
  },
  {
    code: "03",
    rows: [
      { label: "01 / ROLE", text: "DU ALUMNUS · MA", accent: true },
      { label: "02 / FOCUS", text: "DHAKA · GMT+6" },
      { label: "03 / ETHOS", text: "OPEN TO PARTNERS" },
    ],
  },
] as const;

function padRow(text: string): string[] {
  return text.toUpperCase().padEnd(BOARD_COLS, " ").slice(0, BOARD_COLS).split("");
}

export function ExecutiveSplitFlapBoard() {
  const boardRef = useRef<HTMLDivElement | null>(null);
  const sheenRef = useRef<HTMLDivElement | null>(null);
  const flipTlRef = useRef<gsap.core.Timeline | null>(null);
  const hasRevealedRef = useRef(false);

  const [presetIndex, setPresetIndex] = useState<number>(0);

  const currentPreset = PRESETS[presetIndex] ?? PRESETS[0];

  const runCascadeFlip = useCallback((isInitial = false) => {
    const boardEl = boardRef.current;
    if (!boardEl) return;

    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    if (prefersReducedMotion) return;

    const flaps = boardEl.querySelectorAll<HTMLElement>("[data-flap-tile]");
    if (!flaps.length) return;

    flipTlRef.current?.kill();

    const tl = gsap.timeline({ defaults: { force3D: true } });
    tl.fromTo(
      flaps,
      {
        rotationX: isInitial ? -84 : -96,
        opacity: isInitial ? 0.35 : 0.6,
        transformOrigin: "50% 50%",
      },
      {
        rotationX: 0,
        opacity: 1,
        duration: 0.36,
        stagger: { each: 0.014, from: "start" },
        ease: "power2.out",
        clearProps: "transform,opacity",
      }
    );

    flipTlRef.current = tl;
  }, []);

  // Trigger one clean reveal cascade when scrolled into view for the first time
  useEffect(() => {
    const boardEl = boardRef.current;
    if (!boardEl) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && !hasRevealedRef.current) {
          hasRevealedRef.current = true;
          runCascadeFlip(true);
          observer.disconnect();
        }
      },
      { threshold: 0.25 }
    );

    observer.observe(boardEl);
    return () => observer.disconnect();
  }, [runCascadeFlip]);

  // Subtle cursor-reactive specular sheen across chassis frame (pointer: fine only)
  useEffect(() => {
    const boardEl = boardRef.current;
    if (!boardEl) return;

    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    const supportsFinePointer = window.matchMedia("(pointer: fine)").matches;
    if (prefersReducedMotion || !supportsFinePointer) return;

    const onPointerMove = (e: PointerEvent) => {
      const rect = boardEl.getBoundingClientRect();
      if (!rect.width || !rect.height || !sheenRef.current) return;
      const px = ((e.clientX - rect.left) / rect.width) * 100;
      const py = ((e.clientY - rect.top) / rect.height) * 100;
      sheenRef.current.style.background = `radial-gradient(circle 220px at ${px.toFixed(1)}% ${py.toFixed(1)}%, rgba(139,184,255,0.16) 0%, rgba(237,227,210,0.06) 36%, transparent 72%)`;
      sheenRef.current.style.opacity = "1";
    };

    const onPointerLeave = () => {
      if (sheenRef.current) sheenRef.current.style.opacity = "0";
    };

    boardEl.addEventListener("pointermove", onPointerMove, { passive: true });
    boardEl.addEventListener("pointerleave", onPointerLeave);

    return () => {
      boardEl.removeEventListener("pointermove", onPointerMove);
      boardEl.removeEventListener("pointerleave", onPointerLeave);
    };
  }, []);

  // Cleanup active GSAP timeline on unmount
  useEffect(() => {
    return () => {
      flipTlRef.current?.kill();
    };
  }, []);

  const { playFlapCascade } = useSound();

  const handleCycle = useCallback(() => {
    playFlapCascade();
    setPresetIndex((prev) => (prev + 1) % PRESETS.length);
    window.requestAnimationFrame(() => {
      runCascadeFlip(false);
    });
  }, [playFlapCascade, runCascadeFlip]);

  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      handleCycle();
    }
  };

  return (
    <div
      ref={boardRef}
      data-reveal-item
      role="button"
      tabIndex={0}
      aria-label={`Executive split-flap board showing preset ${currentPreset.code} of 0${PRESETS.length}. Activate to cycle executive status.`}
      onClick={handleCycle}
      onKeyDown={handleKeyDown}
      className="group relative mx-auto mt-6 w-full max-w-[540px] cursor-pointer overflow-hidden border border-[#1E293B] bg-[#0E1525] shadow-[inset_0_1px_0_rgba(237,227,210,0.08),0_20px_48px_-24px_rgba(2,6,23,0.9)] transition-colors duration-300 select-none hover:border-[#3B82F6]/55 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3B82F6] focus-visible:ring-offset-2 focus-visible:ring-offset-[#0B0F19] lg:mx-0 lg:max-w-none"
    >
      {/* Cursor-Reactive Chassis Specular Sheen (pointer: fine desktop) */}
      <div
        ref={sheenRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300"
      />

      {/* Precision Corner Rivets */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute top-2 left-2 h-1 w-1 rounded-full bg-[#334155]"
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute top-2 right-2 h-1 w-1 rounded-full bg-[#334155]"
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute bottom-2 left-2 h-1 w-1 rounded-full bg-[#334155]"
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute right-2 bottom-2 h-1 w-1 rounded-full bg-[#334155]"
      />

      {/* Top Machined Header Bar */}
      <div className="relative z-10 flex items-center justify-between gap-2 border-b border-[#1E293B] bg-[#0B0F19]/90 px-3.5 py-2.5 sm:px-5">
        <div className="flex min-w-0 items-center gap-2">
          <span
            aria-hidden="true"
            className="h-1.5 w-1.5 shrink-0 animate-pulse rounded-full bg-[#3B82F6] shadow-[0_0_8px_rgba(59,130,246,0.95)] motion-reduce:animate-none"
          />
          <span className="truncate font-mono text-[9.5px] font-bold tracking-[0.16em] text-[#EDE3D2] uppercase sm:text-[10px]">
            EXECUTIVE BRIEF{" "}
            <span className="text-[#475569]">{"//"}</span> LIVE BOARD
          </span>
        </div>

        <span className="inline-flex shrink-0 items-center gap-1.5 border border-[#1E293B] bg-[#0E1525] px-2.5 py-1 font-mono text-[9px] font-bold tracking-[0.14em] whitespace-nowrap text-[#8BB8FF] uppercase transition-colors group-hover:border-[#3B82F6]/60 group-hover:text-[#EDE3D2]">
          <span>Cycle</span>
          <RotateCw
            className="h-2.5 w-2.5 text-[#3B82F6] transition-transform duration-300 group-hover:rotate-90"
            aria-hidden="true"
          />
        </span>
      </div>

      {/* Recessed Split-Flap Mechanical Bay */}
      <div className="relative z-10 space-y-3.5 bg-[#080D18]/85 px-2.5 py-4 shadow-[inset_0_4px_16px_rgba(2,6,23,0.85)] sm:space-y-4 sm:px-5 sm:py-5">
        {currentPreset.rows.map((row) => {
          const chars = padRow(row.text);
          return (
            <div key={row.label} className="min-w-0">
              {/* Row Micro-Label */}
              <div className="mb-1.5 flex items-center justify-between">
                <span className="font-mono text-[8.5px] font-bold tracking-[0.18em] text-[#B8B2A6] uppercase sm:text-[9px]">
                  {row.label}
                </span>
                <span
                  aria-hidden="true"
                  className={`h-px flex-1 ml-2.5 ${
                    row.accent ? "bg-[#3B82F6]/30" : "bg-[#1E293B]/70"
                  }`}
                />
              </div>

              {/* 17-Cell Fluid Split-Flap Mechanical Row (Zero Horizontal Overflow at 360px+) */}
              <div
                className="grid w-full min-w-0 grid-cols-[repeat(17,minmax(0,1fr))] gap-[2px] sm:gap-[3px]"
                style={{ perspective: "420px" }}
              >
                {chars.map((char, charIdx) => {
                  const isBlank = char === " ";
                  const isAccentDot = char === "·" || char === "+";
                  return (
                    <span
                      key={`${row.label}-${charIdx}`}
                      data-flap-tile
                      style={{
                        backfaceVisibility: "hidden",
                        WebkitBackfaceVisibility: "hidden",
                      }}
                      className="relative flex h-[26px] min-w-0 items-center justify-center overflow-hidden rounded-[2px] border border-[#1E293B]/95 bg-[#0E1525] font-mono text-[10.5px] leading-none font-bold shadow-[0_2px_4px_rgba(2,6,23,0.75)] sm:h-[30px] sm:text-[12.5px]"
                    >
                      {/* Top Half Metallic Shade */}
                      <span
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-x-0 top-0 h-1/2 bg-gradient-to-b from-[#17223B]/90 to-[#0E1525]/95"
                      />
                      {/* Bottom Half Deeper Shade */}
                      <span
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-b from-[#0A101E] to-[#0D1424]"
                      />

                      {/* Character Glyph */}
                      <span
                        className={`relative z-10 ${
                          isBlank
                            ? "opacity-0"
                            : isAccentDot
                              ? "text-[#3B82F6]"
                              : row.accent
                                ? "text-[#EDE3D2]"
                                : "text-[#8BB8FF]"
                        }`}
                      >
                        {isBlank ? "0" : char}
                      </span>

                      {/* Physical 1px Horizontal Center Hinge Seam */}
                      <span
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-x-0 top-1/2 z-20 h-px -translate-y-1/2 bg-[#04070F]/95 shadow-[0_1px_0_rgba(237,227,210,0.06)]"
                      />
                    </span>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>

      {/* Bottom Telemetry & Preset Progress Strip */}
      <div className="relative z-10 flex items-center justify-between gap-2 border-t border-[#1E293B] bg-[#0B0F19]/90 px-3.5 py-2 sm:px-5">
        <span className="font-mono text-[8.5px] font-semibold tracking-[0.16em] text-[#B8B2A6] uppercase">
          TAP BOARD TO CYCLE
        </span>

        <div className="flex items-center gap-2">
          <span className="font-mono text-[9px] font-bold tracking-[0.16em] text-[#8BB8FF]">
            {currentPreset.code} / 0{PRESETS.length}
          </span>
          <div className="flex items-center gap-1" aria-hidden="true">
            {PRESETS.map((preset, idx) => (
              <span
                key={preset.code}
                className={`h-1 transition-all duration-300 ${
                  idx === presetIndex
                    ? "w-4 bg-[#3B82F6]"
                    : "w-1.5 bg-[#1E293B]"
                }`}
              />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
