import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import "./globals.css";
import { THEME_INIT_SCRIPT, THEME_COLOR, DEFAULT_THEME } from "@/lib/theme";
import { SITE_URL } from "@/lib/site-meta";

// IBM Plex, self-hosted. Served from our own domain rather than Google
// Fonts, so a page load makes no third-party request and the build doesn't
// depend on reaching fonts.googleapis.com. Latin and Latin Extended are
// separate families stacked in the Tailwind config: the browser falls
// through to the second only for glyphs the first lacks (ş, ğ, ı and the
// like), which keeps the common case to one small file per weight.
const plexSans = localFont({
  src: [
    { path: "../fonts/ibm-plex-sans-latin-400-normal.woff2", weight: "400", style: "normal" },
    { path: "../fonts/ibm-plex-sans-latin-400-italic.woff2", weight: "400", style: "italic" },
    { path: "../fonts/ibm-plex-sans-latin-500-normal.woff2", weight: "500", style: "normal" },
    { path: "../fonts/ibm-plex-sans-latin-600-normal.woff2", weight: "600", style: "normal" },
    { path: "../fonts/ibm-plex-sans-latin-700-normal.woff2", weight: "700", style: "normal" },
  ],
  variable: "--font-sans",
  display: "swap",
});

const plexSansExt = localFont({
  src: [
    { path: "../fonts/ibm-plex-sans-latin-ext-400-normal.woff2", weight: "400", style: "normal" },
    { path: "../fonts/ibm-plex-sans-latin-ext-500-normal.woff2", weight: "500", style: "normal" },
    { path: "../fonts/ibm-plex-sans-latin-ext-600-normal.woff2", weight: "600", style: "normal" },
    { path: "../fonts/ibm-plex-sans-latin-ext-700-normal.woff2", weight: "700", style: "normal" },
  ],
  variable: "--font-sans-ext",
  display: "swap",
  preload: false,
});

const plexMono = localFont({
  src: [
    { path: "../fonts/ibm-plex-mono-latin-400-normal.woff2", weight: "400", style: "normal" },
    { path: "../fonts/ibm-plex-mono-latin-500-normal.woff2", weight: "500", style: "normal" },
  ],
  variable: "--font-mono",
  display: "swap",
  preload: false,
});

export const metadata: Metadata = {
  title: {
    default: "Allcess",
    template: "%s | Allcess",
  },
  description:
    "The simplest way to run a professional accessibility scan on your store. Automated scanning with axe-core, results explained in plain English.",
  metadataBase: new URL(SITE_URL),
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
    <html lang="en" className={`${plexSans.variable} ${plexSansExt.variable} ${plexMono.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_INIT_SCRIPT }} />
      </head>
      <body className="min-h-screen bg-canvas text-ink antialiased">{children}</body>
    </html>
  );
}
