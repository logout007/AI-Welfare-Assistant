import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'Welfare AI - Retro Support Terminal v1.0.8',
  description: 'Grounded student support triage and escalation console.',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>
        {/* Retro Grid Background */}
        <div className="retro-grid" />
        
        {/* CRT Scanline Overlay */}
        <div className="crt-overlay" />
        
        {/* CRT Screen Flicker */}
        <div className="crt-flicker" />
        
        {/* Application Content */}
        {children}
      </body>
    </html>
  );
}
