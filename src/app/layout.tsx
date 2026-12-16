import type { Metadata } from "next";
import { PWARegister } from "@/components/pwa-register";
import "./globals.css";
export const metadata: Metadata = {
  title: "OmniAI — One workspace. Every intelligence.",
  description: "A unified workspace for leading AI models.",
  applicationName: "OmniAI",
  manifest: "/manifest.webmanifest",
  appleWebApp: { capable: true, statusBarStyle: "black-translucent", title: "OmniAI" },
  icons: { icon: [{ url: "/icons/omniai-192.svg", type: "image/svg+xml" }], apple: [{ url: "/icons/omniai-192.png", type: "image/png" }] },
  themeColor: "#09090f"
};
export default function RootLayout({ children }: Readonly<{children: React.ReactNode}>) {
  return <html lang="en" suppressHydrationWarning><body><PWARegister />{children}</body></html>;
}
