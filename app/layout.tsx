import type { Metadata } from 'next';
import './globals.css';
import { Navbar } from '@/components/Navbar';

export const metadata: Metadata = {
  title: 'ECE Engineering Opportunity Command Center',
  description: 'Personalized engineering internships, co-ops, and new-grad opportunities dashboard.',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="dark">
      <body className="antialiased flex flex-col min-h-screen bg-[#0d1117] text-[#f0f6fc]">
        <Navbar />
        <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6">
          {children}
        </main>
        <footer className="border-t border-white/10 py-6 text-center text-xs text-slate-400">
          <div className="max-w-7xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-2">
            <span>ECE Engineering Job Board & Opportunity Center</span>
            <span>Optimized for Vercel • Built for ECE Students</span>
          </div>
        </footer>
      </body>
    </html>
  );
}
