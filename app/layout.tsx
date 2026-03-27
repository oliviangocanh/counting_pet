import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Dem Thu Cung - Game Hoc Sinh",
  description: "Game dem thu cung - Nguoi choi dua voi AI de dem so cho va meo trong anh",
};

export const viewport: Viewport = {
  themeColor: "#4682b4",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="vi">
      <body>{children}</body>
    </html>
  );
}
