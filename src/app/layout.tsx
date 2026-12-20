import type { Metadata } from "next";
import { Syne, Space_Grotesk, JetBrains_Mono } from "next/font/google";
import "./globals.css";

const syne = Syne({
  subsets: ["latin"],
  weight: ["600", "700", "800"],
  variable: "--font-syne",
  display: "swap",
});

const spaceGrotesk = Space_Grotesk({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
  variable: "--font-space-grotesk",
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  weight: ["400", "500"],
  variable: "--font-jetbrains-mono",
  display: "swap",
});

export const metadata: Metadata = {
  title: "VEE N DEE — Custom DTF T-Shirt Printing & Streetwear Apparel",
  description:
    "YOUR DESIGN. YOUR STYLE. Premium custom DTF printed T-shirts, graphic streetwear, and personalized apparel crafted by VEE N DEE.",
  keywords: [
    "VEE N DEE",
    "DTF T-shirt printing",
    "custom T-shirts",
    "graphic streetwear",
    "custom apparel",
    "personalized T-shirts",
  ],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${syne.variable} ${spaceGrotesk.variable} ${jetbrainsMono.variable}`}
    >
      <body className="font-sans bg-[#080808] text-white antialiased selection:bg-[#D2A45D] selection:text-[#080808]">
        {children}
      </body>
    </html>
  );
}
