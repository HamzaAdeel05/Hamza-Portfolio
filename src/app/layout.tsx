import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { Ocean } from "@/components/ocean/Ocean";
import { Header } from "@/components/site/Header";
import { SkipLink } from "@/components/site/SkipLink";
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
    default: "Hamza Adeel, Web Developer and AI Automation Engineer",
    template: "%s | Hamza Adeel",
  },
  description:
    "Hamza Adeel is a full-stack web developer and AI automation engineer in Lahore. Case studies, services, experience and contact.",
};

export const viewport: Viewport = { themeColor: "#000102" };

/** The ocean and the navigation outlive every page: moving between them is one dive. */
export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      data-scroll-behavior="smooth"
      className={`${geistSans.variable} ${geistMono.variable} antialiased`}
    >
      <body className="min-h-svh">
        <SkipLink />
        <Ocean />
        <Header />
        {children}
      </body>
    </html>
  );
}
