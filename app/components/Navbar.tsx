'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { ArrowRight, Menu, X, ChevronDown } from 'lucide-react';
import { CATALOGO_SERVICIOS, ServicioCatalogo } from '@/lib/servicios';

const CATEGORIAS_NAV: {
  id: ServicioCatalogo['categoria'];
  etiqueta: string;
}[] = [
  { id: 'Construcción', etiqueta: 'Construcción' },
  { id: 'Hogar, Muebles y Calefont', etiqueta: 'Hogar y Calefont' },
  { id: 'Ventanas', etiqueta: 'Ventanas' },
  { id: 'Regularizaciones y Alcantarillado', etiqueta: 'Regularizaciones y Alcantarillado' },
];

export default function Navbar() {
  const pathname = usePathname();
  const [menuMovilAbierto, setMenuMovilAbierto] = useState(false);

  const grupos = useMemo(() => {
    return CATEGORIAS_NAV.map((cat) => ({
      ...cat,
      servicios: CATALOGO_SERVICIOS.filter((s) => s.categoria === cat.id),
    }));
  }, []);

  if (pathname?.startsWith('/admin')) return null;

  return (
    <header className="bg-white border-b border-slate-200 sticky top-0 z-40">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 h-18 flex items-center justify-between gap-4">
        <div className="flex items-center gap-3 min-w-0">
          <button
            type="button"
            onClick={() => setMenuMovilAbierto((v) => !v)}
            className="lg:hidden p-2 rounded-xl border border-slate-200 text-slate-700 hover:bg-slate-50 shrink-0"
            aria-label="Abrir menú"
          >
            {menuMovilAbierto ? <X size={20} /> : <Menu size={20} />}
          </button>

          <Link
            href="/"
            onClick={() => setMenuMovilAbierto(false)}
            className="flex items-center gap-3 shrink-0"
          >
            <img
              src="/incorp_logo.jpeg"
              alt="INCORP ESTUDIO"
              className="h-11 sm:h-12 w-auto max-w-[160px] object-contain rounded-lg bg-white"
            />
            <span className="hidden sm:inline font-black text-base tracking-tight text-[#0B3554] border-l border-slate-200 pl-3">
              ESTUDIO
            </span>
          </Link>
        </div>

        {/* Menú Desktop */}
        <nav className="hidden lg:flex items-center gap-6 text-sm font-semibold text-slate-700">
          {grupos.map((cat) => (
            <div key={cat.id} className="relative group">
              <Link
                href={`/?categoria=${encodeURIComponent(cat.id)}`}
                className="inline-flex items-center gap-1 py-2 hover:text-[#155E92] transition"
              >
                {cat.etiqueta}
                <ChevronDown size={14} className="opacity-60" />
              </Link>

              {/* Submenú desplegable al pasar el mouse */}
              <div className="invisible opacity-0 group-hover:visible group-hover:opacity-100 transition-all duration-150 absolute left-0 top-full pt-2 w-68 z-50">
                <div className="bg-white rounded-2xl border border-slate-200 shadow-lg p-2 space-y-1">
                  {cat.servicios.map((srv) => (
                    <Link
                      key={srv.id}
                      href={`/solicitar?id=${encodeURIComponent(srv.id)}`}
                      className="block px-3 py-2.5 rounded-xl hover:bg-slate-50 transition"
                    >
                      <p className="text-xs font-bold text-slate-900">
                        {srv.titulo}
                      </p>
                      <p className="text-[11px] text-slate-500 truncate">
                        {srv.subtitulo}
                      </p>
                    </Link>
                  ))}
                  <div className="border-t border-slate-100 pt-1">
                    <Link
                      href={`/?categoria=${encodeURIComponent(cat.id)}`}
                      className="block px-3 py-2 text-xs font-bold text-[#155E92] hover:underline"
                    >
                      Ver categoría {cat.etiqueta} →
                    </Link>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </nav>

        <Link
          href="/solicitar"
          className="bg-[#155E92] hover:bg-[#0F4770] text-white text-xs sm:text-sm font-bold px-4 py-2.5 rounded-xl transition flex items-center gap-1.5 shrink-0"
        >
          Pedir Servicio <ArrowRight size={15} />
        </Link>
      </div>

      {/* Menú Móvil */}
      {menuMovilAbierto && (
        <div className="lg:hidden bg-white border-t border-slate-200 px-4 py-4 space-y-3">
          {grupos.map((cat) => (
            <div key={cat.id} className="space-y-1">
              <Link
                href={`/?categoria=${encodeURIComponent(cat.id)}`}
                onClick={() => setMenuMovilAbierto(false)}
                className="block font-extrabold text-sm text-[#0B3554] py-1"
              >
                {cat.etiqueta}
              </Link>
              <div className="pl-3 border-l-2 border-slate-200 space-y-1">
                {cat.servicios.map((srv) => (
                  <Link
                    key={srv.id}
                    href={`/solicitar?id=${encodeURIComponent(srv.id)}`}
                    onClick={() => setMenuMovilAbierto(false)}
                    className="block text-xs text-slate-600 hover:text-[#155E92] py-1"
                  >
                    {srv.titulo}
                  </Link>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </header>
  );
}