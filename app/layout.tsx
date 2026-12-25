import type { Metadata, Viewport } from "next";
import { Noto_Serif_JP, Space_Grotesk } from "next/font/google";
import "./globals.css";

const serif = Noto_Serif_JP({ subsets: ["latin"], weight: ["500", "900"], variable: "--font-serif-jp", display: "swap" });
const sans = Space_Grotesk({ subsets: ["latin"], variable: "--font-grotesk", display: "swap" });

export const metadata: Metadata = {
  title: "SUSHI VERSE | The Art of Japanese Cuisine",
  description: "Every bite, a different world. A fictional sushi restaurant told through six dishes on a turning conveyor.",
};
export const viewport: Viewport = { themeColor: "#171310", viewportFit: "cover" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${serif.variable} ${sans.variable}`}>
      <body>
        <noscript><style>{`.loader{display:none!important}`}</style></noscript>
        {children}
      </body>
    </html>
  );
}
