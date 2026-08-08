import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Liya's Store | We Almost Sell Everything",
  description: "Discover quality products across electronics, fashion, home essentials, grocery, toys, and more. Enjoy fast delivery and secure payments at Liya's Store.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className="h-full antialiased"
    >
      <head>
        <script src="https://accounts.google.com/gsi/client" async defer></script>
      </head>
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
