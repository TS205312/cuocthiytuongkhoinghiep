import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Chạm Việt — Chạm vào di sản",
  description: "Khám phá di sản, văn hóa, ẩm thực và sản phẩm Việt Nam.",
  manifest: "/manifest.webmanifest",
  appleWebApp: {
    capable: true,
    statusBarStyle: "black-translucent",
    title: "Chạm Việt",
  },
};
export const viewport: Viewport = {
  themeColor: "#8e1016",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="vi">
      <body>{children}</body>
    </html>
  );
}
