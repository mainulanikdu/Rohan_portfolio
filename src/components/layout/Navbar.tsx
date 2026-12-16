"use client";

import React, { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import {
  ArrowUpRight,
  Check,
  Copy,
  Download,
  Volume2,
  VolumeX,
  X,
} from "lucide-react";
import { portfolioData } from "@/data/portfolio";
import { useSmoothScroll } from "@/components/providers/SmoothScrollProvider";
import { useSound } from "@/components/providers/SoundProvider";
import { gsap, registerGsapPlugins, ScrollTrigger, useGSAP } from "@/lib/gsap";

const DESKTOP_QUICK_LINKS = [
  { id: "practice", label: "Selected Work", href: "#practice" },
  { id: "about", label: "Profile", href: "#about" },
] as const;

export function Navbar() {
  const { scrollTo, lockScroll, unlockScroll } = useSmoothScroll();
  const { enabled: soundEnabled, toggleSound, playDrawerToggle } = useSound();
  const [activeId, setActiveId] = useState<string>("overview");
  const [menuOpen, setMenuOpen] = useState<boolean>(false);
  const [drawerMounted, setDrawerMounted] = useState<boolean>(false);
  const [copiedEmail, setCopiedEmail] = useState<boolean>(false);

  const headerRef = useRef<HTMLElement | null>(null);
  const drawerRootRef = useRef<HTMLDivElement | null>(null);
  const backdropRef = useRef<HTMLButtonElement | null>(null);
  const panelRef = useRef<HTMLDivElement | null>(null);
  const drawerTlRef = useRef<gsap.core.Timeline | null>(null);

  useGSAP(
    () => {
      registerGsapPlugins();

      const sectionTriggers = portfolioData.navigation
        .map((item) => {
          const sectionEl = document.getElementById(item.id);
          if (!sectionEl) return null;
          return ScrollTrigger.create({
            trigger: sectionEl,
            start: "top 40%",
            end: "bottom 40%",
            onEnter: () => setActiveId(item.id),
            onEnterBack: () => setActiveId(item.id),
          });
        })
        .filter(Boolean);

      return () => {
        sectionTriggers.forEach((st) => st?.kill());
      };
    },
    { scope: headerRef }
  );

  const openMenu = () => {
    playDrawerToggle();
    setDrawerMounted(true);
    setMenuOpen(true);
  };

  const closeMenu = () => {
    playDrawerToggle();
    setMenuOpen(false);
    if (
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      setDrawerMounted(false);
    }
  };

  const toggleMenu = () => {
    if (menuOpen) {
      closeMenu();
    } else {
      openMenu();
    }
  };

  // 3D Architectural Door-Swing Open & Close Animation
  useEffect(() => {
    if (!drawerMounted) return;

    const rootEl = drawerRootRef.current;
    const panelEl = panelRef.current;
    const backdropEl = backdropRef.current;
    if (!rootEl || !panelEl) return;

    drawerTlRef.current?.kill();

    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    const navItems = rootEl.querySelectorAll<HTMLElement>("[data-drawer-item]");
    const ctaItems = rootEl.querySelectorAll<HTMLElement>("[data-drawer-cta]");

    if (prefersReducedMotion) {
      if (menuOpen) {
        gsap.set(panelEl, {
          xPercent: 0,
          rotationY: 0,
          scale: 1,
          opacity: 1,
        });
        if (backdropEl) gsap.set(backdropEl, { opacity: 1 });
        gsap.set([navItems, ctaItems], { opacity: 1, x: 0, y: 0, rotationY: 0 });
      }
      return;
    }

    if (menuOpen) {
      const tl = gsap.timeline({ defaults: { force3D: true } });

      if (backdropEl) {
        tl.fromTo(
          backdropEl,
          { opacity: 0 },
          { opacity: 1, duration: 0.42, ease: "power2.out" },
          0
        );
      }

      tl.fromTo(
        panelEl,
        {
          xPercent: 100,
          rotationY: -32,
          scale: 0.96,
          opacity: 0.25,
          transformOrigin: "right center",
        },
        {
          xPercent: 0,
          rotationY: 0,
          scale: 1,
          opacity: 1,
          duration: 0.62,
          ease: "power4.out",
        },
        0
      );

      if (navItems.length) {
        tl.fromTo(
          navItems,
          {
            x: 26,
            rotationY: -14,
            opacity: 0,
            transformOrigin: "right center",
          },
          {
            x: 0,
            rotationY: 0,
            opacity: 1,
            duration: 0.46,
            stagger: 0.04,
            ease: "power3.out",
          },
          0.14
        );
      }

      if (ctaItems.length) {
        tl.fromTo(
          ctaItems,
          { y: 14, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 0.38,
            stagger: 0.06,
            ease: "power3.out",
          },
          0.32
        );
      }

      drawerTlRef.current = tl;
    } else {
      const tl = gsap.timeline({
        defaults: { force3D: true },
        onComplete: () => {
          setDrawerMounted(false);
        },
      });

      if (navItems.length) {
        tl.to(
          navItems,
          {
            x: 18,
            opacity: 0,
            duration: 0.22,
            stagger: { each: 0.02, from: "end" },
            ease: "power2.in",
          },
          0
        );
      }

      if (ctaItems.length) {
        tl.to(
          ctaItems,
          {
            y: 10,
            opacity: 0,
            duration: 0.2,
            ease: "power2.in",
          },
          0
        );
      }

      tl.to(
        panelEl,
        {
          xPercent: 100,
          rotationY: -28,
          scale: 0.96,
          opacity: 0.2,
          transformOrigin: "right center",
          duration: 0.42,
          ease: "power3.inOut",
        },
        0.06
      );

      if (backdropEl) {
        tl.to(
          backdropEl,
          { opacity: 0, duration: 0.34, ease: "power2.inOut" },
          0.08
        );
      }

      drawerTlRef.current = tl;
    }

    return () => {
      drawerTlRef.current?.kill();
    };
  }, [menuOpen, drawerMounted]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setMenuOpen(false);
        if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
          setDrawerMounted(false);
        }
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  useEffect(() => {
    if (!menuOpen) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    lockScroll();
    return () => {
      document.body.style.overflow = prev;
      unlockScroll();
    };
  }, [menuOpen, lockScroll, unlockScroll]);

  const handleNavClick = (
    e: React.MouseEvent<HTMLAnchorElement>,
    href: string
  ) => {
    e.preventDefault();
    closeMenu();
    scrollTo(href, -64);
  };

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(portfolioData.contact.email);
      setCopiedEmail(true);
      window.setTimeout(() => setCopiedEmail(false), 2000);
    } catch {
      // Ignore clipboard failure gracefully
    }
  };

  return (
    <header
      ref={headerRef}
      id="site-header"
      className="sticky top-0 z-50 w-full border-b border-[#1E293B] bg-[#0B0F19]/88 backdrop-blur-md"
    >
      <div className="mx-auto grid h-[64px] max-w-[1480px] grid-cols-[minmax(0,1fr)_auto] items-center gap-2 px-3.5 sm:gap-4 sm:px-8 lg:grid-cols-[1fr_auto_1fr] lg:px-12">
        {/* Left: Monogram + Name */}
        <a
          href="#overview"
          onClick={(e) => handleNavClick(e, "#overview")}
          className="group flex min-w-0 items-center gap-2 justify-self-start whitespace-nowrap focus-visible:outline-none sm:gap-3"
          aria-label="Mainul Islam Anik — Back to top"
        >
          <span className="font-display flex h-9 w-9 shrink-0 items-center justify-center border border-[#1E293B] bg-[#111827] text-[17px] font-black tracking-tight text-[#F8FAFC] transition-colors duration-200 group-hover:border-[#3B82F6] group-hover:bg-[#3B82F6] group-hover:text-white">
            {portfolioData.identity.monogram}
          </span>
          <span className="truncate text-[10px] font-bold tracking-[0.13em] text-[#F8FAFC] uppercase sm:text-[12px] sm:tracking-[0.2em]">
            {portfolioData.identity.brandName}
          </span>
        </a>

        {/* Center: Editorial Portfolio Folio */}
        <div className="hidden items-center justify-center gap-3 whitespace-nowrap lg:flex">
          <span className="text-[10px] font-semibold tracking-[0.24em] text-[#94A3B8] uppercase">
            Personal Portfolio
          </span>
          <span
            aria-hidden="true"
            className="text-[11px] leading-none text-[#3B82F6]"
          >
            ✦
          </span>
          <span className="text-[10px] font-semibold tracking-[0.24em] text-[#94A3B8] uppercase">
            {portfolioData.identity.established}
          </span>
        </div>

        {/* Right: Navigation Links + Let's Connect CTA */}
        <div className="hidden shrink-0 items-center gap-6 justify-self-end lg:flex">
          <nav
            aria-label="Primary sections"
            className="flex items-center gap-6"
          >
            {DESKTOP_QUICK_LINKS.map((item) => {
              const isActive = activeId === item.id;
              return (
                <a
                  key={item.id}
                  href={item.href}
                  data-active={isActive}
                  onClick={(e) => handleNavClick(e, item.href)}
                  className={`editorial-link inline-flex shrink-0 items-center gap-1 py-1 text-[10.5px] font-semibold tracking-[0.18em] whitespace-nowrap uppercase transition-colors ${
                    isActive
                      ? "text-[#60A5FA]"
                      : "text-[#94A3B8] hover:text-[#F8FAFC]"
                  }`}
                >
                  <span>{item.label}</span>
                  <ArrowUpRight
                    className="h-3 w-3 text-[#3B82F6]"
                    aria-hidden="true"
                  />
                </a>
              );
            })}
          </nav>

          <a
            id="nav-connect-btn"
            href="#contact"
            onClick={(e) => handleNavClick(e, "#contact")}
            className="group inline-flex h-9 shrink-0 items-center gap-2 border border-[#1E293B] bg-[#111827] px-4 text-[10.5px] font-bold tracking-[0.18em] whitespace-nowrap text-[#F8FAFC] uppercase transition-all duration-200 hover:border-[#3B82F6] hover:bg-[#3B82F6] hover:text-white"
          >
            <span>Let&apos;s Connect</span>
            <ArrowUpRight
              className="h-3.5 w-3.5 shrink-0 text-[#60A5FA] transition-colors group-hover:text-white"
              aria-hidden="true"
            />
          </a>

          <button
            type="button"
            id="desktop-sfx-toggle"
            onClick={toggleSound}
            aria-pressed={soundEnabled}
            aria-label="Toggle tactile sound effects"
            className={`inline-flex min-h-[40px] h-10 shrink-0 items-center gap-2 border px-3 text-[10px] font-bold tracking-[0.18em] uppercase transition-all duration-200 ${
              soundEnabled
                ? "border-[#8BB8FF]/60 bg-[#3B82F6]/15 text-[#8BB8FF]"
                : "border-[#1E293B] bg-[#111827] text-[#B8B2A6] hover:border-[#3B82F6]/50 hover:text-[#EDE3D2]"
            }`}
          >
            {soundEnabled ? (
              <Volume2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            ) : (
              <VolumeX className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            )}
            <span>SFX</span>
            {soundEnabled && (
              <span
                aria-hidden="true"
                className="h-1.5 w-1.5 rounded-full bg-[#3B82F6] shadow-[0_0_8px_rgba(59,130,246,0.95)]"
              />
            )}
          </button>

          <button
            type="button"
            id="desktop-menu-toggle"
            onClick={toggleMenu}
            aria-expanded={menuOpen}
            aria-controls="mobile-nav-drawer"
            className="inline-flex h-10 shrink-0 items-center gap-2 border border-[#1E293B] bg-[#111827] px-3.5 text-[10.5px] font-semibold tracking-[0.18em] text-[#F8FAFC] uppercase transition-colors hover:border-[#3B82F6]/60"
          >
            <span>Menu</span>
            <span aria-hidden="true" className="flex h-3 w-4 flex-col justify-between">
              <span className="h-[1.5px] w-full bg-[#F3DEC4]" />
              <span className="h-[1.5px] w-full bg-[#F3DEC4]" />
            </span>
          </button>
        </div>

        {/* Mobile Right Controls: Compact Icon-Only SFX Toggle + Menu Trigger */}
        <div className="flex items-center gap-2 justify-self-end lg:hidden">
          <button
            id="mobile-sfx-toggle"
            type="button"
            onClick={toggleSound}
            aria-pressed={soundEnabled}
            aria-label="Toggle tactile sound effects"
            className={`relative inline-flex h-10 w-10 shrink-0 items-center justify-center border transition-all duration-200 ${
              soundEnabled
                ? "border-[#8BB8FF]/60 bg-[#3B82F6]/15 text-[#8BB8FF]"
                : "border-[#1E293B] bg-[#111827] text-[#B8B2A6]"
            }`}
          >
            {soundEnabled ? (
              <Volume2 className="h-4 w-4" aria-hidden="true" />
            ) : (
              <VolumeX className="h-4 w-4" aria-hidden="true" />
            )}
            {soundEnabled && (
              <span
                aria-hidden="true"
                className="absolute top-1.5 right-1.5 h-1.5 w-1.5 rounded-full bg-[#3B82F6] shadow-[0_0_6px_rgba(59,130,246,0.95)]"
              />
            )}
          </button>

          <button
            id="mobile-menu-toggle"
            type="button"
            onClick={toggleMenu}
            aria-expanded={menuOpen}
            aria-controls="mobile-nav-drawer"
            className="inline-flex h-10 items-center gap-2 border border-[#1E293B] bg-[#111827] px-2.5 text-[10.5px] font-semibold tracking-[0.16em] text-[#F8FAFC] uppercase transition-colors hover:border-[#3B82F6]/60 sm:gap-2.5 sm:px-3.5 sm:tracking-[0.18em]"
          >
            <span>{menuOpen ? "Close" : "Menu"}</span>
            <span
              aria-hidden="true"
              className="relative flex h-3 w-4 flex-col justify-between"
            >
              <span
                className={`h-[1.5px] w-full bg-[#F8FAFC] transition-transform duration-200 ${
                  menuOpen ? "translate-y-[5.25px] rotate-45" : ""
                }`}
              />
              <span
                className={`h-[1.5px] w-full bg-[#F8FAFC] transition-transform duration-200 ${
                  menuOpen ? "-translate-y-[5.25px] -rotate-45" : ""
                }`}
              />
            </span>
          </button>
        </div>
      </div>

      {drawerMounted &&
        typeof document !== "undefined" &&
        createPortal(
          <div
            ref={drawerRootRef}
            id="mobile-nav-drawer"
            role="dialog"
            aria-modal="true"
            aria-label="Site menu"
            className="fixed inset-0 z-[100] flex justify-end overflow-hidden [perspective:1400px]"
          >
            <button
              ref={backdropRef}
              type="button"
              aria-label="Close menu"
              onClick={closeMenu}
              className="absolute inset-0 hidden bg-[#050812]/72 backdrop-blur-sm sm:block"
            />
            <div
              ref={panelRef}
              data-lenis-prevent
              className="ios-touch-scroll relative flex h-full w-full flex-col overflow-y-auto overscroll-contain bg-[#0B0F19] shadow-[-24px_0_60px_rgba(3,7,18,0.75)] will-change-transform sm:max-w-[460px] sm:border-l sm:border-[#1E293B]"
              style={{
                transformStyle: "preserve-3d",
                backfaceVisibility: "hidden",
                WebkitBackfaceVisibility: "hidden",
              }}
            >
              <div className="flex h-[64px] shrink-0 items-center justify-between border-b border-[#1E293B] px-5 sm:px-8">
                <span className="text-[10px] font-semibold tracking-[0.2em] text-[#94A3B8] uppercase">
                  Personal Portfolio{" "}
                  <span className="text-[#60A5FA]">
                    ✦ {portfolioData.identity.established}
                  </span>
                </span>
                <button
                  type="button"
                  id="menu-close"
                  onClick={closeMenu}
                  className="inline-flex h-10 items-center gap-2 border border-[#1E293B] bg-[#111827] px-3 text-[10.5px] font-semibold tracking-[0.18em] text-[#F8FAFC] uppercase transition-colors hover:border-[#3B82F6]/60"
                >
                  <span>Close</span>
                  <X className="h-3.5 w-3.5 text-[#60A5FA]" aria-hidden="true" />
                </button>
              </div>

              <nav
                aria-label="Site sections"
                className="flex-1 px-5 py-4 [perspective:900px] sm:px-8"
              >
                {portfolioData.navigation.map((item) => {
                  const isActive = activeId === item.id;
                  return (
                    <a
                      key={item.id}
                      href={item.href}
                      data-drawer-item
                      onClick={(e) => handleNavClick(e, item.href)}
                      className="group flex items-baseline justify-between border-b border-[#1E293B] py-3.5 will-change-transform"
                    >
                      <span className="flex items-baseline gap-4">
                        <span className="text-[11px] font-medium tracking-[0.12em] text-[#64748B]">
                          {item.chapter}
                        </span>
                        <span
                          className={`font-display text-[2.4rem] leading-none font-black tracking-[-0.01em] uppercase transition-colors group-hover:text-[#60A5FA] ${
                            isActive ? "text-[#60A5FA]" : "text-[#F3DEC4]"
                          }`}
                        >
                          {item.label}
                        </span>
                      </span>
                      <ArrowUpRight
                        className="h-4 w-4 text-[#3B82F6] transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                        aria-hidden="true"
                      />
                    </a>
                  );
                })}
              </nav>

              <div className="grid grid-cols-1 gap-2.5 px-5 pb-6 sm:px-8">
                <a
                  data-drawer-cta
                  href={portfolioData.identity.resumeUrl}
                  download={portfolioData.identity.resumeFilename}
                  className="flex min-h-[44px] items-center justify-center gap-2 border border-[#1E293B] bg-[#111827] px-4 text-[11px] font-semibold tracking-[0.14em] text-[#F8FAFC] uppercase transition-colors hover:border-[#3B82F6]/60"
                >
                  <Download className="h-3.5 w-3.5 text-[#60A5FA]" />
                  <span>Download Resume PDF</span>
                </a>
                <button
                  data-drawer-cta
                  type="button"
                  onClick={handleCopyEmail}
                  className="flex min-h-[44px] items-center justify-center gap-2 bg-[#3B82F6] px-4 text-[11px] font-semibold tracking-[0.14em] text-white uppercase transition-colors hover:bg-[#60A5FA]"
                >
                  {copiedEmail ? (
                    <>
                      <Check className="h-3.5 w-3.5" />
                      <span>Email Copied</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5" />
                      <span>Copy Email</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>,
          document.body
        )}
    </header>
  );
}
