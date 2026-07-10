import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "AI 商业雷达｜MBA/DBA 每日 AI 商业情报",
  description:
    "从企业家视角筛选 AI 新闻与高潜开源项目，用战略、商业模式和 ROI 框架形成企业行动。",
  openGraph: {
    title: "AI 商业雷达",
    description: "MBA/DBA 每日 AI 商业情报与高潜开源项目雷达",
    type: "website",
    locale: "zh_CN",
  },
  twitter: {
    card: "summary_large_image",
    title: "AI 商业雷达",
    description: "MBA/DBA 每日 AI 商业情报与高潜开源项目雷达",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="zh-CN">
      <body className={`${geistSans.variable} ${geistMono.variable}`}>
        {children}
      </body>
    </html>
  );
}
