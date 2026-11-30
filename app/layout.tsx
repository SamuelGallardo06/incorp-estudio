import type { Metadata } from 'next';
import './globals.css';
import Providers from './providers';
import Navbar from '@/app/components/Navbar';

export const metadata: Metadata = {
  title: 'INCORP ESTUDIO — Servicios de Construcción y Hogar',
  description:
    'Construcción, armado de muebles, instalación de calefont, ventanas y regularizaciones en Melipilla y alrededores.',
  icons: {
    icon: '/incorp_logo.jpeg',
    apple: '/incorp_logo.jpeg',
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="es" className="light">
      <body className="min-h-screen bg-[#F5F7FA] text-slate-900 flex flex-col justify-between font-sans antialiased">
        <Providers>
          <Navbar />
          <div className="flex-1">{children}</div>
          <footer className="bg-white border-t border-slate-200 py-6 text-center text-xs text-slate-500">
            <p>© 2026 INCORP ESTUDIO. Todos los derechos reservados.</p>
          </footer>
        </Providers>
      </body>
    </html>
  );
}