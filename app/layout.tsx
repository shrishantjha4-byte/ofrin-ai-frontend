import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Ofrin AI — Smart Presentation, Excel & Docs Suite for India",
  description: "Generate Indian-styled PPTs, Excel Sheets with Charts, and Official Docs in seconds.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="antialiased bg-slate-50 text-slate-900">{children}</body>
    </html>
  );
}
