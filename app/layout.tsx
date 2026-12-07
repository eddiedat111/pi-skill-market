import type { ReactNode } from "react";
import Script from "next/script";
import { AuthProvider } from "@/components/AuthContext";
import Header from "@/components/Header";
import "./globals.css";

export const metadata = {
  title: "Skill Market — Digital skills & assets, paid in Pi",
  description:
    "A marketplace for digital skills and assets where every purchase is paid only in Pi. Sign in with Pi, buy with Pi, escrow-protected.",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <head>
        {/* Official Pi SDK — no npm package exists. See README. */}
        <Script src="https://sdk.minepi.com/pi-sdk.js" strategy="beforeInteractive" />
      </head>
      <body>
        <AuthProvider>
          <Header />
          <main className="container">{children}</main>
          <footer className="footer">
            <p>
              Skill Market — Pi Next Hackathon 2026. All payments in Pi (π) only. Sign-in via Pi
              Authentication only. Demo data: listings are samples, not real products.
            </p>
            <p>
              <a href="/privacy">Privacy Policy</a> · Escrow holds Pi until the buyer confirms
              delivery (or 72h elapse).
            </p>
          </footer>
        </AuthProvider>
      </body>
    </html>
  );
}
