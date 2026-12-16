import type { Metadata, Viewport } from "next";
import {
  Big_Shoulders,
  Instrument_Sans,
  Instrument_Serif,
} from "next/font/google";
import { SmoothScrollProvider } from "@/components/providers/SmoothScrollProvider";
import { SoundProvider } from "@/components/providers/SoundProvider";
import { portfolioData } from "@/data/portfolio";
import "./globals.css";

const bigShoulders = Big_Shoulders({
  subsets: ["latin"],
  weight: ["700", "800", "900"],
  variable: "--font-big-shoulders",
  display: "swap",
});

const instrumentSerif = Instrument_Serif({
  subsets: ["latin"],
  weight: ["400"],
  style: ["normal", "italic"],
  variable: "--font-instrument-serif",
  display: "swap",
});

const instrumentSans = Instrument_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-instrument-sans",
  display: "swap",
});

const SITE_URL = "https://mainulanik.vercel.app";
const SITE_TITLE = "Mainul Islam Anik — Key Account Strategist";
const SITE_DESCRIPTION =
  "Key Account Manager & B2B Tech Strategist in Dhaka. Building enduring client partnerships and predictable revenue growth.";

export const viewport: Viewport = {
  themeColor: "#0B0F19",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: SITE_TITLE,
  description: SITE_DESCRIPTION,
  authors: [{ name: portfolioData.identity.fullName }],
  keywords: [
    "Mainul Islam Anik",
    "Key Account Manager",
    "Business Development",
    "Sales Executive",
    "Be-Up Tech Agency",
    "Betopia Group",
    "University of Dhaka",
    "Dhaka",
    "IT & Tech Services",
  ],
  openGraph: {
    title: SITE_TITLE,
    description: SITE_DESCRIPTION,
    url: SITE_URL,
    siteName: "Mainul Islam Anik",
    type: "website",
    locale: "en_US",
  },
  twitter: {
    card: "summary_large_image",
    title: SITE_TITLE,
    description: SITE_DESCRIPTION,
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const personJsonLd = {
    "@context": "https://schema.org",
    "@type": "Person",
    name: portfolioData.identity.fullName,
    jobTitle: portfolioData.identity.title,
    description: portfolioData.identity.heroBio,
    worksFor: {
      "@type": "Organization",
      name: portfolioData.identity.company,
    },
    alumniOf: {
      "@type": "CollegeOrUniversity",
      name: "University of Dhaka",
    },
    address: {
      "@type": "PostalAddress",
      addressLocality: "Dhaka",
      addressCountry: "Bangladesh",
    },
    email: `mailto:${portfolioData.contact.email}`,
    sameAs: [portfolioData.contact.linkedinUrl],
  };

  return (
    <html
      lang="en"
      className={`${bigShoulders.variable} ${instrumentSerif.variable} ${instrumentSans.variable}`}
    >
      <body className="min-h-[100svh] bg-[#0B0F19] text-[#F8FAFC] antialiased">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(personJsonLd) }}
        />
        <div aria-hidden="true" className="editorial-film-grain" />
        <SoundProvider>
          <SmoothScrollProvider>{children}</SmoothScrollProvider>
        </SoundProvider>
      </body>
    </html>
  );
}
