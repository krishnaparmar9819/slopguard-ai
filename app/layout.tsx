import type { Metadata } from "next";
import { GeistSans } from "geist/font/sans";
import { GeistMono } from "geist/font/mono";
import "./globals.css";


export const metadata: Metadata = {
  title: "SlopGuard AI — Turn AI Slop into Production-Grade Craft",
  description: "Audit AI-generated code for hallucinations, security gaps, and over-engineering.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${GeistSans.variable} ${GeistMono.variable}`}>
      <body className="bg-slate-950 text-slate-100 antialiased min-h-screen">{children}</body>
    </html>
  );
}
