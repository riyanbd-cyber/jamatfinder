import type { Metadata } from "next";
import { Geist, Geist_Mono, Hind_Siliguri, Amiri, Anek_Bangla } from "next/font/google";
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

const anekBangla = Anek_Bangla({
  subsets: ["bengali", "latin"],
  weight: ["600", "700"],
  variable: "--font-heading",
});

export const metadata: Metadata = {
  title: {
    default: "Jamat Finder - Mosque Directory & Live Jamaat Timings",
    template: "%s | Jamat Finder",
  },
  description:
    "Find nearby mosques, live Jamaat prayer timings, facilities, accessibility details, and donation campaigns in English and Bangla.",
  openGraph: {
    title: "Jamat Finder - Mosque Directory & Live Jamaat Timings",
    description:
      "Find nearby mosques, live Jamaat prayer timings, facilities, and community updates.",
    siteName: "Jamat Finder",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Jamat Finder - Mosque Directory & Live Jamaat Timings",
    description:
      "Find nearby mosques, live Jamaat prayer timings, facilities, and community updates.",
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="bn"
      className={`${geistSans.variable} ${geistMono.variable} ${hindSiliguri.variable} ${amiri.variable} ${anekBangla.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
