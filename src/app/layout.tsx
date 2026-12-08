import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "SmartCart AI — Intelligent Grocery Assistant & Budget Optimizer",
  description:
    "AI-powered multi-store grocery price comparison, budget basket optimizer, and smart substitution engine.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className="min-h-screen antialiased">{children}</body>
    </html>
  );
}
