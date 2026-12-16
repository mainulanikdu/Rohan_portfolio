"use client";

import React, { useEffect, useRef, useState } from "react";
import { ArrowDown, ArrowUpRight, Download } from "lucide-react";
import { portfolioData } from "@/data/portfolio";
import { useSmoothScroll } from "@/components/providers/SmoothScrollProvider";
import { Magnetic } from "@/components/ui/Magnetic";
import { gsap, registerGsapPlugins } from "@/lib/gsap";

export function HeroSection() {
  const sectionRef = useRef<HTMLElement | null>(null);
  const curtainRef = useRef<HTMLDivElement | null>(null);
  const auraRef = useRef<HTMLDivElement | null>(null);
  const bgScrollRef = useRef<HTMLDivElement | null>(null);
  const bgCursorRef = useRef<HTMLDivElement | null>(null);
  const cutoutScaleRef = useRef<HTMLDivElement | null>(null);
  const cutoutTiltRef = useRef<HTMLDivElement | null>(null);
  const cutoutFloatRef = useRef<HTMLDivElement | null>(null);
  const imgRef = useRef<HTMLImageElement | null>(null);
  const [imageReady, setImageReady] = useState(false);
  const { scrollTo } = useSmoothScroll();

  useEffect(() => {
    if (imgRef.current?.complete) {
      setImageReady(true);
      return;
    }
    const timer = window.setTimeout(() => setImageReady(true), 300);
    return () => window.clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (!imageReady) return;

    const sectionEl = sectionRef.current;
    if (!sectionEl) return;

    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    if (prefersReducedMotion) {
      if (curtainRef.current) {
        curtainRef.current.style.opacity = "0";
        curtainRef.current.style.visibility = "hidden";
      }
      return;
    }

    registerGsapPlugins();

    let cleanupPointer: (() => void) | undefined;

    const ctx = gsap.context(() => {
      const tl = gsap.timeline({
        defaults: { ease: "power4.out" },
      });

      if (curtainRef.current) {
        tl.to(
          curtainRef.current,
          {
            autoAlpha: 0,
            duration: 0.35,
            ease: "power2.out",
          },
          0
        );
      }

      tl.fromTo(
        "[data-hero-back-type]",
        { yPercent: 105, autoAlpha: 0 },
        {
          yPercent: 0,
          autoAlpha: 1,
          duration: 0.85,
          stagger: 0.1,
          clearProps: "transform",
        },
        0.06
      );

      if (auraRef.current) {
        tl.fromTo(
          auraRef.current,
          { scale: 0.9, autoAlpha: 0 },
          {
            scale: 1,
            autoAlpha: 1,
            duration: 0.9,
            ease: "power3.out",
            clearProps: "transform",
          },
          0.14
        );
      }

      if (cutoutScaleRef.current) {
        tl.fromTo(
          cutoutScaleRef.current,
          { y: 28, autoAlpha: 0 },
          {
            y: 0,
            autoAlpha: 1,
            duration: 0.9,
            ease: "power3.out",
            clearProps: "transform",
          },
          0.18
        );
      }

      tl.fromTo(
        "[data-hero-front-identity]",
        { y: 16, autoAlpha: 0 },
        {
          y: 0,
          autoAlpha: 1,
          duration: 0.6,
          ease: "power3.out",
          clearProps: "transform",
        },
        0.46
      )
        .fromTo(
          "[data-hero-corner]",
          { y: 14, autoAlpha: 0 },
          {
            y: 0,
            autoAlpha: 1,
            duration: 0.55,
            stagger: 0.08,
            ease: "power3.out",
            clearProps: "transform",
          },
          0.54
        )
        .fromTo(
          "[data-hero-anchor]",
          { y: 10, autoAlpha: 0 },
          {
            y: 0,
            autoAlpha: 1,
            duration: 0.45,
            ease: "power3.out",
            clearProps: "transform",
          },
          0.64
        );

      // Desktop-only scroll parallax
      if (window.innerWidth >= 1024 && bgScrollRef.current) {
        gsap.to(bgScrollRef.current, {
          y: 36,
          ease: "none",
          scrollTrigger: {
            trigger: sectionEl,
            start: "top top",
            end: "bottom top",
            scrub: 0.8,
          },
        });
      }

      // Desktop-only 3D float + Multi-Plane 3D Cursor Tilt & Parallax (100% iOS Safari Safe)
      const supportsFinePointer = window.matchMedia("(pointer: fine)").matches;
      if (supportsFinePointer) {
        if (cutoutFloatRef.current) {
          gsap.to(cutoutFloatRef.current, {
            y: -5,
            duration: 3.8,
            ease: "sine.inOut",
            repeat: -1,
            yoyo: true,
            delay: 1.0,
          });
        }

        const quickPortraitX = cutoutTiltRef.current
          ? gsap.quickTo(cutoutTiltRef.current, "x", {
              duration: 0.65,
              ease: "power3.out",
            })
          : null;
        const quickPortraitY = cutoutTiltRef.current
          ? gsap.quickTo(cutoutTiltRef.current, "y", {
              duration: 0.65,
              ease: "power3.out",
            })
          : null;
        const quickPortraitRotY = cutoutTiltRef.current
          ? gsap.quickTo(cutoutTiltRef.current, "rotationY", {
              duration: 0.75,
              ease: "power3.out",
            })
          : null;
        const quickPortraitRotX = cutoutTiltRef.current
          ? gsap.quickTo(cutoutTiltRef.current, "rotationX", {
              duration: 0.75,
              ease: "power3.out",
            })
          : null;

        const quickBgX = bgCursorRef.current
          ? gsap.quickTo(bgCursorRef.current, "x", {
              duration: 0.8,
              ease: "power3.out",
            })
          : null;
        const quickBgY = bgCursorRef.current
          ? gsap.quickTo(bgCursorRef.current, "y", {
              duration: 0.8,
              ease: "power3.out",
            })
          : null;

        const quickAuraX = auraRef.current
          ? gsap.quickTo(auraRef.current, "x", {
              duration: 0.9,
              ease: "power2.out",
            })
          : null;
        const quickAuraY = auraRef.current
          ? gsap.quickTo(auraRef.current, "y", {
              duration: 0.9,
              ease: "power2.out",
            })
          : null;
        const quickAuraScale = auraRef.current
          ? gsap.quickTo(auraRef.current, "scale", {
              duration: 0.75,
              ease: "power2.out",
            })
          : null;

        const onPointerMove = (e: PointerEvent) => {
          const rect = sectionEl.getBoundingClientRect();
          if (!rect.width || !rect.height) return;

          const nx = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
          const ny = ((e.clientY - rect.top) / rect.height - 0.5) * 2;

          quickPortraitX?.(nx * 12);
          quickPortraitY?.(ny * 7);
          quickPortraitRotY?.(nx * 2.2);
          quickPortraitRotX?.(-ny * 1.8);

          quickBgX?.(-nx * 8);
          quickBgY?.(-ny * 5);

          quickAuraX?.(nx * 14);
          quickAuraY?.(ny * 10);
          quickAuraScale?.(1.03);
        };

        const onPointerLeave = () => {
          quickPortraitX?.(0);
          quickPortraitY?.(0);
          quickPortraitRotY?.(0);
          quickPortraitRotX?.(0);
          quickBgX?.(0);
          quickBgY?.(0);
          quickAuraX?.(0);
          quickAuraY?.(0);
          quickAuraScale?.(1);
        };

        sectionEl.addEventListener("pointermove", onPointerMove, {
          passive: true,
        });
        sectionEl.addEventListener("pointerleave", onPointerLeave);

        cleanupPointer = () => {
          sectionEl.removeEventListener("pointermove", onPointerMove);
          sectionEl.removeEventListener("pointerleave", onPointerLeave);
        };
      }
    }, sectionRef);

    return () => {
      cleanupPointer?.();
      ctx.revert();
    };
  }, [imageReady]);

  const primaryRole = portfolioData.experience.roles[0];

  return (
    <section
      ref={sectionRef}
      id="overview"
      aria-label="Hero Introduction"
      className="relative flex min-h-[calc(100svh-64px)] flex-col justify-between overflow-x-clip border-b border-[#1E293B] bg-[#0B0F19]"
    >
      {/* Main Architectural Viewport Stage */}
      <div className="relative flex min-h-[calc(100svh-64px)] w-full flex-col justify-between overflow-hidden lg:h-[calc(100svh-64px)] lg:min-h-[670px] lg:max-h-[960px]">
        {/* Smooth Preload Curtain */}
        <div
          ref={curtainRef}
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-[30] bg-[#0B0F19]"
        />

        {/* z-[1]: Deep Studio Cyclorama Base Wash */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-[1] bg-[radial-gradient(70%_60%_at_50%_46%,rgba(30,64,175,0.22)_0%,rgba(11,15,25,0.96)_72%)]"
        />

        {/* z-[2]: Giant KEY ACCOUNT / STRATEGIST Backdrop Display Typography */}
        <div
          ref={bgScrollRef}
          className="hero-type-anchor pointer-events-none absolute inset-x-0 top-12 z-[2] flex flex-col items-center px-3 select-none sm:top-10 lg:top-4"
        >
          <div
            ref={bgCursorRef}
            className="inline-flex flex-col items-start lg:will-change-transform"
          >
            <div className="overflow-hidden">
              <span
                data-hero-back-type
                className="hero-kicker font-display block pl-[0.04em] font-black tracking-[0.025em] text-[#EDE3D2]/88"
              >
                KEY ACCOUNT
              </span>
            </div>

            <div className="overflow-hidden">
              <h1
                data-hero-back-type
                className="font-display block text-[clamp(4.15rem,20.5vw,18.4rem)] leading-[0.83] font-black tracking-[-0.022em] text-[#EDE3D2]/88"
              >
                STRATEGIST
              </h1>
            </div>
          </div>
        </div>

        {/* z-[4]: Edge-Only Editorial Vignette (Keeps Center Type & Portrait Crisp) */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-[4]"
          style={{
            background:
              "radial-gradient(ellipse 62% 66% at 50% 44%, rgba(11,15,25,0) 0%, rgba(11,15,25,0.18) 60%, rgba(7,10,18,0.68) 100%)",
          }}
        />

        {/* z-[5]: Soft Wide Architectural Cobalt Studio Rim Atmosphere (No Harsh Orb) */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-[5] flex items-center justify-center pt-8 lg:pt-12"
        >
          <div
            ref={auraRef}
            className="relative flex items-center justify-center lg:will-change-transform"
          >
            <div
              className="h-[520px] w-[620px] rounded-full sm:h-[640px] sm:w-[780px] lg:h-[760px] lg:w-[960px]"
              style={{
                background:
                  "radial-gradient(ellipse 52% 48% at 50% 50%, rgba(59,130,246,0.22) 0%, rgba(37,99,235,0.11) 42%, rgba(29,78,216,0.03) 68%, transparent 82%)",
              }}
            />
          </div>
        </div>

        {/* z-[10]: Full-Scale Commanding Studio Portrait Cutout */}
        <div
          className="bottom-[52px] sm:bottom-[44px] lg:bottom-[34px]"
          style={{
            position: "absolute",
            left: "50%",
            transform: "translateX(-50%)",
            zIndex: 10,
            display: "flex",
            alignItems: "flex-end",
            justifyContent: "center",
            pointerEvents: "none",
          }}
        >
          <div ref={cutoutScaleRef} className="origin-bottom">
            <div className="lg:[perspective:1100px]">
              <div ref={cutoutTiltRef} className="lg:will-change-transform">
                <div ref={cutoutFloatRef} className="relative lg:will-change-transform">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    ref={imgRef}
                    src="/images/profile-cutout.png?v=7"
                    alt="Mainul Islam Anik — Key Account Strategist"
                    width={682}
                    height={1024}
                    loading="eager"
                    decoding="async"
                    onLoad={() => setImageReady(true)}
                    className="block h-[90svh] max-h-[900px] min-h-[540px] w-auto max-w-none object-contain object-bottom brightness-[0.98] contrast-[1.06] saturate-[0.92] sm:h-[90svh] lg:h-[96svh] lg:max-h-[960px] lg:min-h-[680px] lg:drop-shadow-[0_18px_36px_rgba(3,7,18,0.72)]"
                  />
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* z-[15]: Sleek Low-Profile Base Edge Melt (Preserves Full Pose & Belt/Watch) */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-[52px] z-[15] h-[115px] sm:h-[125px] lg:h-[140px]"
          style={{
            background:
              "linear-gradient(to top, #0B0F19 0%, rgba(11,15,25,0.88) 28%, rgba(11,15,25,0.38) 65%, rgba(11,15,25,0) 100%)",
          }}
        />

        {/* z-[20]: Foreground Status Badge, Identity, Flanking Corners */}
        <div className="relative z-[20] mx-auto flex w-full max-w-[1480px] flex-1 flex-col justify-between px-4 pt-3.5 pb-3 sm:px-8 lg:px-12 lg:pt-4 lg:pb-4">
          {/* Top-Right Subtle Availability Status Badge (Desktop Only) */}
          <div className="hidden justify-end lg:flex">
            <span
              id="hero-status-badge"
              className="inline-flex items-center gap-2 border border-[#1E293B] bg-[#111827]/90 px-3 py-1 text-[10.5px] font-semibold tracking-[0.12em] text-[#EDE3D2] backdrop-blur-sm"
            >
              <span
                aria-hidden="true"
                className="h-1.5 w-1.5 rounded-full bg-[#3B82F6] shadow-[0_0_8px_rgba(59,130,246,0.9)]"
              />
              <span>{portfolioData.identity.statusBadge}</span>
            </span>
          </div>

          {/* Lower Stage Overlay: Centered Identity + Desktop/Tablet Flanking Corners */}
          <div className="relative mt-auto flex w-full items-end justify-center pt-10">
            {/* Mobile Floating z-30 Left Editorial Overlay */}
            <div
              data-hero-corner
              className="pointer-events-none absolute bottom-[132px] left-0 z-30 flex max-w-[142px] flex-col items-start text-left md:hidden"
              style={{
                textShadow:
                  "0 2px 12px rgba(5, 8, 18, 0.95), 0 1px 3px rgba(5, 8, 18, 0.98)",
              }}
            >
              <span aria-hidden="true" className="mb-1.5 h-[1.5px] w-4 bg-[#3B82F6]" />
              <span className="text-[7.5px] font-semibold tracking-[0.16em] text-[#B8B2A6] uppercase">
                A Different Approach
              </span>
              <p className="font-display mt-1 text-[21px] leading-[0.88] font-black text-[#F3DEC4]">
                GROWTH{" "}
                <span className="font-editorial font-light italic text-[#8BB8FF]">
                  Made
                </span>{" "}
                REAL<span className="text-[#3B82F6]">.</span>
              </p>
              <span className="mt-1.5 text-[8px] font-bold tracking-[0.16em] text-[#B8B2A6] uppercase">
                {portfolioData.identity.cityShort} ↗
              </span>
            </div>

            {/* Mobile Floating z-30 Right Editorial Overlay */}
            <div
              data-hero-corner
              className="pointer-events-none absolute right-0 bottom-[132px] z-30 flex max-w-[152px] flex-col items-end text-right md:hidden"
              style={{
                textShadow:
                  "0 2px 12px rgba(5, 8, 18, 0.95), 0 1px 3px rgba(5, 8, 18, 0.98)",
              }}
            >
              <span aria-hidden="true" className="mb-1.5 h-[1.5px] w-4 bg-[#3B82F6]" />
              <span className="text-[7.5px] font-semibold tracking-[0.16em] text-[#B8B2A6] uppercase">
                Next Chapter
              </span>
              <p className="mt-1 text-[9px] leading-tight font-bold tracking-[0.08em] text-[#F3DEC4] uppercase">
                <span className="text-[#3B82F6]">01</span> Key Account Mgr.
              </p>
              <p className="text-[8px] text-[#B8B2A6]">Be-Up Tech · Betopia</p>
              <p className="mt-1 text-[9px] leading-tight font-bold tracking-[0.08em] text-[#F3DEC4] uppercase">
                <span className="text-[#3B82F6]">02</span> MA, Info Science
              </p>
              <p className="text-[8px] text-[#B8B2A6]">University of Dhaka</p>
            </div>

            {/* Desktop/Tablet Bottom-Left Editorial Corner */}
            <div
              data-hero-corner
              className="hidden max-w-[245px] flex-col items-start text-left md:absolute md:bottom-2 md:left-0 md:flex"
            >
              <span
                aria-hidden="true"
                className="mb-2.5 h-[1.5px] w-5 bg-[#3B82F6]"
              />
              <span className="text-[9.5px] font-semibold tracking-[0.2em] text-[#B8B2A6] uppercase">
                A Different Kind of Approach
              </span>

              <div className="mt-2.5 flex flex-col">
                <span className="font-display text-[clamp(2rem,2.9vw,2.85rem)] leading-[0.88] font-black tracking-[0.01em] text-[#F3DEC4]">
                  GROWTH
                </span>
                <span className="font-editorial text-[clamp(1.95rem,2.75vw,2.75rem)] leading-[0.88] font-light tracking-[-0.02em] italic text-[#8BB8FF]">
                  Made
                </span>
                <span className="font-display text-[clamp(2rem,2.9vw,2.85rem)] leading-[0.88] font-black tracking-[0.01em] text-[#F3DEC4]">
                  REAL<span className="text-[#3B82F6]">.</span>
                </span>
              </div>

              <span
                aria-hidden="true"
                className="my-3 h-px w-14 bg-[#1E293B]"
              />

              <p className="font-editorial text-[16px] leading-snug italic text-[#B8B2A6]">
                Strategic accounts with intention.
              </p>

              <a
                href="#contact"
                onClick={(e) => {
                  e.preventDefault();
                  scrollTo("#contact", -64);
                }}
                className="mt-2 inline-flex items-center gap-1 rounded-sm text-[9.5px] font-bold tracking-[0.2em] text-[#EDE3D2] uppercase transition-colors duration-200 hover:text-[#8BB8FF] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3B82F6] focus-visible:ring-offset-2 focus-visible:ring-offset-[#0B0F19]"
              >
                <span>{portfolioData.identity.cityShort}</span>
                <ArrowUpRight
                  className="h-3 w-3 text-[#8BB8FF]"
                  aria-hidden="true"
                />
              </a>
            </div>

            {/* Centered Foreground Identity Overlay with Localized Readability Scrim */}
            <div
              data-hero-front-identity
              className="pointer-events-none relative flex flex-col items-center pb-0 text-center"
            >
              {/* Localized soft radial scrim behind name only — never hides upper pose */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -inset-x-14 -top-5 -bottom-3 z-0"
                style={{
                  background:
                    "radial-gradient(ellipse 65% 65% at 50% 58%, rgba(11,15,25,0.86) 0%, rgba(11,15,25,0.48) 54%, rgba(11,15,25,0) 100%)",
                }}
              />

              <div
                className="relative z-10 flex items-center gap-3 text-[10.5px] font-bold tracking-[0.34em] text-[#F3DEC4] uppercase sm:text-[12px]"
                style={{
                  textShadow:
                    "0 2px 14px rgba(5, 8, 18, 0.94), 0 1px 3px rgba(5, 8, 18, 0.98)",
                }}
              >
                <span>MAINUL</span>
                <span aria-hidden="true" className="text-[#3B82F6]">
                  ✦
                </span>
                <span>ISLAM</span>
              </div>

              <div
                className="font-editorial relative z-10 mt-0.5 text-[clamp(3.35rem,7vw,6.15rem)] leading-[0.86] font-normal tracking-[0.03em] text-[#F3DEC4]"
                style={{
                  textShadow:
                    "0 2px 16px rgba(5, 8, 18, 0.95), 0 1px 3px rgba(5, 8, 18, 0.98)",
                }}
              >
                ANIK
              </div>

              <div
                aria-hidden="true"
                className="relative z-10 my-2 h-px w-28 bg-[#3B82F6] shadow-[0_1px_6px_rgba(5,8,18,0.9)]"
              />

              <p
                className="relative z-10 max-w-[300px] text-[9.5px] font-bold tracking-[0.22em] text-[#8BB8FF] uppercase sm:max-w-none sm:text-[11px] sm:tracking-[0.24em]"
                style={{
                  textShadow:
                    "0 2px 14px rgba(5, 8, 18, 0.94), 0 1px 3px rgba(5, 8, 18, 0.98)",
                }}
              >
                {portfolioData.identity.title}
              </p>
            </div>

            {/* Desktop/Tablet Bottom-Right Editorial Corner */}
            <div
              data-hero-corner
              className="hidden max-w-[275px] flex-col items-end text-right md:absolute md:right-0 md:bottom-2 md:flex"
            >
              <span
                aria-hidden="true"
                className="mb-2.5 h-[1.5px] w-5 bg-[#3B82F6]"
              />
              <span className="text-[9.5px] font-semibold tracking-[0.2em] text-[#B8B2A6] uppercase">
                Currently Building My Next Chapter
              </span>

              <ol className="mt-3 flex flex-col gap-3">
                <li className="flex flex-row-reverse items-start gap-2.5 text-right">
                  <span className="font-display text-[17px] leading-none font-black text-[#3B82F6]">
                    01
                  </span>
                  <div className="flex flex-col leading-tight">
                    <span className="text-[11px] font-bold tracking-[0.14em] text-[#EDE3D2] uppercase">
                      Key Account Manager
                    </span>
                    <span className="mt-0.5 text-[9.5px] font-medium tracking-[0.14em] text-[#B8B2A6] uppercase">
                      {primaryRole.company}
                    </span>
                  </div>
                </li>

                <li className="flex flex-row-reverse items-start gap-2.5 text-right">
                  <span className="font-display text-[17px] leading-none font-black text-[#3B82F6]">
                    02
                  </span>
                  <div className="flex flex-col leading-tight">
                    <span className="text-[11px] font-bold tracking-[0.14em] text-[#EDE3D2] uppercase">
                      MA, Information Science
                    </span>
                    <span className="mt-0.5 text-[9.5px] font-medium tracking-[0.14em] text-[#B8B2A6] uppercase">
                      University of Dhaka · Alumnus
                    </span>
                  </div>
                </li>
              </ol>

              <span
                aria-hidden="true"
                className="my-3 h-px w-14 bg-[#1E293B]"
              />

              <p className="font-editorial text-[16px] leading-snug italic text-[#B8B2A6]">
                Building enduring partnerships.
              </p>

              <span className="mt-2 text-[9.5px] font-bold tracking-[0.2em] text-[#EDE3D2] uppercase">
                Always in Progress
              </span>
            </div>
          </div>
        </div>

        {/* z-[20]: Bottom Anchor Bar */}
        <div
          data-hero-anchor
          className="relative z-[20] w-full shrink-0 border-t border-[#1E293B] bg-[#0B0F19]"
        >
          <div className="mx-auto max-w-[1480px] px-4 py-2.5 sm:px-8 lg:grid lg:min-h-[52px] lg:grid-cols-[1fr_auto_1fr] lg:items-center lg:gap-4 lg:px-12">
            {/* Left: Chapter Index */}
            <div className="hidden shrink-0 items-center gap-2.5 justify-self-start whitespace-nowrap lg:flex">
              <span
                aria-hidden="true"
                className="h-2 w-2 shrink-0 rounded-full bg-[#3B82F6] ring-4 ring-[#3B82F6]/20"
              />
              <span className="text-[10px] font-semibold tracking-[0.22em] text-[#B8B2A6] uppercase">
                001 <span className="mx-1 text-[#334155]">/</span> Overview
              </span>
            </div>

            {/* Center: Action Bar */}
            <div className="grid w-full grid-cols-2 items-center gap-2.5 sm:flex sm:w-auto sm:items-center sm:justify-center sm:gap-6 lg:justify-self-center">
              <a
                id="hero-explore-cta"
                href="#practice"
                onClick={(e) => {
                  e.preventDefault();
                  scrollTo("#practice", -64);
                }}
                className="editorial-link inline-flex h-11 w-full shrink-0 items-center justify-center gap-1.5 border border-[#1E293B] bg-[#111827] px-3 text-xs font-bold tracking-[0.12em] whitespace-nowrap text-[#EDE3D2] uppercase transition-colors duration-200 hover:border-[#3B82F6] hover:text-[#8BB8FF] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3B82F6] focus-visible:ring-offset-2 focus-visible:ring-offset-[#0B0F19] sm:h-auto sm:w-auto sm:border-0 sm:bg-transparent sm:px-0 sm:py-1 sm:text-[10px] sm:tracking-[0.2em]"
              >
                <span>
                  Explore <span className="hidden sm:inline">Selected </span>
                  Work
                </span>
                <ArrowUpRight
                  className="h-3.5 w-3.5 shrink-0 text-[#8BB8FF]"
                  aria-hidden="true"
                />
              </a>

              <Magnetic className="flex w-full sm:inline-flex sm:w-auto">
                <a
                  id="hero-resume-cta"
                  href={portfolioData.identity.resumeUrl}
                  download={portfolioData.identity.resumeFilename}
                  className="group inline-flex h-11 w-full shrink-0 items-center justify-center gap-1.5 rounded-full bg-[#3B82F6] px-3 text-xs font-bold tracking-[0.12em] whitespace-nowrap text-[#F8FAFC] uppercase shadow-[0_8px_24px_-8px_rgba(59,130,246,0.65)] transition-all duration-200 hover:bg-[#60A5FA] hover:shadow-[0_12px_28px_-8px_rgba(96,165,250,0.75)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8BB8FF] focus-visible:ring-offset-2 focus-visible:ring-offset-[#0B0F19] sm:h-auto sm:w-auto sm:gap-2.5 sm:py-1.5 sm:pr-2.5 sm:pl-2 sm:text-[10.5px] sm:tracking-[0.16em]"
                >
                  <span className="hidden rounded-full bg-[#0B0F19]/35 px-2 py-0.5 text-[9px] font-bold tracking-[0.1em] text-[#EDE3D2] sm:inline-block">
                    PDF
                  </span>
                  <span className="sm:hidden">Resume PDF</span>
                  <span className="hidden sm:inline">Download Resume</span>
                  <Download className="h-3.5 w-3.5 shrink-0 sm:hidden" aria-hidden="true" />
                  <span className="hidden h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#0B0F19] text-[#8BB8FF] transition-transform duration-200 group-hover:translate-y-0.5 sm:flex">
                    <Download className="h-3 w-3" aria-hidden="true" />
                  </span>
                </a>
              </Magnetic>
            </div>

            {/* Right: Story Continues */}
            <a
              href="#about"
              onClick={(e) => {
                e.preventDefault();
                scrollTo("#about", -64);
              }}
              className="hidden shrink-0 items-center gap-2 justify-self-end rounded-sm text-[10px] font-semibold tracking-[0.2em] whitespace-nowrap text-[#B8B2A6] uppercase transition-colors duration-200 hover:text-[#8BB8FF] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3B82F6] focus-visible:ring-offset-2 focus-visible:ring-offset-[#0B0F19] lg:inline-flex"
            >
              <ArrowDown
                className="h-3.5 w-3.5 shrink-0 text-[#3B82F6]"
                aria-hidden="true"
              />
              <span>The Story Continues</span>
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
