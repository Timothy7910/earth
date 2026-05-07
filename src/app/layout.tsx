import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "World Capitals 3D",
  description: "Interactive 3D globe for exploring world capitals.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="zh-Hant">
      <body>{children}</body>
    </html>
  );
}
