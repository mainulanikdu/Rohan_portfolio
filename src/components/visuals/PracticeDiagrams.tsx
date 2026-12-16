"use client";

import React, { useEffect, useRef } from "react";
import type { PracticeShowcase } from "@/data/portfolio";
import { gsap } from "@/lib/gsap";

interface PracticeDiagramProps {
  variant: PracticeShowcase["diagramKey"];
  isActive?: boolean;
  className?: string;
}

export function PracticeDiagram({
  variant,
  isActive = true,
  className = "",
}: PracticeDiagramProps) {
  const rootRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const el = rootRef.current;
    if (!el || !isActive) return;

    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    if (prefersReducedMotion) return;

    const ctx = gsap.context(() => {
      const bars = el.querySelectorAll<SVGElement>("[data-anim-bar]");
      if (bars.length) {
        gsap.fromTo(
          bars,
          { scaleY: 0.15, transformOrigin: "bottom center" },
          {
            scaleY: 1,
            duration: 0.72,
            stagger: 0.08,
            ease: "power3.out",
            clearProps: "transform",
          }
        );
      }

      const paths = el.querySelectorAll<SVGPathElement>("[data-anim-line]");
      paths.forEach((path) => {
        const len = path.getTotalLength();
        gsap.fromTo(
          path,
          { strokeDasharray: len, strokeDashoffset: len },
          {
            strokeDashoffset: 0,
            duration: 0.9,
            ease: "power3.out",
            clearProps: "strokeDasharray,strokeDashoffset",
          }
        );
      });

      const rows = el.querySelectorAll<SVGElement>("[data-anim-row]");
      if (rows.length) {
        gsap.fromTo(
          rows,
          { x: -12, opacity: 0.25 },
          {
            x: 0,
            opacity: 1,
            duration: 0.55,
            stagger: 0.07,
            ease: "power3.out",
            clearProps: "transform,opacity",
          }
        );
      }
    }, rootRef);

    return () => ctx.revert();
  }, [isActive, variant]);

  return (
    <div
      ref={rootRef}
      className={`group/mockup relative h-full w-full overflow-hidden bg-[#0B0F19] [perspective:900px] ${className}`}
    >
      <div
        className="relative h-full w-full transition-transform duration-500 ease-out [@media(pointer:fine)]:group-hover/mockup:[transform:rotateX(2deg)_rotateY(-2deg)_scale(1.015)]"
        style={{ transformStyle: "preserve-3d" }}
      >
        {variant === "key-account" && (
          <>
            <svg
              viewBox="0 0 480 280"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              aria-hidden="true"
              className="h-full w-full"
            >
              <rect width="480" height="280" fill="#0B0F19" />
              {/* Subtle Swiss grid & top app chrome */}
              <rect x="16" y="16" width="448" height="248" fill="#0E1525" stroke="#1E293B" />
              <line x1="16" y1="44" x2="464" y2="44" stroke="#1E293B" />
              <circle cx="32" cy="30" r="3" fill="#3B82F6" />
              <circle cx="44" cy="30" r="3" fill="#1E293B" />
              <circle cx="56" cy="30" r="3" fill="#1E293B" />
              <text x="72" y="33" fill="#B8B2A6" fontSize="8.5" fontFamily="monospace" letterSpacing="1.4">
                ACCOUNT HEALTH // PORTFOLIO LEDGER
              </text>
              <text x="406" y="33" fill="#8BB8FF" fontSize="8" fontFamily="monospace" letterSpacing="1.2">
                LIVE · Q4
              </text>

              {/* Calibration rules */}
              <line x1="34" y1="84" x2="446" y2="84" stroke="#1E293B" strokeDasharray="3 5" />
              <line x1="34" y1="132" x2="446" y2="132" stroke="#1E293B" strokeDasharray="3 5" />
              <line x1="34" y1="180" x2="446" y2="180" stroke="#1E293B" strokeDasharray="3 5" />
              <line x1="34" y1="226" x2="446" y2="226" stroke="#1E293B" />

              <circle cx="356" cy="108" r="105" fill="url(#ka-glow-v2)" />

              {/* Animated ascending account pillars */}
              <rect data-anim-bar x="60" y="170" width="60" height="56" fill="#0B0F19" stroke="#1E293B" />
              <rect data-anim-bar x="148" y="138" width="60" height="88" fill="#0B0F19" stroke="#1E293B" />
              <rect data-anim-bar x="236" y="104" width="60" height="122" fill="#111827" stroke="#3B82F6" strokeOpacity="0.55" />
              <rect data-anim-bar x="324" y="68" width="72" height="158" fill="url(#ka-bar-v2)" stroke="#3B82F6" />

              {/* Animated trajectory curve */}
              <path
                data-anim-line
                d="M90 158 C135 148, 155 132, 178 124 C215 112, 240 98, 266 88 C302 74, 330 62, 360 54"
                stroke="#8BB8FF"
                strokeWidth="2.2"
              />
              <circle cx="90" cy="158" r="3.5" fill="#0B0F19" stroke="#8BB8FF" strokeWidth="2" />
              <circle cx="178" cy="124" r="3.5" fill="#0B0F19" stroke="#8BB8FF" strokeWidth="2" />
              <circle cx="266" cy="88" r="4" fill="#0B0F19" stroke="#8BB8FF" strokeWidth="2" />
              <circle cx="360" cy="54" r="5.5" fill="#3B82F6" stroke="#EDE3D2" strokeWidth="1.5" />

              {/* Quarter labels */}
              <text x="60" y="246" fill="#8E887E" fontSize="8.5" fontFamily="monospace" letterSpacing="1.4">Q1 · ONBOARD</text>
              <text x="150" y="246" fill="#8E887E" fontSize="8.5" fontFamily="monospace" letterSpacing="1.4">Q2 · ALIGN</text>
              <text x="238" y="246" fill="#B8B2A6" fontSize="8.5" fontFamily="monospace" letterSpacing="1.4">Q3 · RETAIN</text>
              <text x="326" y="246" fill="#8BB8FF" fontSize="8.5" fontFamily="monospace" letterSpacing="1.4">Q4 · EXPAND</text>

              <defs>
                <radialGradient id="ka-glow-v2" cx="0" cy="0" r="1" gradientUnits="userSpaceOnUse" gradientTransform="translate(356 108) rotate(90) scale(105)">
                  <stop stopColor="#3B82F6" stopOpacity="0.28" />
                  <stop offset="1" stopColor="#0E1525" stopOpacity="0" />
                </radialGradient>
                <linearGradient id="ka-bar-v2" x1="360" y1="68" x2="360" y2="226" gradientUnits="userSpaceOnUse">
                  <stop stopColor="#3B82F6" stopOpacity="0.4" />
                  <stop offset="1" stopColor="#0B0F19" stopOpacity="0.96" />
                </linearGradient>
              </defs>
            </svg>

            {/* Floating 3D Metric Chip */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute right-3 bottom-3 hidden items-center gap-2 border border-[#3B82F6]/45 bg-[#0B0F19]/92 px-2.5 py-1 text-[9px] font-mono font-bold tracking-[0.14em] text-[#EDE3D2] uppercase shadow-[0_10px_24px_-8px_rgba(0,0,0,0.9)] backdrop-blur-sm transition-transform duration-300 sm:inline-flex [@media(pointer:fine)]:group-hover/mockup:[transform:translateZ(20px)_translateY(-2px)]"
            >
              <span className="h-1.5 w-1.5 rounded-full bg-[#3B82F6]" />
              <span>RETENTION · 360°</span>
            </div>
          </>
        )}

        {variant === "pipeline" && (
          <>
            <svg
              viewBox="0 0 480 280"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              aria-hidden="true"
              className="h-full w-full"
            >
              <rect width="480" height="280" fill="#0B0F19" />
              <rect x="16" y="16" width="448" height="248" fill="#0E1525" stroke="#1E293B" />
              <line x1="16" y1="44" x2="464" y2="44" stroke="#1E293B" />
              <circle cx="32" cy="30" r="3" fill="#3B82F6" />
              <circle cx="44" cy="30" r="3" fill="#1E293B" />
              <circle cx="56" cy="30" r="3" fill="#1E293B" />
              <text x="72" y="33" fill="#B8B2A6" fontSize="8.5" fontFamily="monospace" letterSpacing="1.4">
                CRM PIPELINE // DEAL STAGE BOARD
              </text>
              <text x="392" y="33" fill="#8BB8FF" fontSize="8" fontFamily="monospace" letterSpacing="1.2">
                B2B · TECH
              </text>

              <circle cx="378" cy="148" r="96" fill="url(#pl-glow-v2)" />

              {/* 4 Kanban Pipeline Columns */}
              <rect x="30" y="58" width="96" height="190" fill="#0B0F19" stroke="#1E293B" />
              <rect x="138" y="58" width="96" height="190" fill="#0B0F19" stroke="#1E293B" />
              <rect x="246" y="58" width="96" height="190" fill="#0B0F19" stroke="#3B82F6" strokeOpacity="0.4" />
              <rect x="354" y="58" width="96" height="190" fill="#111827" stroke="#3B82F6" strokeOpacity="0.75" />

              <text x="40" y="74" fill="#8E887E" fontSize="8" fontFamily="monospace" letterSpacing="1.2">01 LEAD</text>
              <text x="148" y="74" fill="#B8B2A6" fontSize="8" fontFamily="monospace" letterSpacing="1.2">02 QUALIFY</text>
              <text x="256" y="74" fill="#8BB8FF" fontSize="8" fontFamily="monospace" letterSpacing="1.2">03 SCOPE</text>
              <text x="364" y="74" fill="#EDE3D2" fontSize="8" fontFamily="monospace" letterSpacing="1.2">04 RETAIN</text>

              {/* Animated Deal Cards */}
              <g data-anim-row>
                <rect x="38" y="88" width="80" height="34" fill="#111827" stroke="#1E293B" />
                <line x1="46" y1="101" x2="94" y2="101" stroke="#B8B2A6" strokeWidth="2" />
                <line x1="46" y1="112" x2="78" y2="112" stroke="#334155" strokeWidth="1.5" />
                <rect x="38" y="130" width="80" height="34" fill="#111827" stroke="#1E293B" />
                <line x1="46" y1="143" x2="102" y2="143" stroke="#64748B" strokeWidth="2" />
                <line x1="46" y1="154" x2="82" y2="154" stroke="#334155" strokeWidth="1.5" />
              </g>

              <g data-anim-row>
                <rect x="146" y="88" width="80" height="38" fill="#111827" stroke="#3B82F6" strokeOpacity="0.4" />
                <line x1="154" y1="102" x2="208" y2="102" stroke="#EDE3D2" strokeWidth="2" />
                <line x1="154" y1="114" x2="190" y2="114" stroke="#8BB8FF" strokeWidth="1.5" />
                <rect x="146" y="134" width="80" height="34" fill="#111827" stroke="#1E293B" />
                <line x1="154" y1="147" x2="198" y2="147" stroke="#B8B2A6" strokeWidth="2" />
              </g>

              <g data-anim-row>
                <rect x="254" y="88" width="80" height="44" fill="#0E1525" stroke="#3B82F6" strokeOpacity="0.65" />
                <line x1="262" y1="103" x2="318" y2="103" stroke="#EDE3D2" strokeWidth="2" />
                <line x1="262" y1="115" x2="304" y2="115" stroke="#8BB8FF" strokeWidth="1.5" />
                <rect x="262" y="122" width="44" height="3" fill="#3B82F6" />
              </g>

              <g data-anim-row>
                <rect x="362" y="88" width="80" height="54" fill="#0B0F19" stroke="#3B82F6" />
                <circle cx="374" cy="103" r="3" fill="#3B82F6" />
                <line x1="383" y1="103" x2="430" y2="103" stroke="#F3DEC4" strokeWidth="2" />
                <line x1="370" y1="118" x2="424" y2="118" stroke="#8BB8FF" strokeWidth="1.5" />
                <rect x="370" y="128" width="60" height="4" fill="#3B82F6" />
              </g>

              {/* Animated Deal Conversion Flow Spline */}
              <path
                data-anim-line
                d="M78 198 C142 198, 165 186, 186 184 C232 178, 260 170, 294 166 C340 160, 368 158, 402 156"
                stroke="#3B82F6"
                strokeWidth="2"
              />
              <circle cx="402" cy="156" r="4.5" fill="#3B82F6" stroke="#EDE3D2" strokeWidth="1.5" />

              <defs>
                <radialGradient id="pl-glow-v2" cx="0" cy="0" r="1" gradientUnits="userSpaceOnUse" gradientTransform="translate(378 148) rotate(90) scale(96)">
                  <stop stopColor="#3B82F6" stopOpacity="0.28" />
                  <stop offset="1" stopColor="#0E1525" stopOpacity="0" />
                </radialGradient>
              </defs>
            </svg>

            <div
              aria-hidden="true"
              className="pointer-events-none absolute right-3 bottom-3 hidden items-center gap-2 border border-[#3B82F6]/45 bg-[#0B0F19]/92 px-2.5 py-1 text-[9px] font-mono font-bold tracking-[0.14em] text-[#EDE3D2] uppercase shadow-[0_10px_24px_-8px_rgba(0,0,0,0.9)] backdrop-blur-sm transition-transform duration-300 sm:inline-flex [@media(pointer:fine)]:group-hover/mockup:[transform:translateZ(20px)_translateY(-2px)]"
            >
              <span className="h-1.5 w-1.5 rounded-full bg-[#3B82F6]" />
              <span>PIPELINE · 04 STAGES</span>
            </div>
          </>
        )}

        {variant === "product-builds" && (
          <>
            <svg
              viewBox="0 0 480 280"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              aria-hidden="true"
              className="h-full w-full"
            >
              <rect width="480" height="280" fill="#0B0F19" />
              <circle cx="240" cy="136" r="120" fill="url(#pb-glow-v2)" />

              {/* Editorial Dark Browser Shell */}
              <rect x="26" y="20" width="428" height="240" fill="#0E1525" stroke="#1E293B" />
              <line x1="26" y1="48" x2="454" y2="48" stroke="#1E293B" />
              <circle cx="44" cy="34" r="3" fill="#3B82F6" />
              <circle cx="56" cy="34" r="3" fill="#334155" />
              <circle cx="68" cy="34" r="3" fill="#334155" />
              <rect x="92" y="27" width="186" height="14" fill="#0B0F19" stroke="#1E293B" />
              <text x="102" y="37" fill="#B8B2A6" fontSize="7.5" fontFamily="monospace">
                founder-platform.app // live
              </text>
              <text x="378" y="37" fill="#8BB8FF" fontSize="8" fontFamily="monospace" letterSpacing="1.1">
                SHIPPED ↗
              </text>

              {/* Modular Swiss Hero + Visual Grid */}
              <g data-anim-row>
                <rect x="44" y="64" width="232" height="92" fill="#0B0F19" stroke="#3B82F6" strokeOpacity="0.55" />
                <text x="58" y="84" fill="#8BB8FF" fontSize="7.5" fontFamily="monospace" letterSpacing="1.6">
                  01 / POSITIONING
                </text>
                <line x1="58" y1="102" x2="214" y2="102" stroke="#F3DEC4" strokeWidth="3.2" />
                <line x1="58" y1="118" x2="246" y2="118" stroke="#8BB8FF" strokeWidth="2" />
                <line x1="58" y1="132" x2="184" y2="132" stroke="#475569" strokeWidth="1.5" />
              </g>

              <g data-anim-row>
                <rect x="290" y="64" width="146" height="178" fill="#0B0F19" stroke="#1E293B" />
                <circle cx="363" cy="122" r="32" fill="#111827" stroke="#3B82F6" strokeOpacity="0.7" />
                <circle cx="363" cy="122" r="18" stroke="#8BB8FF" strokeOpacity="0.45" strokeDasharray="3 3" />
                <line x1="312" y1="176" x2="414" y2="176" stroke="#334155" strokeWidth="1.5" />
                <rect x="312" y="192" width="102" height="18" fill="#3B82F6" fillOpacity="0.2" stroke="#3B82F6" />
                <text x="330" y="204" fill="#EDE3D2" fontSize="8" fontFamily="monospace" letterSpacing="1.2">
                  LAUNCH CTA
                </text>
              </g>

              <g data-anim-row>
                <rect x="44" y="170" width="110" height="72" fill="#0B0F19" stroke="#1E293B" />
                <text x="56" y="192" fill="#8BB8FF" fontSize="8.5" fontFamily="monospace">01 SCOPE</text>
                <rect data-anim-bar x="56" y="208" width="74" height="6" fill="#3B82F6" fillOpacity="0.85" />
                <rect x="56" y="220" width="54" height="4" fill="#1E293B" />

                <rect x="166" y="170" width="110" height="72" fill="#0B0F19" stroke="#1E293B" />
                <text x="178" y="192" fill="#EDE3D2" fontSize="8.5" fontFamily="monospace">02 LAUNCH</text>
                <rect data-anim-bar x="178" y="208" width="84" height="6" fill="#8BB8FF" fillOpacity="0.85" />
                <rect x="178" y="220" width="64" height="4" fill="#1E293B" />
              </g>

              <defs>
                <radialGradient id="pb-glow-v2" cx="0" cy="0" r="1" gradientUnits="userSpaceOnUse" gradientTransform="translate(240 136) rotate(90) scale(120)">
                  <stop stopColor="#3B82F6" stopOpacity="0.22" />
                  <stop offset="1" stopColor="#0B0F19" stopOpacity="0" />
                </radialGradient>
              </defs>
            </svg>

            <div
              aria-hidden="true"
              className="pointer-events-none absolute right-3 bottom-3 hidden items-center gap-2 border border-[#3B82F6]/45 bg-[#0B0F19]/92 px-2.5 py-1 text-[9px] font-mono font-bold tracking-[0.14em] text-[#EDE3D2] uppercase shadow-[0_10px_24px_-8px_rgba(0,0,0,0.9)] backdrop-blur-sm transition-transform duration-300 sm:inline-flex [@media(pointer:fine)]:group-hover/mockup:[transform:translateZ(20px)_translateY(-2px)]"
            >
              <span className="h-1.5 w-1.5 rounded-full bg-[#3B82F6]" />
              <span>WEB · CONVERSION</span>
            </div>
          </>
        )}

        {variant === "records" && (
          <>
            <svg
              viewBox="0 0 480 280"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              aria-hidden="true"
              className="h-full w-full"
            >
              <rect width="480" height="280" fill="#0B0F19" />
              <rect x="16" y="16" width="448" height="248" fill="#0E1525" stroke="#1E293B" />
              <line x1="16" y1="44" x2="464" y2="44" stroke="#1E293B" />
              <circle cx="32" cy="30" r="3" fill="#3B82F6" />
              <circle cx="44" cy="30" r="3" fill="#1E293B" />
              <circle cx="56" cy="30" r="3" fill="#1E293B" />
              <text x="72" y="33" fill="#B8B2A6" fontSize="8.5" fontFamily="monospace" letterSpacing="1.4">
                MARC21 // OPAC DIGITAL ARCHIVE
              </text>
              <text x="382" y="33" fill="#8BB8FF" fontSize="8" fontFamily="monospace" letterSpacing="1.1">
                VERIFIED
              </text>

              <circle cx="240" cy="148" r="110" fill="url(#rc-glow-v2)" />

              {/* Animated Archival Governance Strata */}
              <g data-anim-row>
                <rect x="38" y="62" width="404" height="38" fill="#0B0F19" stroke="#3B82F6" strokeOpacity="0.8" />
                <circle cx="56" cy="81" r="3.5" fill="#8BB8FF" />
                <text x="72" y="84" fill="#F3DEC4" fontSize="9.5" fontFamily="monospace" letterSpacing="1.5">
                  01 · MARC / OPAC METADATA LAYER
                </text>
                <text x="388" y="84" fill="#8BB8FF" fontSize="8" fontFamily="monospace">ISO</text>
              </g>

              <g data-anim-row>
                <rect x="52" y="110" width="376" height="38" fill="#0B0F19" stroke="#3B82F6" strokeOpacity="0.45" />
                <circle cx="70" cy="129" r="3.5" fill="#3B82F6" />
                <text x="86" y="132" fill="#EDE3D2" fontSize="9.5" fontFamily="monospace" letterSpacing="1.5">
                  02 · DIGITAL ARCHIVE GOVERNANCE
                </text>
              </g>

              <g data-anim-row>
                <rect x="66" y="158" width="348" height="38" fill="#0B0F19" stroke="#1E293B" />
                <circle cx="84" cy="177" r="3.5" fill="#64748B" />
                <text x="100" y="180" fill="#B8B2A6" fontSize="9.5" fontFamily="monospace" letterSpacing="1.5">
                  03 · AUDIT-READY CLIENT BRIEFS
                </text>
              </g>

              <g data-anim-row>
                <rect x="80" y="206" width="320" height="34" fill="#0B0F19" stroke="#1E293B" />
                <text x="100" y="227" fill="#8E887E" fontSize="8.5" fontFamily="monospace" letterSpacing="1.5">
                  BANSDOC · UNIVERSITY OF DHAKA
                </text>
              </g>

              <defs>
                <radialGradient id="rc-glow-v2" cx="0" cy="0" r="1" gradientUnits="userSpaceOnUse" gradientTransform="translate(240 148) rotate(90) scale(110)">
                  <stop stopColor="#3B82F6" stopOpacity="0.24" />
                  <stop offset="1" stopColor="#0E1525" stopOpacity="0" />
                </radialGradient>
              </defs>
            </svg>

            <div
              aria-hidden="true"
              className="pointer-events-none absolute right-3 bottom-3 hidden items-center gap-2 border border-[#3B82F6]/45 bg-[#0B0F19]/92 px-2.5 py-1 text-[9px] font-mono font-bold tracking-[0.14em] text-[#EDE3D2] uppercase shadow-[0_10px_24px_-8px_rgba(0,0,0,0.9)] backdrop-blur-sm transition-transform duration-300 sm:inline-flex [@media(pointer:fine)]:group-hover/mockup:[transform:translateZ(20px)_translateY(-2px)]"
            >
              <span className="h-1.5 w-1.5 rounded-full bg-[#3B82F6]" />
              <span>RECORDS · AUDIT-READY</span>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
