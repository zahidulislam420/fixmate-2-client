import type { Metadata } from "next";
import { Manrope } from "next/font/google";
import { Toaster } from "sonner";
import "./globals.css";

const manrope = Manrope({
  variable: "--font-manrope",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: {
    default: "FixMate | Device & Home Repair",
    template: "%s | FixMate",
  },
  description: "Book verified technicians for reliable device and home appliance repair.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={`${manrope.variable} h-full`}>
      <body className="min-h-full bg-white font-sans text-slate-950 antialiased">
        {children}
        <Toaster richColors position="top-right" />
      </body>
    </html>
  );
}
