"use client";

import React, { useEffect, useRef } from "react";
import { gsap } from "@/lib/gsap";

export type PillarArtifactVariant = "vault" | "funnel" | "orrery";

interface PillarArtifact3DProps {
  variant: PillarArtifactVariant;
}

export function PillarArtifact3D({ variant }: PillarArtifact3DProps) {
  const stageRef = useRef<HTMLDivElement | null>(null);
  const rigRef = useRef<HTMLDivElement | null>(null);
  const sheenRef = useRef<HTMLDivElement | null>(null);

  // Refs for sculpture sub-parts
  const vaultPlateRefs = useRef<(HTMLDivElement | null)[]>([]);
  const funnelRingRefs = useRef<(HTMLDivElement | null)[]>([]);
  const orreryRingRefs = useRef<(HTMLDivElement | null)[]>([]);
  const orreryCoreRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const stageEl = stageRef.current;
    const rigEl = rigRef.current;
    if (!stageEl || !rigEl) return;

    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    const supportsFinePointer = window.matchMedia("(pointer: fine)").matches;

    const ambientTweens: gsap.core.Tween[] = [];

    // Gentle ambient 3D life at rest (respects prefers-reduced-motion)
    if (!prefersReducedMotion) {
      if (variant === "vault") {
        ambientTweens.push(
          gsap.to(rigEl, {
            y: -4,
            duration: 3.1,
            ease: "sine.inOut",
            repeat: -1,
            yoyo: true,
          })
        );
      } else if (variant === "funnel") {
        funnelRingRefs.current.forEach((ring, i) => {
          if (!ring) return;
          ambientTweens.push(
            gsap.to(ring, {
              rotationZ: i % 2 === 0 ? "+=360" : "-=360",
              duration: 18 + i * 5,
              ease: "none",
              repeat: -1,
            })
          );
        });
      } else if (variant === "orrery") {
        orreryRingRefs.current.forEach((ring, i) => {
          if (!ring) return;
          ambientTweens.push(
            gsap.to(ring, {
              rotationZ: i % 2 === 0 ? "+=360" : "-=360",
              duration: 11 + i * 4,
              ease: "none",
              repeat: -1,
            })
          );
        });
      }
    }

    if (prefersReducedMotion || !supportsFinePointer) {
      return () => {
        ambientTweens.forEach((t) => t.kill());
      };
    }

    // Cursor-reactive 3D tilt (pointer: fine only)
    const quickRotX = gsap.quickTo(rigEl, "rotationX", {
      duration: 0.45,
      ease: "power3.out",
    });
    const quickRotY = gsap.quickTo(rigEl, "rotationY", {
      duration: 0.45,
      ease: "power3.out",
    });

    const onPointerEnter = () => {
      if (variant === "vault") {
        vaultPlateRefs.current.forEach((plate, i) => {
          if (!plate) return;
          gsap.to(plate, {
            z: i * 21,
            duration: 0.55,
            ease: "power3.out",
            overwrite: "auto",
          });
        });
      } else if (variant === "funnel") {
        funnelRingRefs.current.forEach((ring, i) => {
          if (!ring) return;
          gsap.to(ring, {
            z: (3 - i) * 16,
            duration: 0.55,
            ease: "power3.out",
            overwrite: "auto",
          });
        });
      } else if (variant === "orrery") {
        gsap.to(rigEl, {
          scale: 1.08,
          duration: 0.5,
          ease: "power3.out",
          overwrite: "auto",
        });
        if (orreryCoreRef.current) {
          gsap.to(orreryCoreRef.current, {
            scale: 1.15,
            duration: 0.5,
            ease: "power3.out",
            overwrite: "auto",
          });
        }
      }
    };

    const onPointerMove = (e: PointerEvent) => {
      const rect = stageEl.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      const px = (e.clientX - rect.left) / rect.width;
      const py = (e.clientY - rect.top) / rect.height;
      const nx = (px - 0.5) * 2;
      const ny = (py - 0.5) * 2;

      quickRotY(nx * 14);
      quickRotX(-ny * 12);

      if (sheenRef.current) {
        sheenRef.current.style.background = `radial-gradient(circle 160px at ${(px * 100).toFixed(1)}% ${(py * 100).toFixed(1)}%, rgba(139,184,255,0.22) 0%, rgba(59,130,246,0.08) 42%, transparent 72%)`;
        sheenRef.current.style.opacity = "1";
      }
    };

    const onPointerLeave = () => {
      quickRotX(0);
      quickRotY(0);
      if (sheenRef.current) sheenRef.current.style.opacity = "0";

      if (variant === "vault") {
        vaultPlateRefs.current.forEach((plate, i) => {
          if (!plate) return;
          gsap.to(plate, {
            z: i * 13,
            duration: 0.55,
            ease: "power3.out",
            overwrite: "auto",
          });
        });
      } else if (variant === "funnel") {
        funnelRingRefs.current.forEach((ring, i) => {
          if (!ring) return;
          gsap.to(ring, {
            z: (3 - i) * 10,
            duration: 0.55,
            ease: "power3.out",
            overwrite: "auto",
          });
        });
      } else if (variant === "orrery") {
        gsap.to(rigEl, {
          scale: 1,
          duration: 0.5,
          ease: "power3.out",
          overwrite: "auto",
        });
        if (orreryCoreRef.current) {
          gsap.to(orreryCoreRef.current, {
            scale: 1,
            duration: 0.5,
            ease: "power3.out",
            overwrite: "auto",
          });
        }
      }
    };

    stageEl.addEventListener("pointerenter", onPointerEnter);
    stageEl.addEventListener("pointermove", onPointerMove, { passive: true });
    stageEl.addEventListener("pointerleave", onPointerLeave);

    return () => {
      ambientTweens.forEach((t) => t.kill());
      stageEl.removeEventListener("pointerenter", onPointerEnter);
      stageEl.removeEventListener("pointermove", onPointerMove);
      stageEl.removeEventListener("pointerleave", onPointerLeave);
    };
  }, [variant]);

  return (
    <div
      ref={stageRef}
      aria-hidden="true"
      className="relative flex h-[144px] w-full items-center justify-center overflow-hidden border-b border-[#1E293B] bg-[#0B0F19] sm:h-[156px]"
      style={{ perspective: "900px" }}
    >
      {/* Recessed Obsidian Grid & Soft Floor Radial Glow */}
      <div
        className="pointer-events-none absolute inset-0 opacity-[0.2]"
        style={{
          backgroundImage:
            "linear-gradient(to right, rgba(30,41,59,0.7) 1px, transparent 1px), linear-gradient(to bottom, rgba(30,41,59,0.7) 1px, transparent 1px)",
          backgroundSize: "22px 22px",
        }}
      />
      <div
        className="pointer-events-none absolute bottom-[-30px] left-1/2 h-[120px] w-[220px] -translate-x-1/2 rounded-full"
        style={{
          background:
            "radial-gradient(ellipse at center, rgba(59,130,246,0.28) 0%, rgba(29,78,216,0.08) 48%, transparent 74%)",
        }}
      />

      {/* Cursor-Tracking Specular Bay Sheen */}
      <div
        ref={sheenRef}
        className="pointer-events-none absolute inset-0 opacity-0 mix-blend-screen transition-opacity duration-300"
      />

      {/* 3D Sculpture Rig */}
      <div
        ref={rigRef}
        className="relative flex h-full w-full items-center justify-center lg:will-change-transform"
        style={{ transformStyle: "preserve-3d" }}
      >
        {/* ========== PILLAR 1: 3D FLOATING OBSIDIAN VAULT ========== */}
        {variant === "vault" && (
          <div
            className="relative h-[74px] w-[108px]"
            style={{
              transform: "rotateX(55deg) rotateZ(-35deg)",
              transformStyle: "preserve-3d",
            }}
          >
            {/* Grounded Floor Shadow */}
            <div
              className="absolute inset-0 rounded-[8px] bg-[#020617]/85 blur-md"
              style={{ transform: "translateZ(-16px)" }}
            />
            {[0, 1, 2, 3].map((i) => {
              const isTop = i === 3;
              return (
                <div
                  key={i}
                  ref={(el) => {
                    vaultPlateRefs.current[i] = el;
                  }}
                  className={`absolute inset-0 flex flex-col justify-between rounded-[7px] border p-2.5 lg:will-change-transform ${
                    isTop
                      ? "border-[rgba(139,184,255,0.55)] bg-gradient-to-br from-[#16233F]/95 via-[#0E1525]/95 to-[#0B0F19]/95 shadow-[inset_0_1px_0_rgba(237,227,210,0.28),0_12px_24px_rgba(2,6,23,0.8)]"
                      : "border-[rgba(59,130,246,0.28)] bg-[#0E1525]/88 shadow-[0_8px_18px_rgba(2,6,23,0.75)]"
                  }`}
                  style={{
                    transform: `translateZ(${i * 13}px)`,
                    backfaceVisibility: "hidden",
                    WebkitBackfaceVisibility: "hidden",
                  }}
                >
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-[7px] font-bold tracking-[0.18em] text-[#8BB8FF]">
                      0{i + 1}
                    </span>
                    <span
                      className={`h-1.5 w-1.5 rounded-full ${
                        isTop
                          ? "bg-[#3B82F6] shadow-[0_0_8px_rgba(59,130,246,0.95)]"
                          : "bg-[#334155]"
                      }`}
                    />
                  </div>
                  <div className="space-y-1">
                    <div
                      className={`h-[2px] rounded-full ${
                        isTop ? "w-3/4 bg-[#EDE3D2]/80" : "w-1/2 bg-[#334155]"
                      }`}
                    />
                    <div className="h-[1.5px] w-1/3 rounded-full bg-[#3B82F6]/60" />
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* ========== PILLAR 2: 3D KINETIC TOURBILLON FUNNEL ========== */}
        {variant === "funnel" && (
          <div
            className="relative flex h-[118px] w-[118px] items-center justify-center"
            style={{
              transform: "rotateX(62deg)",
              transformStyle: "preserve-3d",
            }}
          >
            {/* Suspended Luminous Focal Prism at Funnel Base */}
            <div
              className="absolute h-5 w-5 rotate-45 border border-[#EDE3D2]/80 bg-gradient-to-br from-[#3B82F6] to-[#8BB8FF] shadow-[0_0_24px_rgba(59,130,246,0.95)]"
              style={{ transform: "translateZ(-10px) rotate(45deg)" }}
            />

            {[116, 90, 66, 44].map((size, i) => (
              <div
                key={size}
                ref={(el) => {
                  funnelRingRefs.current[i] = el;
                }}
                className="absolute rounded-full will-change-transform"
                style={{
                  width: `${size}px`,
                  height: `${size}px`,
                  transform: `translateZ(${(3 - i) * 10}px)`,
                  border:
                    i === 0
                      ? "1.5px solid rgba(237,227,210,0.22)"
                      : i === 1
                        ? "1.5px dashed rgba(139,184,255,0.45)"
                        : i === 2
                          ? "1.5px solid rgba(59,130,246,0.6)"
                          : "1.5px solid rgba(237,227,210,0.5)",
                  boxShadow:
                    i === 2
                      ? "0 0 18px rgba(59,130,246,0.35), inset 0 0 12px rgba(59,130,246,0.2)"
                      : "0 6px 14px rgba(2,6,23,0.65)",
                }}
              >
                {/* Precision Tourbillon Index Tick */}
                <span
                  className="absolute -top-1 left-1/2 h-2 w-2 -translate-x-1/2 rounded-full bg-[#8BB8FF] shadow-[0_0_8px_rgba(139,184,255,0.9)]"
                />
              </div>
            ))}
          </div>
        )}

        {/* ========== PILLAR 3: 3D GYROSCOPIC EXECUTIVE ORRERY ========== */}
        {variant === "orrery" && (
          <div
            className="relative flex h-[116px] w-[116px] items-center justify-center"
            style={{ transformStyle: "preserve-3d" }}
          >
            {/* Central Brushed-Metallic Core Sphere */}
            <div
              ref={orreryCoreRef}
              className="relative h-7 w-7 rounded-full border border-[#EDE3D2]/60 shadow-[0_0_26px_rgba(59,130,246,0.85)] will-change-transform"
              style={{
                background:
                  "radial-gradient(circle at 32% 30%, #EDE3D2 0%, #3B82F6 46%, #0E1525 100%)",
              }}
            />

            {/* 3 Intersecting Tilted 3D Orbital Rings */}
            {[
              {
                size: 110,
                tilt: "rotateX(68deg) rotateY(14deg)",
                border: "rgba(59,130,246,0.55)",
                dotColor: "#8BB8FF",
              },
              {
                size: 96,
                tilt: "rotateX(62deg) rotateY(-56deg)",
                border: "rgba(237,227,210,0.32)",
                dotColor: "#EDE3D2",
              },
              {
                size: 82,
                tilt: "rotateX(28deg) rotateY(72deg)",
                border: "rgba(139,184,255,0.45)",
                dotColor: "#3B82F6",
              },
            ].map((orbit, i) => (
              <div
                key={orbit.size}
                className="absolute flex items-center justify-center"
                style={{
                  width: `${orbit.size}px`,
                  height: `${orbit.size}px`,
                  transform: orbit.tilt,
                  transformStyle: "preserve-3d",
                }}
              >
                <div
                  ref={(el) => {
                    orreryRingRefs.current[i] = el;
                  }}
                  className="relative h-full w-full rounded-full will-change-transform"
                  style={{
                    border: `1.5px solid ${orbit.border}`,
                    boxShadow: "0 0 12px rgba(59,130,246,0.16)",
                  }}
                >
                  <span
                    className="absolute -top-1.5 left-1/2 h-2.5 w-2.5 -translate-x-1/2 rounded-full shadow-[0_0_10px_rgba(139,184,255,0.95)]"
                    style={{ backgroundColor: orbit.dotColor }}
                  />
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
