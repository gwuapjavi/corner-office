import type { Metadata, Viewport } from "next";
import { Press_Start_2P, VT323 } from "next/font/google";
import "./globals.css";

// Two pixel fonts: a chunky arcade one for labels and numbers,
// and a narrow terminal one for readable text.
const pixel = Press_Start_2P({ weight: "400", subsets: ["latin"], variable: "--font-press" });
const term = VT323({ weight: "400", subsets: ["latin"], variable: "--font-vt" });

export const metadata: Metadata = {
  title: "Corner Office",
  description: "A daily game for IB recruiting. Climb the tower to the corner office.",
};

export const viewport: Viewport = {
  themeColor: "#07051a",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${pixel.variable} ${term.variable} h-full antialiased`}>
      <body className="min-h-full flex flex-col font-term">{children}</body>
    </html>
  );
}
