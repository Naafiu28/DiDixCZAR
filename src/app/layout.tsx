import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import { Shell } from "@/components/shell";
import { asset } from "@/lib/asset";
import "./globals.css";

const title = "DiDixCZAR: kit for crossing Dhaka";
const description = "Shoes, winter layers, kids' knits and things to carry. Pick the colours of your runner in 3D and pay in cash when it arrives.";

export const metadata: Metadata = {
  metadataBase: new URL(process.env.SITE_URL ?? "http://localhost:3000"),
  title: { default: title, template: "%s | DiDixCZAR" },
  description,
  icons: { icon: asset("/icon.svg"), apple: asset("/apple-icon.png") },
  openGraph: { title, description, images: [asset("/share.jpg")], type: "website" },
  twitter: { card: "summary_large_image" },
};
export const viewport: Viewport = { themeColor: "#20241a" };

export default function Layout({ children }: { children: ReactNode }) {
  return <html lang="en"><body><Shell>{children}</Shell></body></html>;
}
