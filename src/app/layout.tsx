import type { Metadata } from "next";
import { Geist, Geist_Mono, Hind_Siliguri, Amiri } from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const hindSiliguri = Hind_Siliguri({
  subsets: ["bengali", "latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-bangla",
});

const amiri = Amiri({
  subsets: ["arabic"],
  weight: ["400", "700"],
  variable: "--font-arabic",
});

export const metadata: Metadata = {
  title: {
    default: "JamatFinder - Mosque Directory & Live Jamaat Timings",
    template: "%s | JamatFinder",
  },
  description:
    "Find nearby mosques, live Jamaat prayer timings, facilities, accessibility details, and donation campaigns in English and Bangla.",
  openGraph: {
    title: "JamatFinder - Mosque Directory & Live Jamaat Timings",
    description:
      "Find nearby mosques, live Jamaat prayer timings, facilities, and community updates.",
    siteName: "JamatFinder",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "JamatFinder - Mosque Directory & Live Jamaat Timings",
    description:
      "Find nearby mosques, live Jamaat prayer timings, facilities, and community updates.",
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="bn"
      className={`${geistSans.variable} ${geistMono.variable} ${hindSiliguri.variable} ${amiri.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
