import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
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
  title: {
    default: "JamatFinder — Mosque Directory & Live Jamaat Timings",
    template: "%s | JamatFinder",
  },
  description:
    "Find nearby mosques, live Jamaat prayer timings, facilities, accessibility details, and donation campaigns in English and Bangla.",
  openGraph: {
    title: "JamatFinder — Mosque Directory & Live Jamaat Timings",
    description:
      "Find nearby mosques, live Jamaat prayer timings, facilities, and community updates.",
    siteName: "JamatFinder",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "JamatFinder — Mosque Directory & Live Jamaat Timings",
    description:
      "Find nearby mosques, live Jamaat prayer timings, facilities, and community updates.",
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
