import type { Metadata, Viewport } from "next";

export const metadata: Metadata = {
  title: {
    default: "Chạm Việt — Khám phá di sản & đặc sản Việt Nam",
    template: "%s | Chạm Việt",
  },
  description:
    "Ứng dụng du lịch & thương mại địa phương: khám phá điểm đến, lễ hội, ẩm thực và mua đặc sản của các tỉnh thành Việt Nam. Đa ngôn ngữ, PWA, thanh toán VNPay.",
  keywords: [
    "du lịch Việt Nam",
    "di sản văn hóa",
    "đặc sản",
    "lễ hội",
    "ẩm thực",
    "mua sắm trực tuyến",
    "VNPay",
    "PWA",
  ],
  authors: [{ name: "Chạm Việt" }],
  creator: "Chạm Việt",
  publisher: "Chạm Việt",
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
  openGraph: {
    type: "website",
    locale: "vi_VN",
    url: "https://cham-viet.vercel.app",
    siteName: "Chạm Việt",
    title: "Chạm Việt — Khám phá di sản & đặc sản Việt Nam",
    description:
      "Khám phá điểm đến, lễ hội, ẩm thực và mua đặc sản của các tỉnh thành Việt Nam.",
    images: [
      {
        url: "/icons/icon-512.png",
        width: 512,
        height: 512,
        alt: "Chạm Việt",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Chạm Việt — Khám phá di sản & đặc sản Việt Nam",
    description:
      "Ứng dụng du lịch & thương mại địa phương: khám phá điểm đến, lễ hội, ẩm thực và mua đặc sản.",
    images: ["/icons/icon-512.png"],
  },
  icons: {
    icon: [
      { url: "/icons/icon-192.png", sizes: "192x192", type: "image/png" },
      { url: "/icons/icon-512.png", sizes: "512x512", type: "image/png" },
    ],
    apple: "/icons/icon-512.png",
    shortcut: "/icons/icon-192.png",
    other: [
      {
        rel: "mask-icon",
        url: "/icons/icon-maskable-512.png",
        color: "#85131a",
      },
    ],
  },
  manifest: "/manifest.webmanifest",
  appleWebApp: {
    capable: true,
    statusBarStyle: "black-translucent",
    title: "Chạm Việt",
  },
  formatDetection: {
    telephone: false,
    address: false,
    email: false,
  },
  category: "travel",
  classification: "Địa lý & Du lịch",
  verification: {
    google: "google-site-verification-code",
  },
};

export const viewport: Viewport = {
  themeColor: "#85131a",
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
  userScalable: true,
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="vi">
      <head>
        <link rel="preconnect" href="https://images.unsplash.com" />
        <link rel="preconnect" href="https://media-cdn-v2.laodong.vn" />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link rel="dns-prefetch" href="https://fonts.googleapis.com" />
        <link rel="dns-prefetch" href="https://fonts.gstatic.com" />
      </head>
      <body>{children}</body>
    </html>
  );
}