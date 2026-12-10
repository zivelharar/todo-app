import type { Metadata } from "next";
import "./globals.css";

const title = "רשימת משימות";
const description = "כל המשימות שלך במקום אחד. מכל מכשיר, בכל זמן.";

export const metadata: Metadata = {
  // The public address of the site, used to build full links to the preview image
  metadataBase: new URL("https://todo-app-ziv.vercel.app"),
  title,
  description,
  // Shown when the link is shared (WhatsApp, Facebook, Telegram, Slack...)
  openGraph: {
    title,
    description,
    url: "/",
    siteName: title,
    locale: "he_IL",
    type: "website",
  },
  twitter: { card: "summary_large_image", title, description },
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