import type { Metadata } from "next";
import "./globals.css";
import "./entry.css";
import "./staff-login.css";

export const metadata: Metadata = {
  title: "PetSINA | Clientes e clínicas · SINA",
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
