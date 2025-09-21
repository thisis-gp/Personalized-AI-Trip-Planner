import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import GlobalErrorHandler from "@/components/GlobalErrorHandler";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "TripGenie AI - Personalized Trip Planner",
  description: "AI-powered personalized trip planner that creates tailored itineraries for your budget, interests, and preferences. Built for Google AI Exchange Hackathon.",
  keywords: ["AI", "trip planner", "travel", "itinerary", "personalized", "India", "Google Gemini"],
  authors: [{ name: "TripGenie AI Team" }],
};

export const viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#1e40af",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased`}
      >
        <GlobalErrorHandler />
        {children}
      </body>
    </html>
  );
}
