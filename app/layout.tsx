import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "רשימת משימות",
  description: "To Do list עם Next.js ו-MongoDB",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="he" dir="rtl">
      <body>{children}</body>
    </html>
  );
}