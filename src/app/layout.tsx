import type { Metadata } from "next";
import { Space_Grotesk, DM_Sans } from "next/font/google";
import Providers from "@/components/layout/Providers";
import "./globals.css";

const spaceGrotesk = Space_Grotesk({
  variable: "--font-space-grotesk",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

const dmSans = DM_Sans({
  variable: "--font-dm-sans",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "RE:WORN — Premium Thrift Marketplace Pakistan",
  description: "Buy and sell preloved fashion in Pakistan. Sustainable, affordable, and authentic.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${spaceGrotesk.variable} ${dmSans.variable} h-full antialiased`}>
      <body className="min-h-full flex flex-col bg-[#F5F1E8] text-[#252525] font-sans">
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
