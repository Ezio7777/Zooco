import type { Metadata, Viewport } from "next";
import { Plus_Jakarta_Sans, Inter } from "next/font/google";
import { Providers } from "./providers";
import "./globals.css";

const display = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-display",
  weight: ["500", "600", "700", "800"],
});

const body = Inter({
  subsets: ["latin"],
  variable: "--font-body",
  weight: ["400", "500", "600"],
});

export const metadata: Metadata = {
  title: "Zooco — Daily Pet Reminders",
  description: "Never miss a walk, meal, or vet visit. Gentle daily reminders for your pet's routine.",
  manifest: "/manifest.webmanifest",
  appleWebApp: {
    capable: true,
    statusBarStyle: "default",
    title: "Zooco",
  },
};

export const viewport: Viewport = {
  themeColor: "#22A55D",
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={`${display.variable} ${body.variable} font-body`}>
        <Providers>
          <div className="mx-auto min-h-screen max-w-md bg-canvas dark:bg-canvas-dark pb-24">{children}</div>
        </Providers>
      </body>
    </html>
  );
}
