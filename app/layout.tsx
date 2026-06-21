import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Secret Key Vault",
  description: "Generate and encrypt API keys locally in your browser.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
