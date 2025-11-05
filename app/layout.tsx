import "./globals.css";
import { clsx } from "clsx";
import { ReactNode } from "react";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Agentic Studio | Omni-channel AI Creator",
  description:
    "Generate AI-powered imagery and motion, assemble campaigns, and ship across every social network in one orchestrated click.",
};

type RootLayoutProps = {
  children: ReactNode;
};

export default function RootLayout({ children }: RootLayoutProps) {
  return (
    <html lang="en">
      <body
        className={clsx(
          "relative min-h-screen overflow-x-hidden bg-slate-950 text-slate-100 antialiased"
        )}
      >
        <div className="pointer-events-none absolute inset-0">
          <div className="absolute inset-x-32 top-[-20%] h-[400px] rounded-full bg-brand-500/20 blur-[160px]" />
          <div className="absolute inset-x-[10%] top-[10%] h-[600px] rounded-full bg-indigo-500/10 blur-[180px]" />
        </div>
        <div className="relative z-10 flex min-h-screen flex-col">{children}</div>
      </body>
    </html>
  );
}
