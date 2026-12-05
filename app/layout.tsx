import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "SignalDeck — Observability",
    template: "%s · SignalDeck",
  },
  description:
    "A local observability workspace for exploring service health, logs, traces, and monitors.",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
