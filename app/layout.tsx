import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Petvia | Gestão veterinária · SINA",
  description: "Plataforma white label para clínicas veterinárias e pet shops, desenvolvida pela SINA.",
  icons: {
    icon: "/favicon.svg",
    shortcut: "/favicon.svg",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="pt-BR">
      <body className="antialiased">{children}</body>
    </html>
  );
}
