import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "EVERSION — Intus Solidi, Foris Invicti",
    template: "%s — EVERSION"
  },
  description: "Ruang bersama angkatan EVERSION. Intus Solidi, Foris Invicti.",
  applicationName: "EVERSION"
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#240046"
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="id">
      <body>{children}</body>
    </html>
  );
}