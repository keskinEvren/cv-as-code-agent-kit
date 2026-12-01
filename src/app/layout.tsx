import type { Metadata } from "next";
import { IBM_Plex_Sans } from "next/font/google";

import { loadResume } from "@/lib/resume";

import "./globals.css";

const plexSans = IBM_Plex_Sans({
  subsets: ["latin", "latin-ext"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-plex-sans",
  display: "swap",
});

export function generateMetadata(): Metadata {
  const { basics } = loadResume();
  return {
    title: {
      default: `${basics.name} - CV`,
      template: `%s | ${basics.name}`,
    },
    description: `CV for ${basics.name}, generated from a single validated career-data source.`,
  };
}

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={plexSans.variable}>
      <body>{children}</body>
    </html>
  );
}
