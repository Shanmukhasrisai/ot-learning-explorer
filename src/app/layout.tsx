import type { Metadata } from "next";
import "./globals.css";
import Navbar from "@/components/Navbar";

export const metadata: Metadata = {
  title: "OT Atlas — Explore the world of operational technology",
  description: "An interactive field guide to Purdue architecture, industrial protocols, PLC ladder logic, and OT security.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body><Navbar />{children}</body></html>;
}
