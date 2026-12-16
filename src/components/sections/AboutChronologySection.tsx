"use client";

import React, { useEffect, useRef, useState } from "react";
import { Award, GraduationCap, Users } from "lucide-react";
import { portfolioData } from "@/data/portfolio";
import { SectionFolio } from "@/components/layout/SectionFolio";
import { handleSpotlightMove } from "@/lib/spotlight";
import { useSectionReveal } from "@/hooks/useSectionReveal";
import {
  OriginReliefSlab,
  type OriginCity,
} from "@/components/ui/OriginReliefSlab";

function getEducationCity(idx: number): OriginCity {
  if (idx === 3) return "jhalakathi";
  if (idx === 2) return "barisal";
  return "dhaka";
}

export function AboutChronologySection() {
  const sectionRef = useRef<HTMLElement | null>(null);
  const spineRef = useRef<HTMLDivElement | null>(null);
  const [activeCity, setActiveCity] = useState<OriginCity>("dhaka");

  useSectionReveal(sectionRef);

  // Scroll-driven Electric Cobalt vertical timeline fill line (works reliably on Desktop & iOS Safari)
  useEffect(() => {
    const sectionEl = sectionRef.current;
    const spineEl = spineRef.current;
    if (!sectionEl || !spineEl) return;

    const timelineEl = sectionEl.querySelector<HTMLElement>("[data-about-timeline]");
    if (!timelineEl) return;

    let rafId = 0;
    const updateSpine = () => {
      rafId = 0;
      const rect = timelineEl.getBoundingClientRect();
      const vh = window.innerHeight || 800;
      const startY = vh * 0.82;
      const endY = vh * 0.28;
      const totalTravel = rect.height + (startY - endY);
      const rawProgress = totalTravel > 0 ? (startY - rect.top) / totalTravel : 0;
      const progress = Math.max(0, Math.min(1, rawProgress));

      spineEl.style.transformOrigin = "top center";
      spineEl.style.transform = `scaleY(${progress.toFixed(4)})`;

      const nodes = timelineEl.querySelectorAll<HTMLElement>("[data-timeline-node]");
      nodes.forEach((node, i) => {
        const threshold = nodes.length > 1 ? (i / (nodes.length - 1)) * 0.78 : 0;
        node.dataset.active = progress >= threshold ? "true" : "false";
      });
    };

    const onScroll = () => {
      if (!rafId) {
        rafId = requestAnimationFrame(updateSpine);
      }
    };

    updateSpine();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });

    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, []);

  const primaryRole = portfolioData.experience.roles[0];
  const foundationRole = portfolioData.experience.roles[1];

  return (
    <section
      ref={sectionRef}
      id="about"
      aria-labelledby="about-heading"
      className="relative overflow-x-clip border-b border-[#1E293B] bg-[#0B0F19]"
    >
      {/* Subtle Architectural Watermark */}
      <div
        aria-hidden="true"
        className="font-display pointer-events-none absolute top-28 right-6 hidden text-[clamp(14rem,24vw,26rem)] leading-none font-black tracking-[-0.06em] text-[#F3DEC4]/[0.02] select-none lg:block"
      >
        02
      </div>

      <div className="mx-auto max-w-[1480px] px-5 py-16 sm:px-8 sm:py-20 lg:px-12 lg:py-24">
        {/* Top Chapter Folio */}
        <div data-reveal-item>
          <SectionFolio
            chapter="02"
            label="About · Beyond the Title"
            metaRight="The Person Behind the Work · 2026"
          />
        </div>

        {/* Swiss-Editorial Asymmetric 12-Column Split */}
        <div className="mt-10 grid grid-cols-1 gap-12 lg:mt-14 lg:grid-cols-12 lg:gap-0">
          {/* LEFT COLUMN (5 cols): Academic Chronology */}
          <div className="order-2 flex flex-col lg:order-1 lg:col-span-5 lg:border-r lg:border-[#1E293B] lg:pr-10 xl:pr-12">
            {/* Sub-header */}
            <div
              data-reveal-item
              className="flex items-end justify-between gap-4 border-b border-[#1E293B] pb-5"
            >
              <div>
                <span className="folio-label text-[#3B82F6]">
                  01 — A Chronology
                </span>
                <h3 className="mt-2 flex flex-wrap items-baseline gap-x-2.5">
                  <span className="font-display text-[clamp(2.35rem,4vw,3.35rem)] leading-[0.92] font-black tracking-[-0.015em] text-[#F3DEC4]">
                    THE PATH
                  </span>
                  <span className="font-editorial text-[clamp(1.9rem,3.1vw,2.65rem)] leading-[0.88] font-light italic text-[#93B4E8]">
                    so far.
                  </span>
                </h3>
              </div>

              <span className="folio-label shrink-0 text-[#64748B]">
                0{portfolioData.education.length} / Milestones
              </span>
            </div>

            {/* Vertical Academic Timeline Spine */}
            <div data-about-timeline className="relative mt-8 pl-7 sm:pl-9">
              {/* Hairline Base Track + GSAP Animated Cobalt Spine */}
              <div
                aria-hidden="true"
                className="absolute top-2 bottom-2 left-[7px] w-px bg-[#1E293B]"
              />
              <div
                ref={spineRef}
                aria-hidden="true"
                className="absolute top-2 bottom-2 left-[6.5px] w-[2px] bg-gradient-to-b from-[#60A5FA] via-[#3B82F6] to-[#3B82F6]/70 shadow-[0_0_12px_rgba(59,130,246,0.65)]"
              />

              <ol className="flex flex-col gap-5">
                {portfolioData.education.map((edu, idx) => {
                  const indexLabel = String(idx + 1).padStart(2, "0");
                  const eduCity = getEducationCity(idx);
                  const isCityActive = activeCity === eduCity;
                  return (
                    <li
                      key={edu.id}
                      data-reveal-item
                      onPointerMove={handleSpotlightMove}
                      onMouseEnter={() => setActiveCity(eduCity)}
                      onClick={() => setActiveCity(eduCity)}
                      className={`editorial-card spotlight-surface group relative cursor-pointer p-5 transition-colors duration-300 sm:p-6 ${
                        isCityActive
                          ? "!border-[#3B82F6]/55 bg-[#111A2E]/85"
                          : ""
                      }`}
                    >
                      {/* Radial Milestone Node */}
                      <span
                        data-timeline-node
                        data-active="false"
                        aria-hidden="true"
                        className="group/node absolute top-6 -left-[29px] flex h-4 w-4 items-center justify-center rounded-full border border-[#1E293B] bg-[#0B0F19] transition-all duration-300 data-[active=true]:border-[#60A5FA] data-[active=true]:shadow-[0_0_16px_rgba(59,130,246,0.9)] sm:-left-[37px]"
                      >
                        <span className="h-1.5 w-1.5 rounded-full bg-[#334155] transition-all duration-300 group-data-[active=true]/node:scale-125 group-data-[active=true]/node:bg-[#60A5FA]" />
                      </span>

                      <div className="flex items-center justify-between gap-3">
                        <span className="folio-label text-[#60A5FA]">
                          {edu.year} · {edu.credentialType}
                        </span>
                        <span className="font-editorial text-lg leading-none italic text-[#64748B]">
                          {indexLabel}
                        </span>
                      </div>

                      <h4 className="font-display mt-2.5 text-[clamp(1.55rem,2.3vw,2.05rem)] leading-[0.98] font-extrabold tracking-[0.01em] text-[#F3DEC4]">
                        {edu.institution}
                      </h4>

                      <p className="mt-1.5 text-[14px] font-semibold text-[#CBD5E1]">
                        {edu.degree}
                        {edu.field ? (
                          <span className="font-normal text-[#94A3B8]">
                            {" "}
                            — {edu.field}
                          </span>
                        ) : null}
                      </p>

                      {edu.distinction && (
                        <div className="mt-2.5 inline-flex items-center gap-1.5 border border-[#3B82F6]/35 bg-[#3B82F6]/10 px-2.5 py-1 text-[10px] font-semibold tracking-[0.14em] text-[#60A5FA] uppercase">
                          <Award className="h-3 w-3" aria-hidden="true" />
                          <span>{edu.distinction}</span>
                        </div>
                      )}

                      {edu.description && (
                        <p className="mt-2.5 text-[13.5px] leading-[1.65] text-[#94A3B8]">
                          {edu.description}
                        </p>
                      )}
                    </li>
                  );
                })}
              </ol>
            </div>

            {/* 3D Topographic Obsidian Relief Slab — Origin to Capital */}
            <OriginReliefSlab
              activeCity={activeCity}
              onSelectCity={setActiveCity}
            />
          </div>

          {/* RIGHT COLUMN (7 cols): Editorial Bio, Mindset Quote & University of Dhaka Leadership */}
          <div className="order-1 flex flex-col lg:order-2 lg:col-span-7 lg:pl-10 xl:pl-14">
            <div data-reveal-item>
              <div className="flex items-center gap-2.5">
                <span aria-hidden="true" className="text-xs text-[#3B82F6]">
                  ✦
                </span>
                <span className="folio-label text-[#94A3B8]">
                  Who I Am <span className="mx-1 text-[#334155]">/</span> The
                  Short Version
                </span>
              </div>

              <h2
                id="about-heading"
                className="mt-4 flex flex-col gap-1 border-b border-[#1E293B] pb-7 will-change-transform"
              >
                <span className="block overflow-hidden">
                  <span
                    data-headline-line
                    className="font-display block text-[clamp(3.35rem,7.8vw,6.2rem)] leading-[0.90] font-black tracking-[-0.02em] text-[#F3DEC4]"
                  >
                    BEYOND
                  </span>
                </span>
                <span className="block overflow-hidden">
                  <span
                    data-headline-line="1"
                    className="flex flex-wrap items-baseline gap-x-4"
                  >
                    <span className="font-editorial text-[clamp(2.8rem,6.4vw,5.1rem)] leading-[0.88] font-light tracking-[-0.02em] italic text-[#93B4E8]">
                      the
                    </span>
                    <span className="font-display text-[clamp(3.35rem,7.8vw,6.2rem)] leading-[0.90] font-black tracking-[-0.02em] text-[#F3DEC4]">
                      TITLE<span className="text-[#3B82F6]">.</span>
                    </span>
                  </span>
                </span>
              </h2>
            </div>

            {/* Lead Editorial Statement */}
            <div data-reveal-item className="mt-7 space-y-5">
              <p className="font-editorial text-[clamp(1.45rem,2.3vw,1.95rem)] leading-[1.35] text-[#F3DEC4]">
                I&apos;m{" "}
                <span className="italic text-[#60A5FA]">
                  {portfolioData.identity.fullName}
                </span>{" "}
                — a{" "}
                <span className="text-[#F8FAFC]">University of Dhaka MA</span>{" "}
                alumnus in Information Science and a{" "}
                <span className="italic text-[#60A5FA]">
                  {portfolioData.identity.shortRole}
                </span>{" "}
                turning B2B relationships into lasting partnerships.
              </p>

              <p className="max-w-[60ch] text-[15.5px] leading-[1.78] text-[#94A3B8]">
                At{" "}
                <strong className="font-semibold text-[#F8FAFC]">
                  {primaryRole.company}
                </strong>
                , I serve as{" "}
                <strong className="font-semibold text-[#F8FAFC]">
                  {primaryRole.role}
                </strong>{" "}
                — owning key accounts, winning new business and keeping delivery and CRM reporting tight.
              </p>

              <p className="max-w-[60ch] text-[15.5px] leading-[1.78] text-[#94A3B8]">
                Earlier, my institutional foundation at{" "}
                <strong className="font-semibold text-[#F8FAFC]">
                  {foundationRole.company}
                </strong>{" "}
                and graduate studies at the{" "}
                <strong className="font-semibold text-[#F8FAFC]">
                  University of Dhaka
                </strong>{" "}
                sharpened my eye for precision, records and clear communication.
              </p>
            </div>

            {/* Framed Editorial Philosophy Quote */}
            <blockquote
              data-reveal-item
              className="mt-8 border border-[#1E293B] bg-[#111827] p-6 sm:p-7"
            >
              <div className="flex items-center justify-between gap-4 border-b border-[#1E293B] pb-3">
                <span className="folio-label text-[#3B82F6]">
                  The Mindset / Commercial Philosophy
                </span>
                <GraduationCap
                  className="h-4 w-4 text-[#60A5FA]"
                  aria-hidden="true"
                />
              </div>

              <p className="font-editorial mt-4 text-[clamp(1.25rem,1.9vw,1.6rem)] leading-[1.42] italic text-[#F8FAFC]">
                &ldquo;{portfolioData.identity.philosophyQuote}&rdquo;
              </p>
            </blockquote>

            {/* University of Dhaka Leadership & Governance Ledger */}
            <div data-reveal-item-list className="mt-10">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#1E293B] pb-3.5">
                <div className="flex items-center gap-2">
                  <Users
                    className="h-4 w-4 text-[#3B82F6]"
                    aria-hidden="true"
                  />
                  <span className="folio-label text-[#F8FAFC]">
                    University of Dhaka · Leadership &amp; Governance
                  </span>
                </div>
                <span className="folio-label text-[#64748B]">
                  0{portfolioData.leadership.length} / Appointments
                </span>
              </div>

              <div className="divide-y divide-[#1E293B] border-b border-[#1E293B]">
                {portfolioData.leadership.map((item, idx) => {
                  const indexLabel = String(idx + 1).padStart(2, "0");
                  return (
                    <div
                      key={item.id}
                      data-reveal-item
                      className="group grid grid-cols-1 gap-2 py-5 transition-colors hover:bg-[#111827]/60 sm:grid-cols-[44px_1fr_auto] sm:items-start sm:gap-4 sm:px-3"
                    >
                      <span className="font-display text-xl leading-none font-black text-[#3B82F6]">
                        {indexLabel}
                      </span>

                      <div>
                        <h4 className="text-[15px] font-bold tracking-[0.04em] text-[#F8FAFC] uppercase">
                          {item.role}
                        </h4>
                        <p className="mt-1 text-[13.5px] font-medium text-[#CBD5E1]">
                          {item.organization}
                        </p>
                        <p className="mt-1.5 max-w-[54ch] text-[13px] leading-[1.65] text-[#94A3B8]">
                          {item.description}
                        </p>
                      </div>

                      <span className="font-editorial text-[15px] italic text-[#93B4E8] sm:text-right">
                        {item.category}
                      </span>
                    </div>
                  );
                })}
              </div>

              {/* Editorial Monogram Footer Stamp */}
              <div className="mt-6 flex items-center justify-between text-[11px] font-semibold tracking-[0.18em] text-[#64748B] uppercase">
                <span>
                  {portfolioData.identity.location}
                </span>
                <span className="font-editorial text-2xl leading-none italic text-[#F8FAFC]">
                  M<span className="text-[#3B82F6]">.</span>A
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
