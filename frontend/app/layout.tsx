import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "AUra — AU Bank Multilingual Inbound Voice Counter",
  description:
    "Both sides of the multilingual voice banking counter: the caller experience in 12 AU Bank languages, and the supervisor control room with policy gates, priority handoff, and a hash-chained audit ledger.",
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: dark)", color: "#050505" },
    { media: "(prefers-color-scheme: light)", color: "#ffffff" },
  ],
};

/* Applied before first paint so the saved theme never flashes: dark ledger by default,
   switching to light cleanly when "customs-theme" === "light". */
const THEME_BOOT = `(function(){try{var t=localStorage.getItem("customs-theme");if(t==="light")document.documentElement.classList.add("light")}catch(e){}})();`;

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_BOOT }} />
      </head>
      <body className="antialiased bg-background text-foreground">
        {children}
      </body>
    </html>
  );
}
