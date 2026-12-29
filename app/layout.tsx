import localFont from "next/font/local";
import { AppShell } from "../components/layout/AppShell";
import { t } from "../lib/i18n/en";
import "./globals.css";

const inter = localFont({
  src: "./Inter.woff2",
  weight: "100 900",
  variable: "--inter",
  display: "swap",
  preload: false,
});
export const metadata = {
  title: t.appName,
  description: t.description,
  manifest: "/manifest.webmanifest",
  appleWebApp: { capable: true, title: t.appName },
  icons: { apple: "/icons/apple-touch.png" },
};
export const viewport = {
  viewportFit: "cover",
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f7f5f2" },
    { media: "(prefers-color-scheme: dark)", color: "#0d0c10" },
  ],
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" data-theme="system" className={inter.variable}>
      <body>
        <AppShell>{children}</AppShell>
      </body>
    </html>
  );
}
