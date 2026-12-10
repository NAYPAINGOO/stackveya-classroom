import type { Metadata, Viewport } from "next";
import { Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";

const jakarta = Plus_Jakarta_Sans({ subsets: ["latin"], variable: "--font-jakarta", display: "swap" });

export const metadata: Metadata = {
  title: { default: "StackVeya — Learn the Tools. Understand the Code. Build with Confidence.", template: "%s · StackVeya" },
  description: "A guided full-stack website development learning platform for university students: ten development stages, a tool library, practical activities and a PBL project workspace.",
};

export const viewport: Viewport = { themeColor: "#F6EEE8" };

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en" className={jakarta.variable}><body>{children}</body></html>;
}
