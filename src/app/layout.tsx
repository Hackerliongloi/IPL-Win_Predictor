import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "IPL Win Predictor",
  description: "Estimate IPL chase win probabilities using the score, target, overs, wickets and matchup.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
