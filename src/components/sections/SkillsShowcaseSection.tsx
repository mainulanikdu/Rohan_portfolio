"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { ArrowLeft, ArrowRight, Pause, Play } from "lucide-react";
import {
  portfolioData,
  type SpatialSkillCategory,
} from "@/data/portfolio";
import { SectionFolio } from "@/components/layout/SectionFolio";
import { useSectionReveal } from "@/hooks/useSectionReveal";
import {
  PillarArtifact3D,
  type PillarArtifactVariant,
} from "@/components/ui/PillarArtifacts3D";

const PILLAR_ARTIFACTS: readonly PillarArtifactVariant[] = [
  "vault",
  "funnel",
  "orrery",
];

const CATEGORIES: { id: SpatialSkillCategory; code: string; label: string }[] =
  [
    { id: "All", code: "00", label: "All Skills" },
    { id: "Commercial", code: "01", label: "Commercial" },
    { id: "Web & Product", code: "02", label: "Web & Product" },
    { id: "Data & Systems", code: "03", label: "Data & Systems" },
  ];

const TELEMETRY_LINES = [
  "pipeline.qualify({ vertical: 'IT_SERVICES', stage: 'DISCOVERY' })",
  "keyAccount.steward({ retention: 'HIGH', slaHours: '<24' })",
  "const scope = negotiate(clientGoals, deliveryTimeline);",
  "gsap.registerPlugin(ScrollTrigger); // 60fps choreography",
  "supabase.from('accounts').select('health, milestones')",
  "marc21.catalog({ institution: 'DU_LIBRARY', standard: 'OPAC' })",
  "export const stack = ['Next.js', 'TypeScript', 'Tailwind v4'];",
  "forecast.weightedPipeline({ quarter: 'Q4', currency: 'USD' })",
  "delivery.sync(['engineering', 'design', 'client_leadership'])",
  "seo.schema({ type: 'Person', alumniOf: 'University of Dhaka' })",
];

export function SkillsShowcaseSection() {
  const sectionRef = useRef<HTMLElement | null>(null);
  const stageRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const wordLayerRef = useRef<HTMLDivElement | null>(null);

  const [category, setCategory] = useState<SpatialSkillCategory>("All");
  const [activeIndex, setActiveIndex] = useState<number>(0);
  const [isPlaying, setIsPlaying] = useState<boolean>(true);
  const reducedMotion = false;
  const flowRefs = useRef<(HTMLSpanElement | null)[]>([]);

  const isPlayingRef = useRef(isPlaying);
  const isVisibleRef = useRef(true);
  const safeActiveIndexRef = useRef(0);
  const streamPosRef = useRef(0);
  const targetPosRef = useRef<number | null>(null);
  const lastSyncedIdxRef = useRef(0);
  const pointerRef = useRef({ tx: 0, ty: 0, cx: 0, cy: 0 });
  const scrollBoostRef = useRef(0);
  const lastScrollYRef = useRef(0);

  useEffect(() => {
    isPlayingRef.current = isPlaying;
  }, [isPlaying]);

  const filteredTerms = useMemo(() => {
    const terms = portfolioData.competencies.spatialTerms;
    if (category === "All") return terms;
    return terms.filter((t) => t.category === category);
  }, [category]);

  const safeActiveIndex =
    filteredTerms.length > 0 ? activeIndex % filteredTerms.length : 0;
  const activeTerm = filteredTerms[safeActiveIndex] ?? filteredTerms[0];
  useEffect(() => {
    safeActiveIndexRef.current = safeActiveIndex;
  }, [safeActiveIndex]);

  useSectionReveal(sectionRef);

  // Continuous FAR (-650px) -> CENTER (0px) -> PAST VIEWER (+260px) 3D Z-axis fly-through
  useEffect(() => {
    let raf = 0;
    let last = performance.now();
    const count = filteredTerms.length;
    if (count === 0) return;

    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;

      if (targetPosRef.current !== null) {
        const diff = targetPosRef.current - streamPosRef.current;
        if (Math.abs(diff) < 0.004) {
          streamPosRef.current = targetPosRef.current;
          targetPosRef.current = null;
        } else {
          streamPosRef.current += diff * Math.min(1, dt * 8.5);
        }
      } else if (isPlayingRef.current && count > 1) {
        streamPosRef.current += dt * 0.60;
      } else {
        const snap = Math.round(streamPosRef.current);
        const diff = snap - streamPosRef.current;
        if (Math.abs(diff) > 0.002) {
          streamPosRef.current += diff * Math.min(1, dt * 10);
        } else {
          streamPosRef.current = snap;
        }
      }

      const nearest = ((Math.round(streamPosRef.current) % count) + count) % count;
      if (nearest !== lastSyncedIdxRef.current) {
        lastSyncedIdxRef.current = nearest;
        setActiveIndex(nearest);
      }

      const stage = stageRef.current;
      const w = stage ? stage.clientWidth : 1000;
      const h = stage ? stage.clientHeight : 400;
      const farSpan = Math.min(4.2, Math.max(1.6, count * 0.55));

      for (let i = 0; i < count; i++) {
        const el = flowRefs.current[i];
        if (!el) continue;

        let d = ((i - streamPosRef.current) % count + count) % count;
        if (d > count / 2) d -= count;

        let x = 0;
        let y = -18;
        let z = 0;
        let scale = 1;
        let opacity = 1;
        let blur = 0;

        if (d >= 0) {
          const t = Math.min(1, d / farSpan);
          z = -650 * Math.pow(t, 0.92);
          opacity = d > farSpan ? 0 : Math.max(0, 1 - Math.pow(t, 0.72) * 0.88);
          blur = Math.min(4.5, t * 4.5);
          const spread = Math.sin(Math.min(1, d / 1.4) * (Math.PI / 2));
          x = Math.sin(i * 2.3 + 0.6) * spread * Math.min(w * 0.22, 220);
          y = -18 + Math.cos(i * 1.9) * spread * (h * 0.16);
        } else {
          const nearSpan = 1.05;
          const t = Math.min(1, -d / nearSpan);
          z = 260 * t;
          scale = 1 + t * 0.35;
          opacity = Math.max(0, 1 - Math.pow(t, 0.75));
          blur = t * 3.5;
          y = -18 - t * 14;
        }

        const isFocal = Math.abs(d) < 0.32;
        el.style.transform = `translate(-50%, -50%) translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, ${z.toFixed(1)}px) scale(${scale.toFixed(3)})`;
        el.style.opacity = opacity.toFixed(3);
        el.style.filter = blur > 0.15 ? `blur(${blur.toFixed(2)}px)` : "none";
        el.style.color = isFocal ? "#F3DEC4" : "#93B4E8";
        el.style.zIndex = isFocal ? "20" : String(Math.max(1, Math.round(15 - Math.abs(d) * 2)));
      }

      raf = requestAnimationFrame(tick);
    };

    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [filteredTerms]);

  // Lightweight 60fps Three.js WebGL Z-Axis Depth Field + Cursor & Scroll-Velocity Reactor
  useEffect(() => {
    const stageEl = stageRef.current;
    const canvasEl = canvasRef.current;
    if (!stageEl || !canvasEl || reducedMotion) return;


    const onPointerMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      const rect = stageEl.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      pointerRef.current.tx = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
      pointerRef.current.ty = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
    };

    const onPointerLeave = () => {
      pointerRef.current.tx = 0;
      pointerRef.current.ty = 0;
    };

    lastScrollYRef.current = window.scrollY;
    const onScroll = () => {
      const currentY = window.scrollY;
      const delta = Math.abs(currentY - lastScrollYRef.current);
      lastScrollYRef.current = currentY;
      scrollBoostRef.current = Math.min(2.8, scrollBoostRef.current + delta * 0.02);
    };

    stageEl.addEventListener("pointermove", onPointerMove, { passive: true });
    stageEl.addEventListener("pointerleave", onPointerLeave);
    window.addEventListener("scroll", onScroll, { passive: true });

    let renderer: THREE.WebGLRenderer | null = null;
    let geometry: THREE.BufferGeometry | null = null;
    let material: THREE.PointsMaterial | null = null;
    let rafId = 0;

    try {
      const scene = new THREE.Scene();
      const width = stageEl.clientWidth || 1200;
      const height = stageEl.clientHeight || 460;

      const camera = new THREE.PerspectiveCamera(58, width / height, 1, 900);
      camera.position.z = 260;

      renderer = new THREE.WebGLRenderer({
        canvas: canvasEl,
        alpha: true,
        antialias: false,
        powerPreference: "high-performance",
      });
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      renderer.setSize(width, height, false);

      // 160 lightweight Cobalt & Ice particles streaming cleanly from FAR -> NEAR
      const particleCount = 160;
      const positions = new Float32Array(particleCount * 3);
      const colors = new Float32Array(particleCount * 3);
      const cPrimary = new THREE.Color("#3B82F6");
      const cBright = new THREE.Color("#60A5FA");
      const cSlate = new THREE.Color("#334155");

      for (let i = 0; i < particleCount; i++) {
        positions[i * 3] = (Math.random() - 0.5) * 620;
        positions[i * 3 + 1] = (Math.random() - 0.5) * 320;
        positions[i * 3 + 2] = Math.random() * 520 - 300;

        const pick = i % 5 === 0 ? cBright : i % 2 === 0 ? cPrimary : cSlate;
        colors[i * 3] = pick.r;
        colors[i * 3 + 1] = pick.g;
        colors[i * 3 + 2] = pick.b;
      }

      geometry = new THREE.BufferGeometry();
      geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
      geometry.setAttribute("color", new THREE.BufferAttribute(colors, 3));

      material = new THREE.PointsMaterial({
        size: 2.6,
        vertexColors: true,
        transparent: true,
        opacity: 0.72,
        depthWrite: false,
      });

      const points = new THREE.Points(geometry, material);
      scene.add(points);

      const handleResize = () => {
        if (!renderer || !stageEl) return;
        const w = stageEl.clientWidth || 1200;
        const h = stageEl.clientHeight || 460;
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
        renderer.setSize(w, h, false);
      };
      window.addEventListener("resize", handleResize);

      const animate = () => {
        rafId = window.requestAnimationFrame(animate);
        if (!isVisibleRef.current) return;

        // Smooth damped cursor & scroll-velocity interpolation
        const p = pointerRef.current;
        p.cx += (p.tx - p.cx) * 0.08;
        p.cy += (p.ty - p.cy) * 0.08;
        scrollBoostRef.current *= 0.92;

        // Apply subtle 3D perspective tilt to CSS typographic word layer
        if (wordLayerRef.current) {
          const rotY = p.cx * 5.5;
          const rotX = -p.cy * 4;
          wordLayerRef.current.style.transform = `rotateX(${rotX.toFixed(2)}deg) rotateY(${rotY.toFixed(2)}deg)`;
        }

        // Advance WebGL Z-axis particles smoothly
        if (geometry && renderer) {
          const speed = (isPlayingRef.current ? 1.15 : 0.18) + scrollBoostRef.current;
          const posAttr = geometry.attributes.position as THREE.BufferAttribute;
          const arr = posAttr.array as Float32Array;
          for (let i = 0; i < particleCount; i++) {
            const zIdx = i * 3 + 2;
            arr[zIdx] += speed;
            if (arr[zIdx] > 230) {
              arr[zIdx] = -300;
            }
          }
          posAttr.needsUpdate = true;

          camera.position.x = p.cx * 28;
          camera.position.y = -p.cy * 16;
          camera.lookAt(0, 0, -40);
          renderer.render(scene, camera);
        }
      };

      rafId = window.requestAnimationFrame(animate);

      return () => {
        window.cancelAnimationFrame(rafId);
        window.removeEventListener("resize", handleResize);
        stageEl.removeEventListener("pointermove", onPointerMove);
        stageEl.removeEventListener("pointerleave", onPointerLeave);
        window.removeEventListener("scroll", onScroll);
        
        geometry?.dispose();
        material?.dispose();
        renderer?.dispose();
      };
    } catch {
      // Graceful fallback if WebGL is unavailable in headless/restricted contexts
      return () => {
        stageEl.removeEventListener("pointermove", onPointerMove);
        stageEl.removeEventListener("pointerleave", onPointerLeave);
        window.removeEventListener("scroll", onScroll);
        
      };
    }
  }, [reducedMotion]);

  const handleCategoryChange = (nextCategory: SpatialSkillCategory) => {
    streamPosRef.current = 0;
    targetPosRef.current = null;
    lastSyncedIdxRef.current = 0;
    setCategory(nextCategory);
    setActiveIndex(0);
  };

  const handlePrev = () => {
    const count = filteredTerms.length;
    if (count === 0) return;
    const base = targetPosRef.current ?? Math.round(streamPosRef.current);
    targetPosRef.current = base - 1;
    const nextIdx = ((Math.round(targetPosRef.current) % count) + count) % count;
    lastSyncedIdxRef.current = nextIdx;
    setActiveIndex(nextIdx);
  };

  const handleNext = () => {
    const count = filteredTerms.length;
    if (count === 0) return;
    const base = targetPosRef.current ?? Math.round(streamPosRef.current);
    targetPosRef.current = base + 1;
    const nextIdx = ((Math.round(targetPosRef.current) % count) + count) % count;
    lastSyncedIdxRef.current = nextIdx;
    setActiveIndex(nextIdx);
  };

  const totalStr = String(filteredTerms.length).padStart(2, "0");
  const currentStr = String(safeActiveIndex + 1).padStart(2, "0");

  return (
    <section
      ref={sectionRef}
      id="competencies"
      aria-labelledby="skills-heading"
      className="relative overflow-x-clip border-b border-[#1E293B] bg-[#0B0F19]"
    >
      {/* Subtle Architectural Chapter Watermark */}
      <div
        aria-hidden="true"
        className="font-display pointer-events-none absolute top-24 right-6 hidden text-[clamp(14rem,24vw,26rem)] leading-none font-black tracking-[-0.06em] text-[#F3DEC4]/[0.02] select-none lg:block"
      >
        04
      </div>

      <div className="mx-auto max-w-[1480px] px-5 py-16 sm:px-8 sm:py-20 lg:px-12 lg:py-24">
        {/* Chapter Folio */}
        <div data-reveal-item>
          <SectionFolio
            chapter="04"
            label="Skills · Capabilities & Tech Stack"
            metaRight="Multi-Depth Z-Axis · Live Transmission"
          />
        </div>

        {/* Editorial Header */}
        <div className="mt-10 grid grid-cols-1 gap-8 lg:mt-14 lg:grid-cols-12 lg:items-end lg:gap-12">
          <div data-reveal-item className="lg:col-span-7">
            <div className="flex items-center gap-2.5">
              <span aria-hidden="true" className="text-xs text-[#3B82F6]">
                ✦
              </span>
              <span className="folio-label text-[#94A3B8]">
                Commercial &amp; Technical Matrix{" "}
                <span className="mx-1 text-[#334155]">/</span> Stack
              </span>
            </div>

            <h2 id="skills-heading" className="mt-4 flex flex-col gap-1">
              <span className="block overflow-hidden">
                <span data-headline-line className="font-display block text-[clamp(3.25rem,7.6vw,6.1rem)] leading-[0.90] font-black tracking-[-0.02em] text-[#F3DEC4]">
                  CAPABILITIES
                </span>
              </span>
              <span className="block overflow-hidden">
                <span data-headline-line="1" className="flex flex-wrap items-baseline gap-x-4">
                  <span className="font-editorial text-[clamp(2.75rem,6.2vw,5rem)] leading-[0.88] font-light tracking-[-0.02em] italic text-[#93B4E8]">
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
            <p className="text-[15px] leading-[1.75] text-[#94A3B8]">
              {portfolioData.competencies.subtitle}
            </p>
            <div className="flex items-center gap-4 text-[10.5px] font-semibold tracking-[0.18em] text-[#64748B] uppercase">
              <span className="font-display text-2xl leading-none font-black text-[#60A5FA]">
                {String(portfolioData.competencies.spatialTerms.length).padStart(
                  2,
                  "0"
                )}
              </span>
              <span>Active Capabilities &amp; Systems</span>
            </div>
          </div>
        </div>

        {/* Discipline Filter Bar (Horizontally scrollable on mobile with no-scrollbar) */}
        <div
          data-reveal-item
          role="tablist"
          aria-label="Filter capabilities stream"
          className="no-scrollbar -mx-5 mt-10 flex flex-nowrap items-center gap-2 overflow-x-auto border-y border-[#1E293B] px-5 py-4 sm:mx-0 sm:flex-wrap sm:overflow-visible sm:px-0"
        >
          <span className="folio-label mr-2 shrink-0 whitespace-nowrap text-[#64748B]">
            01 / Filter
          </span>
          {CATEGORIES.map((cat) => {
            const isSelected = category === cat.id;
            return (
              <button
                key={cat.id}
                role="tab"
                type="button"
                aria-selected={isSelected}
                onClick={() => handleCategoryChange(cat.id)}
                className={`inline-flex min-h-[40px] shrink-0 items-center gap-2 border px-3.5 py-2 text-[10.5px] font-semibold tracking-[0.15em] whitespace-nowrap uppercase transition-all duration-200 ${
                  isSelected
                    ? "border-[#3B82F6] bg-[#3B82F6]/15 text-[#F8FAFC] shadow-[0_0_16px_rgba(59,130,246,0.22)]"
                    : "border-[#1E293B] bg-[#111827] text-[#94A3B8] hover:border-[#3B82F6]/45 hover:text-[#F8FAFC]"
                }`}
              >
                <span className="font-mono text-[#60A5FA]">{cat.code}</span>
                <span>{cat.label}</span>
              </button>
            );
          })}
        </div>

        {/* INTERACTIVE 3D MULTI-DEPTH Z-AXIS STAGE */}
        <div
          data-reveal-item
          className="mt-8 overflow-hidden border border-[#1E293B] bg-[#0B0F19]"
        >
          {/* Stage Top Telemetry Header */}
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#1E293B] bg-[#111827]/80 px-4 py-3 sm:px-7">
            <div className="flex items-center gap-2.5">
              <span
                aria-hidden="true"
                className={`h-2 w-2 rounded-full ${
                  isPlaying && !reducedMotion
                    ? "bg-[#3B82F6] shadow-[0_0_10px_rgba(59,130,246,0.95)]"
                    : "bg-[#64748B]"
                }`}
              />
              <span className="text-[9.5px] font-semibold tracking-[0.2em] text-[#F8FAFC] uppercase sm:text-[10px]">
                Live Capability Transmission
              </span>
            </div>

            <span className="text-[9.5px] font-semibold tracking-[0.2em] text-[#60A5FA] uppercase sm:text-[10px]">
              Multi-Depth / Z-Axis ↗
            </span>
          </div>

          {/* 3D Perspective Viewport (Clean mobile framing h-[300px] sm:h-[380px] lg:h-[480px]) */}
          <div
            ref={stageRef}
            className="relative flex h-[300px] w-full items-center justify-center overflow-hidden bg-[#080C15] sm:h-[380px] lg:h-[480px]"
            style={{ perspective: "1100px" }}
          >
            {/* Lightweight Three.js WebGL Z-Axis Particle Field */}
            <canvas
              ref={canvasRef}
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 z-0 h-full w-full"
            />

            {/* Soft Center Electric Cobalt Depth Aura */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute top-1/2 left-1/2 z-[1] h-[260px] w-[260px] -translate-x-1/2 -translate-y-1/2 rounded-full sm:h-[390px] sm:w-[390px] lg:h-[460px] lg:w-[460px]"
              style={{
                background:
                  "radial-gradient(circle, rgba(59,130,246,0.22) 0%, rgba(29,78,216,0.06) 52%, transparent 74%)",
              }}
            />

            {/* Faint Ambient Strategy / Code Telemetry Backdrop */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 z-[2] grid grid-cols-1 gap-x-8 gap-y-4 overflow-hidden p-5 font-mono text-[10.5px] leading-relaxed text-[#60A5FA]/[0.11] select-none sm:grid-cols-2 sm:p-6 sm:text-[11px] lg:grid-cols-3"
            >
              {TELEMETRY_LINES.map((line, i) => (
                <div
                  key={line}
                  className={i % 2 === 0 ? "opacity-90" : "opacity-60"}
                >
                  {line}
                </div>
              ))}
            </div>

            {/* Hardware-Accelerated 3D Z-Axis Typographic Planes */}
            <div
              ref={wordLayerRef}
              className="relative z-10 flex h-full w-full items-center justify-center will-change-transform"
              style={{ transformStyle: "preserve-3d" }}
            >
              {filteredTerms.map((term, i) => (
                <span
                  key={`flow-${term.id}`}
                  ref={(el) => {
                    flowRefs.current[i] = el;
                  }}
                  aria-hidden={i !== safeActiveIndex}
                  className="font-display pointer-events-none absolute top-1/2 left-1/2 px-3 text-center text-[clamp(2.4rem,7.6vw,6rem)] leading-[0.9] font-black tracking-[-0.015em] whitespace-nowrap text-[#F3DEC4] [text-shadow:0_8px_40px_rgba(59,130,246,0.42)] will-change-transform"
                >
                  {term.label}
                </span>
              ))}
            </div>

            {/* Minimalist Single-Line Active Focal Caption */}
            {activeTerm && (
              <div className="pointer-events-none absolute inset-x-0 bottom-4 z-20 mx-auto flex max-w-[740px] items-center justify-center gap-3 px-5 text-center sm:bottom-6">
                <span className="shrink-0 font-mono text-[10px] font-bold tracking-[0.2em] text-[#60A5FA] uppercase">
                  {activeTerm.index} · {activeTerm.category}
                </span>
                <span aria-hidden="true" className="text-[#334155]">
                  —
                </span>
                <p className="truncate text-[12.5px] tracking-[0.01em] text-[#CBD5E1] sm:text-[13.5px]">
                  {activeTerm.detail}
                </p>
              </div>
            )}

            {/* Left Depth Axis Indicator (FAR <-> NEAR) */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute bottom-5 left-5 z-20 hidden items-center gap-2.5 text-[9.5px] font-semibold tracking-[0.22em] text-[#64748B] uppercase md:flex"
            >
              <span>FAR</span>
              <span className="h-px w-10 bg-gradient-to-r from-[#1E293B] to-[#3B82F6]" />
              <span className="text-[#60A5FA]">NEAR</span>
            </div>

            {/* Right Active Node Counter */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute right-5 bottom-5 z-20 hidden font-mono text-sm font-bold tracking-[0.14em] text-[#60A5FA] md:block"
            >
              {currentStr} / {totalStr}
            </div>
          </div>

          {/* Interactive HUD Transport Bar (Compact & thumb-friendly on mobile) */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#1E293B] bg-[#111827] px-4 py-3.5 sm:px-7 sm:py-4">
            <div className="hidden items-center gap-3 sm:flex">
              <span className="folio-label text-[#64748B]">
                The Technologies
              </span>
              <span className="text-[#334155]">·</span>
              <span className="font-editorial text-[17px] italic text-[#94A3B8]">
                Many disciplines. One direction.{" "}
                <span className="text-[#60A5FA]">Always moving forward.</span>
              </span>
            </div>

            <div className="grid w-full grid-cols-3 gap-2 sm:flex sm:w-auto sm:items-center">
              <button
                id="skills-prev-btn"
                type="button"
                onClick={handlePrev}
                className="inline-flex min-h-[40px] items-center justify-center gap-1.5 border border-[#1E293B] bg-[#0B0F19] px-3 py-2 text-[10px] font-bold tracking-[0.15em] text-[#F8FAFC] uppercase transition-colors hover:border-[#3B82F6] hover:text-[#60A5FA] sm:min-h-0 sm:px-3.5 sm:text-[10.5px]"
              >
                <ArrowLeft className="h-3.5 w-3.5 text-[#3B82F6]" />
                <span>Prev</span>
              </button>

              <button
                id="skills-play-toggle"
                type="button"
                onClick={() => setIsPlaying((prev) => !prev)}
                className="inline-flex min-h-[40px] items-center justify-center gap-1.5 border border-[#3B82F6]/60 bg-[#3B82F6]/15 px-3 py-2 text-[10px] font-bold tracking-[0.15em] text-[#F8FAFC] uppercase transition-colors hover:bg-[#3B82F6] hover:text-white sm:min-h-0 sm:px-4 sm:text-[10.5px]"
              >
                {isPlaying ? (
                  <>
                    <Pause className="h-3.5 w-3.5" />
                    <span>Pause</span>
                  </>
                ) : (
                  <>
                    <Play className="h-3.5 w-3.5" />
                    <span>Play</span>
                  </>
                )}
              </button>

              <button
                id="skills-next-btn"
                type="button"
                onClick={handleNext}
                className="inline-flex min-h-[40px] items-center justify-center gap-1.5 border border-[#1E293B] bg-[#0B0F19] px-3 py-2 text-[10px] font-bold tracking-[0.15em] text-[#F8FAFC] uppercase transition-colors hover:border-[#3B82F6] hover:text-[#60A5FA] sm:min-h-0 sm:px-3.5 sm:text-[10.5px]"
              >
                <span>Next</span>
                <ArrowRight className="h-3.5 w-3.5 text-[#3B82F6]" />
              </button>
            </div>
          </div>
        </div>

        {/* 3 Flagship Commercial Pillars Summary Bar with 3D Architectural Artifacts */}
        <div
          data-reveal-item
          className="mt-6 grid grid-cols-1 gap-px border border-[#1E293B] bg-[#1E293B] lg:grid-cols-3"
        >
          {portfolioData.competencies.flagshipPillars.map((pillar, idx) => (
            <div
              key={pillar.index}
              className="flex flex-col justify-between bg-[#0E1525] transition-colors hover:bg-[#111A2E]"
            >
              {/* Bespoke 3D Architectural Sculpture Stage */}
              <PillarArtifact3D
                variant={PILLAR_ARTIFACTS[idx] ?? "vault"}
              />

              <div className="flex flex-1 flex-col justify-between p-6">
                <div>
                  <div className="flex items-center justify-between gap-3">
                    <span className="folio-label text-[#8BB8FF]">
                      {pillar.label}
                    </span>
                    <span className="font-display text-2xl leading-none font-black text-[#3B82F6]">
                      {pillar.index}
                    </span>
                  </div>

                  <h3 className="font-display mt-3 text-2xl leading-tight font-extrabold tracking-[0.01em] text-[#EDE3D2]">
                    {pillar.title}
                  </h3>
                  <p className="mt-2.5 text-[13.5px] leading-[1.68] text-[#B8B2A6]">
                    {pillar.description}
                  </p>
                </div>

                <div className="mt-5 flex flex-wrap gap-2 border-t border-[#1E293B] pt-4">
                  {pillar.tags.map((tag) => (
                    <span
                      key={tag}
                      className="border border-[#1E293B] bg-[#0B0F19] px-2.5 py-1 text-[10px] font-semibold tracking-[0.12em] text-[#EDE3D2] uppercase"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
