"use client";

import React, {
  useCallback,
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import { createPortal } from "react-dom";
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Calendar,
  Layers,
  X,
} from "lucide-react";
import { portfolioData, type PracticeShowcase } from "@/data/portfolio";
import { SectionFolio } from "@/components/layout/SectionFolio";
import { PracticeDiagram } from "@/components/visuals/PracticeDiagrams";
import { Magnetic } from "@/components/ui/Magnetic";
import { useSmoothScroll } from "@/components/providers/SmoothScrollProvider";
import { useSound } from "@/components/providers/SoundProvider";
import { handleSpotlightMove } from "@/lib/spotlight";
import { useSectionReveal } from "@/hooks/useSectionReveal";
import { gsap } from "@/lib/gsap";

const AUTO_FLIP_MS = 5000;
const FLIP_DURATION_MS = 560;

function subscribeReducedMotion(callback: () => void) {
  if (typeof window === "undefined") return () => {};
  const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
  mq.addEventListener("change", callback);
  return () => mq.removeEventListener("change", callback);
}

function getReducedMotionSnapshot() {
  if (typeof window === "undefined") return false;
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

export function PracticeSection() {
  const sectionRef = useRef<HTMLElement | null>(null);
  const headlineRef = useRef<HTMLHeadingElement | null>(null);
  const modalCardRef = useRef<HTMLDivElement | null>(null);
  const touchStartXRef = useRef<number | null>(null);
  const touchStartYRef = useRef<number | null>(null);
  const didSwipeRef = useRef<boolean>(false);
  const leaveTimerRef = useRef<number | null>(null);

  const [activeIndex, setActiveIndex] = useState<number>(0);
  const [leavingIndex, setLeavingIndex] = useState<number | null>(null);
  const [isPaused, setIsPaused] = useState<boolean>(false);
  const [isInView, setIsInView] = useState<boolean>(false);
  const [selectedProject, setSelectedProject] =
    useState<PracticeShowcase | null>(null);

  const prefersReducedMotion = useSyncExternalStore(
    subscribeReducedMotion,
    getReducedMotionSnapshot,
    () => false
  );

  const projects = portfolioData.practiceShowcases;
  const totalCount = String(projects.length).padStart(2, "0");

  useSectionReveal(sectionRef);

  // Trigger auto-flip as soon as even 5% of the section is in view
  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      ([entry]) => setIsInView(entry.isIntersecting),
      { threshold: 0.05 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    return () => {
      if (leaveTimerRef.current) {
        window.clearTimeout(leaveTimerRef.current);
      }
    };
  }, []);

  const { lockScroll, unlockScroll } = useSmoothScroll();
  const { playTick } = useSound();

  // Butter-smooth 3D Calendar Page-Flip (Zero GSAP/React state clash)
  const goToCard = useCallback(
    (nextIdx: number, userTriggered = true) => {
      if (nextIdx === activeIndex) return;
      if (userTriggered) playTick();

      const prevIdx = activeIndex;
      setLeavingIndex(prevIdx);
      setActiveIndex(nextIdx);

      if (leaveTimerRef.current) {
        window.clearTimeout(leaveTimerRef.current);
      }
      leaveTimerRef.current = window.setTimeout(() => {
        setLeavingIndex(null);
      }, FLIP_DURATION_MS);
    },
    [activeIndex, playTick]
  );

  const handlePrev = useCallback(() => {
    const prevIdx = activeIndex === 0 ? projects.length - 1 : activeIndex - 1;
    goToCard(prevIdx, true);
  }, [activeIndex, projects.length, goToCard]);

  const handleNext = useCallback(() => {
    const nextIdx = activeIndex === projects.length - 1 ? 0 : activeIndex + 1;
    goToCard(nextIdx, true);
  }, [activeIndex, projects.length, goToCard]);

  const openProjectModal = useCallback(
    (project: PracticeShowcase) => {
      playTick();
      setSelectedProject(project);
    },
    [playTick]
  );

  const autoFlipActive =
    isInView && !isPaused && !selectedProject && !prefersReducedMotion;

  // Reliable Auto-Flip every 5s (silent & paused automatically on reduced motion)
  useEffect(() => {
    if (!autoFlipActive) return;

    const timer = window.setTimeout(() => {
      const nextIdx = activeIndex === projects.length - 1 ? 0 : activeIndex + 1;
      goToCard(nextIdx, false);
    }, AUTO_FLIP_MS);

    return () => window.clearTimeout(timer);
  }, [activeIndex, autoFlipActive, goToCard, projects.length]);

  // Modal Escape key, body & Lenis scroll lock, and crisp GSAP entrance
  useEffect(() => {
    if (!selectedProject) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    lockScroll();

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setSelectedProject(null);
      }
    };
    window.addEventListener("keydown", onKeyDown);

    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    let ctx: gsap.Context | undefined;
    if (!prefersReducedMotion && modalCardRef.current) {
      ctx = gsap.context(() => {
        gsap.fromTo(
          modalCardRef.current,
          { y: 18, scale: 0.975, opacity: 0 },
          {
            y: 0,
            scale: 1,
            opacity: 1,
            duration: 0.34,
            ease: "power3.out",
            clearProps: "opacity,transform",
          }
        );
      }, modalCardRef);
    }

    return () => {
      document.body.style.overflow = previousOverflow;
      unlockScroll();
      window.removeEventListener("keydown", onKeyDown);
      ctx?.revert();
    };
  }, [selectedProject, lockScroll, unlockScroll]);

  const handleTouchStart = (e: React.TouchEvent<HTMLDivElement>) => {
    if (e.touches.length !== 1) return;
    touchStartXRef.current = e.touches[0].clientX;
    touchStartYRef.current = e.touches[0].clientY;
    didSwipeRef.current = false;
  };

  const handleTouchEnd = (e: React.TouchEvent<HTMLDivElement>) => {
    if (touchStartXRef.current === null || touchStartYRef.current === null) {
      return;
    }

    const dx = e.changedTouches[0].clientX - touchStartXRef.current;
    const dy = e.changedTouches[0].clientY - touchStartYRef.current;

    touchStartXRef.current = null;
    touchStartYRef.current = null;

    if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy) * 1.2) {
      didSwipeRef.current = true;
      if (dx < 0) {
        handleNext();
      } else {
        handlePrev();
      }
    }
  };

  return (
    <section
      ref={sectionRef}
      id="practice"
      aria-labelledby="practice-heading"
      className="relative overflow-x-clip border-b border-[#1E293B] bg-[#0B0F19]"
    >
      <style>{`
        @keyframes practiceProgress {
          from { transform: scaleX(0); }
          to { transform: scaleX(1); }
        }
      `}</style>

      {/* Subtle Giant Architectural Watermark Behind Deck */}
      <div
        aria-hidden="true"
        className="font-display pointer-events-none absolute top-1/2 left-1/2 hidden -translate-x-1/2 -translate-y-1/2 text-[clamp(10rem,20vw,22rem)] leading-none font-black tracking-[-0.04em] whitespace-nowrap text-[#F3DEC4]/[0.02] select-none lg:block"
      >
        WORK IN MOTION
      </div>

      <div className="mx-auto max-w-[1480px] px-5 py-16 sm:px-8 sm:py-20 lg:px-12 lg:py-24">
        {/* Chapter Folio */}
        <div data-reveal-item>
          <SectionFolio
            chapter="006"
            label="Practice · Selected Work"
            metaRight={`Project Archive · 01 — ${totalCount}`}
          />
        </div>

        {/* Editorial Header */}
        <div className="mt-10 grid grid-cols-1 gap-8 lg:mt-14 lg:grid-cols-12 lg:items-end lg:gap-12">
          <div data-reveal-item className="lg:col-span-7">
            <div className="flex items-center gap-2.5">
              <span aria-hidden="true" className="text-xs text-[#3B82F6]">
                ✦
              </span>
              <span className="folio-label text-[#B8B2A6]">
                Selected Practice{" "}
                <span className="mx-1 text-[#334155]">/</span> Verified Dossiers
              </span>
            </div>

            <h2
              ref={headlineRef}
              id="practice-heading"
              className="mt-4 flex flex-col gap-1 will-change-transform"
            >
              <span className="block overflow-hidden">
                <span
                  data-headline-line
                  className="font-display block text-[clamp(3.25rem,7.6vw,6.1rem)] leading-[0.90] font-black tracking-[-0.02em] text-[#F3DEC4]"
                >
                  THE WORK
                </span>
              </span>
              <span className="block overflow-hidden">
                <span
                  data-headline-line="1"
                  className="flex flex-wrap items-baseline gap-x-4"
                >
                  <span className="font-editorial text-[clamp(2.75rem,6.2vw,5rem)] leading-[0.88] font-light tracking-[-0.02em] italic text-[#8BB8FF]">
                    in
                  </span>
                  <span className="font-display text-[clamp(3.25rem,7.6vw,6.1rem)] leading-[0.90] font-black tracking-[-0.02em] text-[#F3DEC4]">
                    MOTION<span className="text-[#3B82F6]">.</span>
                  </span>
                </span>
              </span>
            </h2>
          </div>

          <div
            data-reveal-item
            className="flex flex-col justify-between gap-4 border-l border-[#1E293B] pl-5 lg:col-span-5"
          >
            <p className="text-[15px] leading-[1.75] text-[#B8B2A6]">
              Commercial stewardship, B2B pipeline engineering, freelance
              product delivery, and institutional knowledge governance.{" "}
              <span className="font-editorial text-[19px] italic text-[#8BB8FF]">
                Hover to pause, swipe to flip, or open any dossier to inspect
                deliverables.
              </span>
            </p>
            <div className="flex items-center gap-4 text-[10.5px] font-semibold tracking-[0.18em] text-[#8E887E] uppercase">
              <span className="font-display text-2xl leading-none font-black text-[#60A5FA]">
                {totalCount}
              </span>
              <span>Curated Practice Dossiers</span>
            </div>
          </div>
        </div>

        {/* Interactive Deck Wrapper (Mouse-only hover pause so mobile taps never stick) */}
        <div
          onPointerEnter={(e) => {
            if (e.pointerType === "mouse") setIsPaused(true);
          }}
          onPointerLeave={(e) => {
            if (e.pointerType === "mouse") setIsPaused(false);
          }}
        >
          {/* Direct Index Selector Pills */}
          <div
            data-reveal-item
            role="tablist"
            aria-label="Select practice dossier"
            className="no-scrollbar -mx-5 mt-10 flex flex-nowrap items-center gap-2 overflow-x-auto border-y border-[#1E293B] px-5 py-4 sm:mx-0 sm:flex-wrap sm:overflow-visible sm:px-0"
          >
            <span className="folio-label mr-2 shrink-0 whitespace-nowrap text-[#8E887E]">
              Archive Index /
            </span>
            {projects.map((project, idx) => {
              const isActive = idx === activeIndex;
              return (
                <button
                  key={project.id}
                  role="tab"
                  type="button"
                  aria-selected={isActive}
                  onClick={() => goToCard(idx)}
                  className={`inline-flex min-h-[40px] shrink-0 items-center gap-2 border px-3.5 py-2 text-[10.5px] font-semibold tracking-[0.15em] whitespace-nowrap uppercase transition-all duration-200 ${
                    isActive
                      ? "border-[#3B82F6] bg-[#3B82F6]/15 text-[#EDE3D2] shadow-[0_0_16px_rgba(59,130,246,0.22)]"
                      : "border-[#1E293B] bg-[#111827] text-[#B8B2A6] hover:border-[#3B82F6]/45 hover:text-[#EDE3D2]"
                  }`}
                >
                  <span className="font-mono text-[#60A5FA]">
                    {project.index}
                  </span>
                  <span>{project.category}</span>
                </button>
              );
            })}
          </div>

          {/* Butter-Smooth 3D Calendar Flip-Deck Stage */}
          <div
            data-reveal-item
            data-reveal-delay="2"
            className="relative mt-8 sm:mt-12"
          >
            <div
              aria-hidden="true"
              className="font-display pointer-events-none absolute inset-x-0 top-1/2 z-0 -translate-y-1/2 text-center text-[clamp(5rem,17vw,15rem)] leading-none font-black tracking-[-0.03em] whitespace-nowrap text-[#F3DEC4]/[0.045] select-none"
            >
              WORK <span className="text-[#3B82F6]/[0.12]">•</span> MOTION
            </div>

            <div
              onTouchStart={handleTouchStart}
              onTouchEnd={handleTouchEnd}
              style={{ perspective: "1600px" }}
              className="relative mx-auto h-[555px] w-full max-w-[1100px] touch-pan-y sm:h-[420px] lg:h-[400px]"
            >
              {projects.map((project, idx) => {
                const offset =
                  (idx - activeIndex + projects.length) % projects.length;
                const isFront = offset === 0;
                const isLeaving = idx === leavingIndex;

                // Pure CSS 3D Calendar Leaf States — Zero Snap, Zero Flash
                const deckStyle = isLeaving
                  ? {
                      zIndex: 50,
                      transform:
                        "translate3d(0, -18px, 0) rotateX(68deg) scale(0.98)",
                      opacity: 0,
                      pointerEvents: "none" as const,
                    }
                  : offset === 0
                    ? {
                        zIndex: 40,
                        transform: "translate3d(0, 0px, 0) rotateX(0deg) scale(1)",
                        opacity: 1,
                        pointerEvents: "auto" as const,
                      }
                    : offset === 1
                      ? {
                          zIndex: 30,
                          transform:
                            "translate3d(0, 16px, 0) rotateX(0deg) scale(0.965)",
                          opacity: 0.78,
                          pointerEvents: "auto" as const,
                        }
                      : offset === 2
                        ? {
                            zIndex: 20,
                            transform:
                              "translate3d(0, 30px, 0) rotateX(0deg) scale(0.93)",
                            opacity: 0.5,
                            pointerEvents: "auto" as const,
                          }
                        : {
                            zIndex: 10,
                            transform:
                              "translate3d(0, 42px, 0) rotateX(0deg) scale(0.895)",
                            opacity: 0.25,
                            pointerEvents: "auto" as const,
                          };

                return (
                  <article
                    key={project.id}
                    onPointerMove={isFront ? handleSpotlightMove : undefined}
                    onClick={() => {
                      if (didSwipeRef.current) {
                        didSwipeRef.current = false;
                        return;
                      }
                      if (isFront) {
                        openProjectModal(project);
                      } else {
                        goToCard(idx);
                      }
                    }}
                    style={{
                      position: "absolute",
                      top: 0,
                      left: 0,
                      right: 0,
                      width: "100%",
                      zIndex: deckStyle.zIndex,
                      transform: deckStyle.transform,
                      opacity: deckStyle.opacity,
                      pointerEvents: deckStyle.pointerEvents,
                      transformOrigin: "top center",
                      backfaceVisibility: "hidden",
                      WebkitBackfaceVisibility: "hidden",
                      transition:
                        "transform 560ms cubic-bezier(0.22, 1, 0.36, 1), opacity 420ms ease",
                    }}
                    className={`spotlight-surface group h-[510px] cursor-pointer overflow-hidden border bg-[#111827] sm:h-[370px] lg:h-[350px] ${
                      isFront
                        ? "border-[#1E293B] shadow-[0_28px_70px_-24px_rgba(0,0,0,0.88)] hover:border-[#3B82F6]"
                        : "border-[#26334a] hover:border-[#3B82F6]/45"
                    }`}
                  >
                    <div className="flex h-full w-full flex-col">
                      {/* Top Editorial Calendar Spine Strip */}
                      <div className="relative z-10 flex items-center justify-between gap-2 border-b border-[#1E293B] bg-[#0B0F19] px-4 py-2.5 sm:px-6">
                        <div className="flex min-w-0 flex-1 items-center gap-2 sm:gap-3">
                          <span className="shrink-0 font-mono text-xs font-bold tracking-[0.14em] text-[#3B82F6]">
                            {project.index}
                          </span>
                          <span className="block min-w-0 truncate text-[10px] font-semibold tracking-[0.14em] whitespace-nowrap text-[#B8B2A6] uppercase sm:text-[11px]">
                            MAINUL <span className="mx-1 text-[#334155]">/</span>{" "}
                            {project.category}
                          </span>
                        </div>
                        <span className="shrink-0 font-mono text-[11px] font-semibold tracking-[0.14em] whitespace-nowrap text-[#8E887E]">
                          {project.index} — {totalCount}
                        </span>
                      </div>

                      <div className="relative z-10 flex h-[calc(100%-39px)] flex-col sm:grid sm:grid-cols-12">
                        {/* Visual preview frame (Compact banner on mobile, full column on sm+) */}
                        <div className="relative flex h-[138px] shrink-0 flex-col justify-between overflow-hidden border-b border-[#1E293B] bg-[#0B0F19] p-2.5 sm:col-span-5 sm:h-auto sm:border-r sm:border-b-0 sm:p-4">
                          <div className="relative h-full w-full overflow-hidden border border-[#1E293B] bg-[#0B0F19] sm:aspect-[16/10] sm:h-auto">
                            <PracticeDiagram
                              variant={project.diagramKey}
                              isActive={isFront}
                            />
                            <div className="absolute top-2 left-2 inline-flex items-center gap-1.5 border border-[#1E293B] bg-[#0B0F19]/90 px-2 py-0.5 text-[8.5px] font-semibold tracking-[0.15em] text-[#EDE3D2] uppercase backdrop-blur-sm sm:top-2.5 sm:left-2.5 sm:text-[9px]">
                              <span
                                aria-hidden="true"
                                className="h-1.5 w-1.5 rounded-full bg-[#3B82F6]"
                              />
                              <span>{project.status}</span>
                            </div>
                          </div>
                          <div className="mt-3 hidden flex-wrap items-center justify-between gap-2 text-[10px] font-medium tracking-[0.14em] text-[#8E887E] uppercase sm:flex">
                            <span>{project.organization}</span>
                            <span>{project.timeline}</span>
                          </div>
                        </div>

                        {/* Dossier summary */}
                        <div className="flex flex-1 flex-col justify-between p-4 sm:col-span-7 sm:p-6">
                          <div>
                            <span className="inline-block border border-[#3B82F6]/40 bg-[#3B82F6]/10 px-2.5 py-0.5 text-[10px] font-semibold tracking-[0.15em] text-[#8BB8FF] uppercase">
                              {project.role}
                            </span>
                            <h3 className="font-display mt-3 text-[clamp(1.65rem,3vw,2.6rem)] leading-[0.94] font-black tracking-[-0.01em] text-[#F3DEC4]">
                              {project.title}
                            </h3>
                            <p className="mt-2.5 line-clamp-3 text-[14px] leading-[1.6] text-[#B8B2A6] sm:line-clamp-none">
                              {project.impactHook}
                            </p>
                            <div className="mt-3.5 flex flex-wrap gap-1.5">
                              {project.tags.map((tag) => (
                                <span
                                  key={tag}
                                  className="border border-[#1E293B] bg-[#0B0F19] px-2 py-1 text-[9.5px] font-semibold tracking-[0.12em] text-[#D6CFC2] uppercase"
                                >
                                  {tag}
                                </span>
                              ))}
                            </div>
                          </div>

                          <div className="mt-4 flex items-center justify-between gap-3 border-t border-[#1E293B] pt-3.5">
                            <span className="font-editorial hidden text-[15px] italic text-[#B8B2A6] lg:inline">
                              {isFront
                                ? "Open the full dossier"
                                : "Bring into focus"}
                            </span>
                            <button
                              id={`inspect-dossier-${project.id}`}
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                goToCard(idx);
                                openProjectModal(project);
                              }}
                              className="inline-flex min-h-[40px] w-full items-center justify-center gap-1.5 border border-[#3B82F6]/60 bg-[#3B82F6]/15 px-4 py-2 text-[10.5px] font-bold tracking-[0.16em] whitespace-nowrap text-[#EDE3D2] uppercase transition-all duration-200 hover:border-[#60A5FA] hover:bg-[#3B82F6] hover:text-white sm:w-auto"
                            >
                              <span>Inspect Dossier</span>
                              <ArrowUpRight className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          </div>

          {/* Single-Row Deck Transport Bar + 2px Auto-Flip Progress Bar */}
          <div
            data-reveal-item
            data-reveal-delay="3"
            className="relative z-50 mx-auto mt-4 max-w-[1100px] overflow-hidden border border-[#1E293B] bg-[#111827]/95 sm:mt-6"
          >
            {/* 2px Live Auto-Flip Indicator */}
            <div aria-hidden="true" className="h-[2px] w-full bg-[#1E293B]/60">
              {isInView && !selectedProject && !prefersReducedMotion && (
                <div
                  key={activeIndex}
                  className="h-full w-full origin-left bg-[#3B82F6]"
                  style={{
                    animation: `practiceProgress ${AUTO_FLIP_MS}ms linear forwards`,
                    animationPlayState: isPaused ? "paused" : "running",
                  }}
                />
              )}
            </div>

            <div className="flex flex-nowrap items-center justify-between gap-2 px-3 py-3 sm:px-7 sm:py-4">
              <button
                id="practice-prev-btn"
                type="button"
                onClick={handlePrev}
                className="inline-flex min-h-[40px] shrink-0 items-center gap-1.5 border border-[#1E293B] bg-[#0B0F19] px-3 py-2 text-[10px] font-bold tracking-[0.14em] text-[#EDE3D2] uppercase transition-colors hover:border-[#3B82F6] hover:text-[#8BB8FF] sm:gap-2 sm:px-4 sm:text-[10.5px]"
              >
                <ArrowLeft className="h-3.5 w-3.5 text-[#3B82F6]" />
                <span>Prev</span>
              </button>

              <div className="flex flex-col items-center sm:flex-row sm:gap-4">
                <span className="font-mono text-[11px] font-bold tracking-[0.16em] whitespace-nowrap text-[#8BB8FF] sm:text-xs">
                  {projects[activeIndex].index} / {totalCount}
                </span>
                <div className="flex items-center">
                  {projects.map((project, idx) => (
                    <button
                      key={project.id}
                      type="button"
                      aria-label={`Focus dossier ${project.index}: ${project.title}`}
                      onClick={() => goToCard(idx)}
                      className="group flex min-h-[40px] items-center justify-center px-1 py-3"
                    >
                      <span
                        className={`block h-1.5 transition-all duration-300 ${
                          idx === activeIndex
                            ? "w-6 bg-[#3B82F6] shadow-[0_0_10px_rgba(59,130,246,0.85)] sm:w-10"
                            : "w-2.5 bg-[#1E293B] group-hover:bg-[#334155] sm:w-4"
                        }`}
                      />
                    </button>
                  ))}
                </div>
              </div>

              <button
                id="practice-next-btn"
                type="button"
                onClick={handleNext}
                className="inline-flex min-h-[40px] shrink-0 items-center gap-1.5 border border-[#1E293B] bg-[#0B0F19] px-3 py-2 text-[10px] font-bold tracking-[0.14em] text-[#EDE3D2] uppercase transition-colors hover:border-[#3B82F6] hover:text-[#8BB8FF] sm:gap-2 sm:px-4 sm:text-[10.5px]"
              >
                <span>Next</span>
                <ArrowRight className="h-3.5 w-3.5 text-[#3B82F6]" />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* SPLIT-SCREEN PROJECT DOSSIER MODAL (Portaled to document.body) */}
      {selectedProject &&
        typeof document !== "undefined" &&
        createPortal(
          <div
            id="project-dossier-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="dossier-modal-title"
            onClick={() => setSelectedProject(null)}
            className="fixed inset-0 z-[100] flex items-center justify-center bg-[#050811]/85 backdrop-blur-md"
          >
          <div
            ref={modalCardRef}
            onClick={(e) => e.stopPropagation()}
            className="fixed inset-3 flex flex-col overflow-hidden border border-[#1E293B] bg-[#0D1322] shadow-[0_32px_90px_-20px_rgba(0,0,0,0.9)] sm:inset-8 lg:relative lg:inset-auto lg:max-h-[90svh] lg:w-full lg:max-w-[1120px]"
          >
            {/* Sticky Modal Top Header Strip */}
            <div className="sticky top-0 z-20 flex shrink-0 items-center justify-between gap-4 border-b border-[#1E293B] bg-[#0B0F19] px-4 py-3.5 sm:px-7 sm:py-4">
              <div className="flex min-w-0 items-center gap-3">
                <span className="h-2 w-2 shrink-0 rounded-full bg-[#3B82F6] ring-4 ring-[#3B82F6]/20" />
                <span className="folio-label truncate text-[#EDE3D2]">
                  Project Dossier{" "}
                  <span className="mx-1.5 text-[#334155]">/</span>{" "}
                  <span className="text-[#8BB8FF]">
                    {selectedProject.index} — {totalCount}
                  </span>
                </span>
              </div>

              <button
                id="close-dossier-modal"
                type="button"
                onClick={() => setSelectedProject(null)}
                aria-label="Close project dossier"
                className="inline-flex min-h-[40px] shrink-0 items-center gap-2 border border-[#1E293B] bg-[#111827] px-3.5 py-2 text-[10px] font-bold tracking-[0.18em] text-[#EDE3D2] uppercase transition-colors hover:border-[#3B82F6] hover:text-[#8BB8FF]"
              >
                <X className="h-3.5 w-3.5" />
                <span>Close</span>
              </button>
            </div>

            {/* Split-Screen Dossier Body */}
            <div
              data-lenis-prevent
              className="ios-touch-scroll grid flex-1 grid-cols-1 overflow-y-auto overscroll-contain lg:grid-cols-12"
            >
              {/* LEFT PANE */}
              <div className="flex flex-col justify-between border-b border-[#1E293B] bg-[#0B0F19]/60 p-5 sm:p-7 lg:col-span-5 lg:border-r lg:border-b-0">
                <div>
                  <div className="relative aspect-[16/10] w-full overflow-hidden border border-[#1E293B] bg-[#0B0F19]">
                    <PracticeDiagram variant={selectedProject.diagramKey} />
                    <div className="absolute top-3 left-3 inline-flex items-center gap-1.5 border border-[#1E293B] bg-[#0B0F19]/90 px-2.5 py-1 text-[9.5px] font-semibold tracking-[0.16em] text-[#EDE3D2] uppercase">
                      <span
                        aria-hidden="true"
                        className="h-1.5 w-1.5 rounded-full bg-[#3B82F6]"
                      />
                      <span>{selectedProject.status}</span>
                    </div>
                  </div>

                  {/* Metadata Ledger */}
                  <dl className="mt-6 divide-y divide-[#1E293B] border-y border-[#1E293B] text-xs">
                    <div className="flex items-center justify-between gap-4 py-3">
                      <dt className="font-semibold tracking-[0.16em] text-[#8E887E] uppercase">
                        Role
                      </dt>
                      <dd className="text-right font-semibold text-[#EDE3D2]">
                        {selectedProject.role}
                      </dd>
                    </div>
                    <div className="flex items-center justify-between gap-4 py-3">
                      <dt className="font-semibold tracking-[0.16em] text-[#8E887E] uppercase">
                        Organization
                      </dt>
                      <dd className="text-right font-medium text-[#D6CFC2]">
                        {selectedProject.organization}
                      </dd>
                    </div>
                    <div className="flex items-center justify-between gap-4 py-3">
                      <dt className="inline-flex items-center gap-1.5 font-semibold tracking-[0.16em] text-[#8E887E] uppercase">
                        <Calendar className="h-3.5 w-3.5 text-[#3B82F6]" />
                        <span>Timeline</span>
                      </dt>
                      <dd className="text-right font-mono text-[#8BB8FF]">
                        {selectedProject.timeline}
                      </dd>
                    </div>
                    <div className="flex items-center justify-between gap-4 py-3">
                      <dt className="inline-flex items-center gap-1.5 font-semibold tracking-[0.16em] text-[#8E887E] uppercase">
                        <Layers className="h-3.5 w-3.5 text-[#3B82F6]" />
                        <span>Category</span>
                      </dt>
                      <dd className="text-right font-medium text-[#D6CFC2]">
                        {selectedProject.category}
                      </dd>
                    </div>
                  </dl>
                </div>

                {/* External Live Link CTA */}
                <div className="mt-6 pt-2">
                  <Magnetic className="flex w-full">
                    <a
                      href={selectedProject.liveUrl}
                      target={selectedProject.isExternal ? "_blank" : undefined}
                      rel={
                        selectedProject.isExternal
                          ? "noopener noreferrer"
                          : undefined
                      }
                      className="group flex min-h-[48px] w-full items-center justify-center gap-2 bg-[#3B82F6] px-5 py-3.5 text-[11px] font-bold tracking-[0.18em] text-[#F8FAFC] uppercase shadow-[0_12px_28px_-10px_rgba(59,130,246,0.65)] transition-colors hover:bg-[#60A5FA]"
                    >
                      <span>Visit Live Project</span>
                      <ArrowUpRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                    </a>
                  </Magnetic>
                  <p className="mt-2 text-center text-[10.5px] text-[#8E887E]">
                    {selectedProject.liveLabel}
                  </p>
                </div>
              </div>

              {/* RIGHT PANE */}
              <div className="flex flex-col gap-7 p-6 sm:p-8 lg:col-span-7">
                <div>
                  <span className="font-editorial text-xl italic text-[#8BB8FF]">
                    {selectedProject.category}
                  </span>
                  <h3
                    id="dossier-modal-title"
                    className="font-display mt-1.5 text-[clamp(2.2rem,4vw,3.3rem)] leading-[0.94] font-black tracking-[-0.015em] text-[#F3DEC4]"
                  >
                    {selectedProject.title}
                  </h3>
                </div>

                {/* 01 / Overview */}
                <div className="border-t border-[#1E293B] pt-5">
                  <span className="folio-label text-[#3B82F6]">
                    01 / Overview
                  </span>
                  <p className="mt-3 text-[14.5px] leading-[1.75] text-[#D6CFC2]">
                    {selectedProject.description}
                  </p>
                </div>

                {/* 02 / Strategic Challenge & Solution */}
                <div className="grid grid-cols-1 gap-4 border-t border-[#1E293B] pt-5 sm:grid-cols-2">
                  <div className="border border-[#1E293B] bg-[#0B0F19]/75 p-4">
                    <span className="text-[10px] font-bold tracking-[0.18em] text-[#8E887E] uppercase">
                      Strategic Challenge
                    </span>
                    <p className="mt-2.5 text-[13.5px] leading-[1.68] text-[#B8B2A6]">
                      {selectedProject.challenge}
                    </p>
                  </div>

                  <div className="border border-[#3B82F6]/30 bg-[#111827] p-4">
                    <span className="text-[10px] font-bold tracking-[0.18em] text-[#8BB8FF] uppercase">
                      Strategic Solution
                    </span>
                    <p className="mt-2.5 text-[13.5px] leading-[1.68] text-[#D6CFC2]">
                      {selectedProject.solution}
                    </p>
                  </div>
                </div>

                {/* 03 / Key Deliverables */}
                <div className="border-t border-[#1E293B] pt-5">
                  <span className="folio-label text-[#3B82F6]">
                    02 / Key Deliverables
                  </span>
                  <ol className="mt-3 divide-y divide-[#1E293B]/80 border-b border-[#1E293B]/80">
                    {selectedProject.deliverables.map((item) => (
                      <li
                        key={item.index}
                        className="flex items-start gap-3.5 py-3 text-[13.5px] leading-[1.65] text-[#D6CFC2]"
                      >
                        <span className="font-display mt-0.5 shrink-0 text-lg leading-none font-black text-[#3B82F6]">
                          {item.index}
                        </span>
                        <span>{item.text}</span>
                      </li>
                    ))}
                  </ol>
                </div>

                {/* 04 / Tech & Discipline Stack */}
                <div>
                  <span className="folio-label text-[#8E887E]">
                    03 / Stack &amp; Capabilities
                  </span>
                  <div className="mt-3 flex flex-wrap gap-2">
                    {selectedProject.tags.map((tag) => (
                      <span
                        key={tag}
                        className="border border-[#1E293B] bg-[#0B0F19] px-3 py-1.5 text-[10.5px] font-semibold tracking-[0.14em] text-[#EDE3D2] uppercase"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>,
          document.body
        )}
    </section>
  );
}
