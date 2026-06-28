import type { Metadata } from "next";
import "./globals.css";
import { Navbar } from "@/components/Navbar";

export const metadata: Metadata = {
  title: "Laser Trim Prediction Tool",
  description: "Predict resistance, NC, and confidence for platinum thin-film temperature sensors.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body style={{ background: "#f0f4f8", minHeight: "100vh" }}>
        <Navbar />
        <main style={{ maxWidth: 1280, margin: "0 auto", padding: "40px 32px 80px" }}>
          {children}
        </main>
      </body>
    </html>
  );
}
