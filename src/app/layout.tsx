import type { Metadata } from "next";
import { Geist_Mono, DM_Sans } from "next/font/google";
import PageSegmentedControl from "@/components/page-segmented-control/PageSegmentedControl";
import "./globals.css";

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const dmSans = DM_Sans({
  variable: "--font-dm-sans",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "BGR555 Palette Tool",
  description: "A dark-mode BGR555 palette tool",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="es"
      className={`${geistMono.variable} ${dmSans.variable} h-full antialiased`}
    >
      <body className="min-h-full">
        <PageSegmentedControl />
        {children}
      </body>
    </html>
  );
}
