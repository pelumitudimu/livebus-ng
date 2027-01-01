import type { Metadata } from 'next';
import { Plus_Jakarta_Sans, JetBrains_Mono } from 'next/font/google';
import './globals.css';
import { Header } from '@/components/layout/Header';
import { Footer } from '@/components/layout/Footer';
import { MobileBottomNav } from '@/components/layout/MobileBottomNav';
import { NewYearWelcomeModal } from '@/components/ui/NewYearWelcomeModal';

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700', '800'],
  variable: '--font-plus-jakarta',
  display: 'swap',
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ['latin'],
  weight: ['400', '500', '600'],
  variable: '--font-jetbrains-mono',
  display: 'swap',
});

export const metadata: Metadata = {
  title: {
    default: 'LiveBus NG — Move Smarter. Travel Better.',
    template: '%s | LiveBus NG',
  },
  description:
    'Nigeria’s multimodal public transportation platform for buses, BRT, rail, ferries, route planning, commuter updates, and Cowry payment integration. Launching in Lagos.',
  keywords: [
    'LiveBus NG',
    'Lagos public transport',
    'BRT Lagos',
    'Lagos Blue Line',
    'Lagos Red Line',
    'Lagos Ferry',
    'Cowry card',
    'Nigeria transit tracker',
  ],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${plusJakarta.variable} ${jetbrainsMono.variable}`}>
      <body className="min-h-screen flex flex-col bg-white text-slate-900 overflow-x-hidden">
        <Header />
        <main className="flex-1 pb-16 lg:pb-0">{children}</main>
        <Footer />
        <MobileBottomNav />
        <NewYearWelcomeModal />
      </body>
    </html>
  );
}
