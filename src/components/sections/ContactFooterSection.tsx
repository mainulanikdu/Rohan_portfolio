"use client";

import React, { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import {
  ArrowUp,
  ArrowUpRight,
  Check,
  Copy,
  Download,
  Mail,
  MapPin,
} from "lucide-react";
import { portfolioData } from "@/data/portfolio";
import { SectionFolio } from "@/components/layout/SectionFolio";
import { useSmoothScroll } from "@/components/providers/SmoothScrollProvider";
import { Magnetic } from "@/components/ui/Magnetic";
import { ExecutiveKeycard } from "@/components/ui/ExecutiveKeycard";
import { handleSpotlightMove } from "@/lib/spotlight";
import { useSectionReveal } from "@/hooks/useSectionReveal";

export function ContactFooterSection() {
  const sectionRef = useRef<HTMLElement | null>(null);
  const { scrollTo } = useSmoothScroll();

  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  useSectionReveal(sectionRef);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) {
        window.clearTimeout(toastTimerRef.current);
      }
    };
  }, []);

  const handleCopy = async (key: string, value: string, label: string) => {
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(value);
      } else {
        const ta = document.createElement("textarea");
        ta.value = value;
        ta.setAttribute("readonly", "");
        ta.style.position = "fixed";
        ta.style.opacity = "0";
        document.body.appendChild(ta);
        ta.select();
        document.execCommand("copy");
        document.body.removeChild(ta);
      }
      setCopiedKey(key);
      setToastMessage(`${label} copied to clipboard`);
      if (toastTimerRef.current) {
        window.clearTimeout(toastTimerRef.current);
      }
      toastTimerRef.current = window.setTimeout(() => {
        setCopiedKey(null);
        setToastMessage(null);
      }, 2400);
    } catch {
      // Clipboard fallback ignored gracefully
    }
  };

  const socialChannels = [
    {
      num: "02",
      name: "WHATSAPP",
      sub: `${portfolioData.contact.phoneDisplay} / DIRECT`,
      href: portfolioData.contact.whatsappUrl,
    },
    {
      num: "03",
      name: "INSTAGRAM",
      sub: "@MAINUL.ANIK",
      href: "https://www.instagram.com/mainul.anik",
    },
    {
      num: "04",
      name: "LINKEDIN",
      sub: "MAINUL ISLAM ANIK",
      href: portfolioData.contact.linkedinUrl,
    },
    {
      num: "05",
      name: "GITHUB",
      sub: "@MAINULANIKDU",
      href: portfolioData.contact.githubUrl,
    },
  ];

  return (
    <footer
      ref={sectionRef}
      id="contact"
      aria-labelledby="contact-heading"
      className="relative overflow-x-clip bg-[#0B0F19] text-[#EDE3D2]"
    >
      {/* Subtle Concentric Orbital Rings & Giant CONNECT Watermark */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-1/2 left-1/2 h-[640px] w-[640px] -translate-x-1/2 -translate-y-1/2 rounded-full border border-[#1E293B]/45"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-1/2 left-1/2 h-[940px] w-[940px] -translate-x-1/2 -translate-y-1/2 rounded-full border border-[#1E293B]/25"
      />
      <div
        aria-hidden="true"
        className="font-display pointer-events-none absolute bottom-14 left-1/2 hidden -translate-x-1/2 text-[clamp(11rem,22vw,24rem)] leading-none font-black tracking-[-0.04em] whitespace-nowrap text-[#F3DEC4]/[0.022] select-none lg:block"
      >
        CONNECT
      </div>

      <div className="relative z-10 mx-auto max-w-[1480px] px-5 pt-16 pb-10 sm:px-8 sm:pt-20 sm:pb-10 lg:px-12 lg:pt-24">
        {/* Top Chapter Folio */}
        <div data-reveal-item>
          <SectionFolio
            chapter="07"
            label="Contact · The Final Word"
            metaRight={`${portfolioData.identity.cityShort} · 2026`}
          />
        </div>

        {/* High-Impact 12-Column Split Editorial Closing Spread */}
        <div className="mt-10 grid grid-cols-1 border border-[#1E293B] bg-[#111827]/75 lg:mt-14 lg:grid-cols-12">
          {/* LEFT COLUMN (6 cols): Oversized CTA Headline, Status Badge & Prominent Resume PDF Button */}
          <div
            data-reveal-item
            className="flex flex-col justify-between border-b border-[#1E293B] p-6 sm:p-10 lg:col-span-6 lg:border-r lg:border-b-0 lg:p-12"
          >
            <div>
              {/* Availability Status Badge */}
              <div className="inline-flex items-center gap-2 border border-[#1E293B] bg-[#0B0F19] px-3 py-1.5 text-[10.5px] font-semibold tracking-[0.14em] text-[#EDE3D2] uppercase">
                <span
                  aria-hidden="true"
                  className="h-1.5 w-1.5 rounded-full bg-[#3B82F6] shadow-[0_0_8px_rgba(59,130,246,0.95)]"
                />
                <span>{portfolioData.identity.statusBadge}</span>
              </div>

              {/* Oversized Stacked Display + Italic Serif CTA Headline */}
              <h2 id="contact-heading" className="mt-7 flex flex-col gap-1">
                <span className="block overflow-hidden">
                  <span
                    data-headline-line="2"
                    className="font-display block text-[clamp(3.6rem,8.4vw,6.8rem)] leading-[0.88] font-black tracking-[-0.02em] text-[#F3DEC4]"
                  >
                    {portfolioData.contact.headingLead}
                  </span>
                </span>
                <span className="block overflow-hidden">
                  <span
                    data-headline-line="1"
                    className="font-editorial block text-[clamp(3.1rem,6.8vw,5.6rem)] leading-[0.88] font-light tracking-[-0.02em] italic text-[#8BB8FF]"
                  >
                    {portfolioData.contact.headingItalic}
                  </span>
                </span>
                <span className="block overflow-hidden">
                  <span
                    data-headline-line="2"
                    className="font-display block text-[clamp(3.6rem,8.4vw,6.8rem)] leading-[0.88] font-black tracking-[-0.02em] text-[#F3DEC4]"
                  >
                    {portfolioData.contact.headingEnd.replace(".", "")}
                    <span className="text-[#3B82F6]">.</span>
                  </span>
                </span>
              </h2>

              <p className="mt-6 max-w-[48ch] text-[15px] leading-[1.75] text-[#B8B2A6]">
                {portfolioData.contact.subtitle}
              </p>
            </div>

            {/* Interactive 3D Executive Keycard */}
            <div className="flex justify-center lg:justify-start lg:py-6">
              <ExecutiveKeycard />
            </div>

            {/* Prominent PDF Resume CTA + Direct Email Launch */}
            <div className="mt-2 flex flex-col gap-3 border-t border-[#1E293B] pt-7 sm:flex-row sm:flex-wrap sm:items-center lg:mt-4">
              <Magnetic className="flex w-full sm:inline-flex sm:w-auto">
                <a
                  id="contact-resume-btn"
                  href={portfolioData.identity.resumeUrl}
                  download={portfolioData.identity.resumeFilename}
                  className="group inline-flex min-h-[48px] w-full items-center justify-center gap-3 bg-[#3B82F6] px-6 text-[11.5px] font-bold tracking-[0.16em] text-[#F8FAFC] uppercase shadow-[0_12px_28px_-10px_rgba(59,130,246,0.68)] transition-all duration-200 hover:bg-[#60A5FA] sm:w-auto"
                >
                  <Download
                    className="h-4 w-4 transition-transform duration-200 group-hover:translate-y-0.5"
                    aria-hidden="true"
                  />
                  <span>Download Resume PDF</span>
                </a>
              </Magnetic>

              <Magnetic className="flex w-full sm:inline-flex sm:w-auto">
                <a
                  href={`mailto:${portfolioData.contact.email}`}
                  className="inline-flex min-h-[48px] w-full items-center justify-center gap-2 border border-[#1E293B] bg-[#0B0F19] px-5 text-[11px] font-bold tracking-[0.16em] text-[#EDE3D2] uppercase transition-colors hover:border-[#3B82F6] hover:text-[#8BB8FF] sm:w-auto"
                >
                  <Mail className="h-4 w-4 text-[#3B82F6]" aria-hidden="true" />
                  <span>Let&apos;s Talk</span>
                  <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                </a>
              </Magnetic>
            </div>
          </div>

          {/* RIGHT COLUMN (6 cols): Editorial Direct Directory */}
          <div
            data-reveal-item
            className="flex flex-col justify-between p-5 sm:p-10 lg:col-span-6 lg:p-12"
          >
            <div>
              {/* Directory Top Meta Bar */}
              <div className="flex items-center justify-between border-b border-[#1E293B] pb-4 text-[10px] font-semibold tracking-[0.2em] text-[#B8B2A6] uppercase">
                <span>All Lines Are Open</span>
                <span className="inline-flex items-center gap-1.5 text-[#EDE3D2]">
                  <span>05 Channels</span>
                  <ArrowUpRight className="h-3.5 w-3.5 text-[#3B82F6]" />
                </span>
              </div>

              {/* Directory Header */}
              <div className="mt-6">
                <span className="block text-[10px] font-bold tracking-[0.22em] text-[#8BB8FF] uppercase">
                  The Direct Directory
                </span>
                <h3 className="mt-2.5 flex flex-wrap items-baseline gap-x-2.5">
                  <span className="font-display text-[clamp(2.6rem,5.2vw,3.8rem)] leading-[0.9] font-black tracking-[-0.015em] text-[#F3DEC4]">
                    FIND ME
                  </span>
                  <span className="font-editorial text-[clamp(2.3rem,4.6vw,3.3rem)] leading-[0.88] font-light italic text-[#8BB8FF]">
                    anywhere.
                  </span>
                </h3>
                <p className="mt-3 max-w-[44ch] text-[13.5px] leading-[1.65] text-[#B8B2A6] sm:text-[14.5px]">
                  Business enquiries, collaboration, or just a conversation.
                  Pick your preferred way to reach out.
                </p>
              </div>

              {/* 01: Featured Primary Channel Box (Email + Stacked Copy) */}
              <div
                onPointerMove={handleSpotlightMove}
                className="spotlight-surface mt-6 border border-[#3B82F6]/40 bg-[#0B0F19]/90 p-4 sm:p-5"
              >
                <div className="relative z-10 flex flex-wrap items-center justify-between gap-2 sm:flex-nowrap sm:gap-3">
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-1.5 text-[10px] font-bold tracking-[0.18em] text-[#8BB8FF] uppercase">
                      <span className="font-mono text-[#3B82F6]">01</span>
                      <span className="text-[#475569]">/</span>
                      <span>Primary Channel</span>
                    </div>
                    <span className="mt-1 block text-[9.5px] font-semibold tracking-[0.18em] text-[#8E887E] uppercase">
                      Recommended For Projects
                    </span>

                    <a
                      href={`mailto:${portfolioData.contact.email}`}
                      className="mt-1 inline-flex min-h-[40px] max-w-full items-center gap-1 py-2 text-[11.5px] font-semibold text-[#F3DEC4] transition-colors hover:text-[#8BB8FF] sm:mt-2 sm:gap-1.5 sm:text-[16px]"
                    >
                      <span className="whitespace-nowrap">
                        {portfolioData.contact.email}
                      </span>
                      <ArrowUpRight className="h-3.5 w-3.5 shrink-0 text-[#3B82F6] sm:h-4 sm:w-4" />
                    </a>
                  </div>

                  {/* Clean Stacked Copy Button */}
                  <button
                    id="contact-copy-email-btn"
                    type="button"
                    onClick={() =>
                      handleCopy(
                        "email",
                        portfolioData.contact.email,
                        "Email address"
                      )
                    }
                    className={`flex h-[54px] w-[58px] shrink-0 flex-col items-center justify-center gap-1 border text-[9px] font-bold tracking-[0.16em] uppercase transition-all ${
                      copiedKey === "email"
                        ? "border-[#3B82F6] bg-[#3B82F6] text-white"
                        : "border-[#1E293B] bg-[#111827] text-[#EDE3D2] hover:border-[#3B82F6] hover:text-[#8BB8FF]"
                    }`}
                  >
                    {copiedKey === "email" ? (
                      <>
                        <Check className="h-3.5 w-3.5" />
                        <span>Done</span>
                      </>
                    ) : (
                      <>
                        <Copy className="h-3.5 w-3.5 text-[#8BB8FF]" />
                        <span>Copy</span>
                      </>
                    )}
                  </button>
                </div>
              </div>

              {/* 02–05: Bold Display Editorial Channel List */}
              <div className="mt-2 divide-y divide-[#1E293B] border-b border-[#1E293B]">
                {socialChannels.map((channel) => (
                  <a
                    key={channel.num}
                    href={channel.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    onPointerMove={handleSpotlightMove}
                    className="spotlight-surface group flex items-center justify-between gap-4 px-2 py-4 transition-all duration-200 hover:bg-[#1E293B]/35 hover:px-3.5 sm:py-5"
                  >
                    <div className="relative z-10 flex items-center gap-4 sm:gap-5">
                      <span className="font-mono text-[11px] font-bold text-[#8E887E] transition-colors group-hover:text-[#3B82F6]">
                        {channel.num}
                      </span>
                      <div>
                        <span className="font-display block text-[clamp(1.65rem,4vw,2.15rem)] leading-[0.95] font-black tracking-[0.01em] text-[#F3DEC4] transition-colors group-hover:text-[#8BB8FF]">
                          {channel.name}
                        </span>
                        <span className="mt-1 block text-[10px] font-semibold tracking-[0.18em] text-[#8E887E] uppercase">
                          {channel.sub}
                        </span>
                      </div>
                    </div>

                    <span className="relative z-10 flex h-8 w-8 shrink-0 items-center justify-center border border-[#1E293B] bg-[#0B0F19] text-[#8BB8FF] transition-all duration-200 group-hover:border-[#3B82F6] group-hover:bg-[#3B82F6] group-hover:text-white">
                      <ArrowUpRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                    </span>
                  </a>
                ))}
              </div>
            </div>

            {/* Directory Bottom Status Footer */}
            <div className="mt-5 flex items-center justify-between pt-2">
              <div className="flex items-center gap-2.5 text-[10px] font-semibold tracking-[0.2em] text-[#B8B2A6] uppercase">
                <span
                  aria-hidden="true"
                  className="h-2 w-2 rounded-full bg-[#3B82F6] shadow-[0_0_8px_rgba(59,130,246,0.9)]"
                />
                <span>Your Move / I&apos;m Listening</span>
              </div>

              <span
                aria-hidden="true"
                className="flex h-7 w-7 items-center justify-center border border-[#3B82F6]/40 bg-[#3B82F6]/15 text-xs font-bold text-[#8BB8FF]"
              >
                ✦
              </span>
            </div>
          </div>
        </div>

        {/* Bottom Anchor Strip */}
        <div
          data-reveal-item
          className="mt-10 flex flex-col gap-5 border-t border-[#1E293B] pt-6 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between sm:gap-4"
        >
          <span className="text-[10.5px] font-semibold tracking-[0.2em] text-[#B8B2A6] uppercase">
            © 2026 {portfolioData.identity.brandName}
          </span>

          <div className="flex flex-wrap items-center gap-x-3 gap-y-2 text-[10.5px] font-semibold tracking-[0.16em] text-[#8E887E] uppercase">
            <span className="inline-flex items-center gap-1.5 text-[#B8B2A6]">
              <MapPin className="h-3.5 w-3.5 text-[#3B82F6]" />
              <span>{portfolioData.identity.cityShort}</span>
            </span>
            <span aria-hidden="true" className="text-[#334155]">
              ·
            </span>
            <button
              type="button"
              onClick={() =>
                handleCopy(
                  "footer-email",
                  portfolioData.contact.email,
                  "Email address"
                )
              }
              className="inline-flex min-h-[40px] items-center py-2 transition-colors hover:text-[#8BB8FF]"
            >
              {copiedKey === "footer-email" ? "Email Copied ✓" : "Copy Email"}
            </button>
            <span aria-hidden="true" className="text-[#334155]">
              ·
            </span>
            <a
              href={portfolioData.contact.whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[40px] items-center py-2 transition-colors hover:text-[#8BB8FF]"
            >
              WhatsApp ↗
            </a>
          </div>

          <button
            id="footer-back-to-top"
            type="button"
            onClick={() => scrollTo(0, 0)}
            className="group inline-flex min-h-[40px] w-fit items-center gap-2 border border-[#1E293B] bg-[#111827] px-4 py-2.5 text-[10px] font-bold tracking-[0.2em] text-[#EDE3D2] uppercase transition-colors hover:border-[#3B82F6] hover:text-[#8BB8FF]"
          >
            <ArrowUp className="h-3.5 w-3.5 text-[#3B82F6] transition-transform duration-200 group-hover:-translate-y-0.5" />
            <span>Back to Top</span>
          </button>
        </div>
      </div>

      {/* Instant Copy Confirmation Toast (Portaled to document.body) */}
      {toastMessage &&
        typeof document !== "undefined" &&
        createPortal(
          <div
            role="status"
            aria-live="polite"
            className="fixed right-5 bottom-20 z-[110] flex items-center gap-2.5 border border-[#3B82F6]/60 bg-[#0D1322] px-4 py-3 text-xs font-semibold tracking-[0.1em] text-[#EDE3D2] shadow-[0_16px_40px_-10px_rgba(0,0,0,0.85)] sm:bottom-5"
          >
            <span className="flex h-5 w-5 items-center justify-center rounded-full bg-[#3B82F6] text-white">
              <Check className="h-3 w-3" />
            </span>
            <span>{toastMessage}</span>
          </div>,
          document.body
        )}
    </footer>
  );
}
