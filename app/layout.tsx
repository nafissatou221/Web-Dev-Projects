import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "LifeBalance — tasks and money, in one place",
  description:
    "Track your daily tasks and your budget in one private, secure workspace.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en">
      <body className="min-h-full antialiased">{children}</body>
    </html>
  );
}
