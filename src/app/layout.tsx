import type { Metadata, Viewport } from "next";
import "./globals.css";
import PwaInstallPrompt from "@/components/PwaInstallPrompt";

export const metadata: Metadata = {
  title: "AVN Enterprises — Namaste India Ice Cream | Meerut",
  description:
    "Authorised Namaste India Ice Cream Distributorship — Khirwa Road & NH-58, Meerut. Retail Shop & Mandap Bulk Ordering Portal.",
  manifest: "/manifest.webmanifest",
  appleWebApp: {
    capable: true,
    statusBarStyle: "black-translucent",
    title: "AVN Ice Cream",
  },
};

export const viewport: Viewport = {
  themeColor: "#4b1e0e",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="bg-slate-950 text-slate-100 antialiased">
        <PwaInstallPrompt />
        {children}
      </body>
    </html>
  );
}