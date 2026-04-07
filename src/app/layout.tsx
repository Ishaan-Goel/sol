import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { NavWrapper } from "@/components/NavWrapper";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "CalSpots",
  description: "ML-powered heat vulnerability mapping for California — real-time weather, climate projections, and 3D visualization",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark">
      <head>
        <meta property="og:title" content="CalSpots" />
        <meta property="og:description" content="Explore California's heat vulnerability hotspots through interactive 3D mapping, live weather, and climate projections!" />
        <meta property="og:image" content="/ogimage.png" />
        <meta property="og:type" content="website" />
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content="CalSpots" />
        <meta name="twitter:description" content="Explore California's heat vulnerability hotspots through interactive 3D mapping, live weather, and climate projections!" />
        <meta name="twitter:image" content="/ogimage.png" />
      </head>
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased`}
      >
        <NavWrapper />
        {children}
      </body>
    </html>
  );
}
