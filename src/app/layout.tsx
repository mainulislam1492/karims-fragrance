import type { Metadata } from 'next';
import { Cormorant_Garamond, Figtree } from 'next/font/google';
import { ThemeProvider } from 'next-themes';
import Header from '@/components/header';
import Footer from '@/components/footer';
import './globals.css';

const display = Cormorant_Garamond({ subsets: ['latin'], weight: ['500', '600', '700'], variable: '--font-display' });
const body = Figtree({ subsets: ['latin'], variable: '--font-body' });

export const metadata: Metadata = {
  title: { default: "Karim's Fragrance", template: "%s · Karim's Fragrance" },
  description: "Boutique perfumes, attars and oud, sold directly by Karim's Fragrance. Pay with bKash or cash on delivery.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning className={`${display.variable} ${body.variable}`}>
      <body className="flex min-h-screen flex-col">
        <ThemeProvider attribute="class" defaultTheme="light" enableSystem={false}>
          <Header />
          <main className="flex-1">{children}</main>
          <Footer />
        </ThemeProvider>
      </body>
    </html>
  );
}
