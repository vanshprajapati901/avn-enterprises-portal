import type { Metadata, Viewport } from "next";
import "./globals.css";
import PwaInstallPrompt from "@/components/PwaInstallPrompt";
import PartnerSheetSync from "@/components/PartnerSheetSync";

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
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  viewportFit: "cover",
  themeColor: "#070612",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="h-full bg-[#070612]">
      <body className="min-h-[100dvh] w-full bg-[#070612] text-slate-100 antialiased overflow-x-hidden flex flex-col">
        <PwaInstallPrompt />
        <PartnerSheetSync />
        {children}
      </body>
    </html>
  );
}