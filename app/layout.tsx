import type { Metadata, Viewport } from "next";
import { Suspense } from "react";
import { Geist, Sora, JetBrains_Mono } from "next/font/google";
import { RallyTrackProvider } from "@/components/providers/RallyTrackProvider";
import { SmoothScrollProvider } from "@/components/providers/SmoothScrollProvider";
import { PageTransitionLoader } from "@/components/ui/PageTransitionLoader";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const sora = Sora({
  variable: "--font-sora",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
});

const jetbrainsMono = JetBrains_Mono({
  variable: "--font-jetbrains-mono",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#0A0B0E",
};

export const metadata: Metadata = {
  title: "RallyTrack — Badminton Doubles Score & Analytics",
  description:
    "Obsidian Kinetic badminton doubles live scoring and post-match analytics platform.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${sora.variable} ${jetbrainsMono.variable} h-full antialiased dark`}
    >
      <body className="min-h-full bg-[#0A0B0E] text-[#F8FAFC] antialiased selection:bg-[#FF5E00]/30 selection:text-white">
        <SmoothScrollProvider>
          <RallyTrackProvider>
            <Suspense fallback={null}>
              <PageTransitionLoader />
            </Suspense>
            {children}
          </RallyTrackProvider>
        </SmoothScrollProvider>
      </body>
    </html>
  );
}
