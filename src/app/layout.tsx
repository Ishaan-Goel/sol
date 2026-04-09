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
        {/* Importmap must be first so dynamically-injected module scripts can resolve bare specifiers */}
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link href="https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@400;500;700&family=Inter:opsz,wght@14..32,300;14..32,400;14..32,500&display=swap" rel="stylesheet" />
        <script type="importmap" dangerouslySetInnerHTML={{ __html: JSON.stringify({
          imports: {
            "three":           "https://cdn.jsdelivr.net/npm/three@0.183.2/build/three.webgpu.js",
            "three/webgpu":    "https://cdn.jsdelivr.net/npm/three@0.183.2/build/three.webgpu.js",
            "three/tsl":       "https://cdn.jsdelivr.net/npm/three@0.183.2/build/three.tsl.js",
            "three/addons/":   "https://cdn.jsdelivr.net/npm/three@0.183.2/examples/jsm/",
            "stats-gl":        "https://cdn.jsdelivr.net/npm/stats-gl@4.0.2/dist/main.js",
            "lil-gui":         "https://cdn.jsdelivr.net/npm/lil-gui@0.21.0/dist/lil-gui.esm.js"
          }
        })}} />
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
