import type { Metadata, Viewport } from "next";
import { Titillium_Web } from "next/font/google";
import "./globals.css";
import { THEME_INIT_SCRIPT, THEME_COLOR, DEFAULT_THEME } from "@/lib/theme";

const titillium = Titillium_Web({
  subsets: ["latin"],
  weight: ["400", "600", "700", "900"],
  variable: "--font-titillium",
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "Allcess",
    template: "%s | Allcess",
  },
  description:
    "The simplest way to run a professional accessibility scan on your store. Automated scanning with axe-core, results explained in plain English.",
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000"),
  openGraph: {
    title: "Allcess",
    description:
      "The simplest way to run a professional accessibility scan on your store.",
    type: "website",
  },
};

// Tints the browser chrome on mobile to match the page it is framing. This
// is the default; ThemeToggle rewrites the tag when someone picks the other
// theme, since a static tag cannot know what is in localStorage.
export const viewport: Viewport = {
  themeColor: THEME_COLOR[DEFAULT_THEME],
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    // `suppressHydrationWarning` because the script below adds a class to this
    // element before React sees it, which is the entire point of running it
    // there: any later and the page has already painted in the wrong theme.
    <html lang="en" className={titillium.variable} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_INIT_SCRIPT }} />
      </head>
      <body className="min-h-screen bg-canvas text-ink">{children}</body>
    </html>
  );
}
