import type { Metadata } from "next";
import { ThemeShortcut } from "@/components/theme-shortcut";
import { Geist, Geist_Mono, Instrument_Serif } from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const instrumentSerif = Instrument_Serif({
  variable: "--font-instrument-serif",
  weight: "400",
  subsets: ["latin"],
});

// Link previews need an absolute image URL. On Vercel, use the deployment host
// so the Unpack preview image is not resolved against localhost.
const siteUrl = process.env.VERCEL_PROJECT_PRODUCTION_URL
  ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
  : process.env.VERCEL_URL
    ? `https://${process.env.VERCEL_URL}`
    : "http://localhost:3000";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: "Unpack — your student developer offers, in one place",
  description:
    "Connect GitHub and see the student developer offers you're eligible for, with a simple way to track what you've claimed.",
};

// Runs before paint so the stored theme is applied without a flash of the
// wrong theme. The stored theme is "light" or "dark". An older "system" value,
// or a missing (or unknown) value, falls back to the current resolved
// appearance (the operating system preference), otherwise light, and is saved
// as that theme. Also records the theme on <html data-theme-mode> so the theme
// menu icon is right before hydration.
const themeScript = `(function(){var d=document.documentElement;var t="light";try{var m=localStorage.getItem("unpack-theme");if(m==="light"||m==="dark"){t=m}else{t=window.matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light";try{localStorage.setItem("unpack-theme",t)}catch(e){}}}catch(e){}d.classList.toggle("dark",t==="dark");d.style.colorScheme=t;d.dataset.themeMode=t})();`;

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} ${instrumentSerif.variable} h-full antialiased`}
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body className="min-h-full flex flex-col bg-white text-neutral-900 dark:bg-[#08090a] dark:text-neutral-200">
        <ThemeShortcut />
        {children}
      </body>
    </html>
  );
}
