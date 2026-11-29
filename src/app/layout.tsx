import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import Image from "next/image";
import wordmark from "../../public/brand/csusb-wordmark.png";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: { default: "Student Information System", template: "%s · SIS" },
  description: "A lightweight student information system built with Next.js and MySQL.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}>
      <body className="flex min-h-full flex-col font-sans">
        <header className="bg-white shadow-sm">
          <div className="mx-auto flex max-w-6xl items-center gap-3 px-4 py-3">
            <Image src={wordmark} alt="CSUSB" height={44} priority />
            <span className="border-l-2 border-brand-600 pl-3 leading-tight">
              <span className="block text-base font-bold tracking-tight text-ink">Student Information</span>
              <span className="block text-xs font-semibold uppercase tracking-widest text-brand-600">System</span>
            </span>
          </div>
          {/* Two-tone stripe in the logo's black and blue */}
          <div className="h-1 bg-ink" />
          <div className="h-1 bg-brand-600" />
        </header>
        <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8">{children}</main>
        <footer className="bg-ink py-4 text-center text-xs text-slate-400">
          Student Information System · Go <span className="font-semibold text-brand-300">Yotes!</span>
        </footer>
      </body>
    </html>
  );
}
