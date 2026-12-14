import './globals.css';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'HoopEdge — NBA & Tennis Analytics + Virtual Parlay',
  description: 'Live stats, ranked player consistency, and play-money parlay builder.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className="dark">
      <body className="min-h-screen antialiased">{children}</body>
    </html>
  );
}
