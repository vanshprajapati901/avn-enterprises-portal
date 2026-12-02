import type { Metadata, Viewport } from "next";
import "./globals.css";
import PwaInstallPrompt from "@/components/PwaInstallPrompt";

export const metadata: Metadata = {
  title: "AVN Enterprises — Namaste India Ice Cream | Meerut",
  description:
    "Authorised Namaste India Ice Cream Distributorship — Khirwa Road & NH-58, Meerut. Retail Shop & Mandap Bulk Ordering Portal.",
  manifest: "/manifest.webmanifest",
  icons: {
    icon: "/icon.svg",
    shortcut: "/icon.svg",
    apple: "/icon.svg",
  },
  appleWebApp: {
    capable: true,
    statusBarStyle: "black-translucent",
    title: "AVN Enterprises",
  },
};

export const viewport: Viewport = {
  themeColor: "#ec4899",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="bg-[#070612] text-slate-100 antialiased">
        <PwaInstallPrompt />
        {children}
      </body>
    </html>
  );
}