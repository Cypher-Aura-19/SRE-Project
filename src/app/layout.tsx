import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "SG Technologies POS",
  description: "Modern Point of Sale System",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-cream">{children}</body>
    </html>
  );
}
