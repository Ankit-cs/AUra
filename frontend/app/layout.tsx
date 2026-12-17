import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "AUra — AU Bank Multilingual Inbound Voice Counter",
  description:
    "Both sides of the multilingual voice banking counter: the caller experience in 10+ Indian languages, and the supervisor control room with policy gates, priority handoff, and a hash-chained audit ledger.",
};

export const viewport: Viewport = {
  themeColor: "#050505",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark">
      <body className="antialiased bg-background text-foreground">
        {children}
      </body>
    </html>
  );
}
