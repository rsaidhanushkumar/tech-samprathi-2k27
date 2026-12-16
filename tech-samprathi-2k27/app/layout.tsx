import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "TECH SAMPRATHI 2K27 | Paper Presentation",
  description: "Paper Presentation — Department of Computer Science and Engineering, NNRG Integrated Campus."
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body>{children}</body></html>;
}
