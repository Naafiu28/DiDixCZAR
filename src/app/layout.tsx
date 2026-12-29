import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "DiDixCZAR — Tactical Lifestyle Gear & Online Store",
  description:
    "Bangladesh Cash-on-Delivery lifestyle store built with Next.js, TypeScript, Tailwind CSS, Framer Motion, shadcn/ui, Three.js, Node.js & PostgreSQL.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-obsidian text-bone antialiased">{children}</body>
    </html>
  );
}
