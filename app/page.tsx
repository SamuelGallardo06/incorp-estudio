'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import {
  Search,
  HardHat,
  Hammer,
  AppWindow,
  FileCheck2,
  ChevronRight,
  MapPin,
  Menu,
  X,
} from 'lucide-react';
import { CATALOGO_SERVICIOS, ServicioCatalogo } from '@/lib/servicios';

interface CategoriaSidebar {
  id: ServicioCatalogo['categoria'];
  nombre: string;
  icono: React.ReactNode;
  tono: 'azul' | 'naranjo';
}

const CATEGORIAS: CategoriaSidebar[] = [
  {
    id: 'Construcción',
    nombre: 'Construcción',
    icono: <HardHat size={18} />,
    tono: 'azul',
  },
  {
    id: 'Hogar, Muebles y Calefont',
    nombre: 'Hogar y Calefont',
    icono: <Hammer size={18} />,
    tono: 'naranjo',
  },
  {
    id: 'Ventanas',
    nombre: 'Ventanas',
    icono: <AppWindow size={18} />,
    tono: 'azul',
  },
  {
    id: 'Regularizaciones y Alcantarillado',
    nombre: 'Reg. y Alcantarillado',
    icono: <FileCheck2 size={18} />,
    tono: 'naranjo',
  },
];

export default function Home() {
  const [busqueda, setBusqueda] = useState('');
  const [filtroCategoria, setFiltroCategoria] = useState<string>('TODAS');
  const [menuMovilAbierto, setMenuMovilAbierto] = useState(false);

  const serviciosFiltrados = useMemo(() => {
    const q = busqueda.trim().toLowerCase();
    return CATALOGO_SERVICIOS.filter((s) => {
      const coincideCat =
        filtroCategoria === 'TODAS' ? true : s.categoria === filtroCategoria;

      const coincideTexto =
        !q ||
        s.titulo.toLowerCase().includes(q) ||
        s.subtitulo.toLowerCase().includes(q) ||
        s.categoria.toLowerCase().includes(q);

      return coincideCat && coincideTexto;
    });
  }, [busqueda, filtroCategoria]);

  const gruposVisibles = useMemo(() => {
    return CATEGORIAS.map((cat) => ({
      categoria: cat.id,
      items: serviciosFiltrados.filter((item) => item.categoria === cat.id),
    })).filter((grupo) => grupo.items.length > 0);
  }, [serviciosFiltrados]);

  const seleccionarCategoria = (cat: string) => {
    setFiltroCategoria(cat);
    setMenuMovilAbierto(false);
  };

  return (
    <div className="min-h-screen bg-[#F5F7FA] text-slate-900 flex flex-col justify-between font-sans">
      <div className="max-w-7xl mx-auto w-full px-4 sm:px-6 py-6 flex-1 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Botón para abrir categorías en móvil */}
        <div className="lg:hidden flex items-center justify-between bg-white rounded-2xl border border-slate-200 px-4 py-3">
          <span className="text-xs font-extrabold uppercase tracking-wider text-[#0B3554]">
            Categorías de servicio
          </span>
          <button
            type="button"
            onClick={() => setMenuMovilAbierto((v) => !v)}
            className="inline-flex items-center gap-1.5 text-xs font-bold text-[#155E92] px-3 py-1.5 rounded-xl bg-sky-50"
          >
            {menuMovilAbierto ? <X size={16} /> : <Menu size={16} />}
            {menuMovilAbierto ? 'Cerrar' : 'Filtrar'}
          </button>
        </div>

        {/* Menú Lateral de Categorías */}
        <aside
          className={`lg:col-span-3 bg-white rounded-2xl border border-slate-200 p-4 space-y-3 lg:sticky lg:top-24 ${
            menuMovilAbierto ? 'block' : 'hidden lg:block'
          }`}
        >
          <div className="flex items-center justify-between px-1">
            <h2 className="font-extrabold text-slate-900 text-base">Categorías</h2>
            {filtroCategoria !== 'TODAS' && (
              <button
                type="button"
                onClick={() => seleccionarCategoria('TODAS')}
                className="text-xs font-bold text-[#155E92] hover:underline"
              >
                Ver todas
              </button>
            )}
          </div>

          <div className="space-y-2 pt-1">
            {CATEGORIAS.map((cat) => {
              const activa = filtroCategoria === cat.id;
              const cantidad = CATALOGO_SERVICIOS.filter(
                (s) => s.categoria === cat.id
              ).length;

              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => seleccionarCategoria(cat.id)}
                  className={`w-full flex items-center justify-between gap-3 p-3 rounded-xl border text-left transition ${
                    activa
                      ? 'border-[#155E92] bg-sky-50/80 text-[#0B3554]'
                      : 'border-slate-200 bg-white hover:bg-slate-50 text-slate-800'
                  }`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span
                      className={`w-9 h-9 rounded-lg flex items-center justify-center text-white shrink-0 ${
                        cat.tono === 'naranjo' ? 'bg-[#B45309]' : 'bg-[#155E92]'
                      }`}
                    >
                      {cat.icono}
                    </span>
                    <div className="truncate">
                      <p className="font-bold text-xs sm:text-sm truncate">{cat.nombre}</p>
                      <p className="text-[11px] text-slate-500">{cantidad} servicios</p>
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </aside>

        {/* Contenido Principal a la Derecha */}
        <main className="lg:col-span-9 space-y-8 min-w-0">
          <div className="flex items-center gap-1.5 text-xs text-slate-500 font-medium">
            <span>Inicio</span>
            <ChevronRight size={13} />
            <span className="text-slate-800 font-semibold">
              {filtroCategoria === 'TODAS' ? 'Servicios' : filtroCategoria}
            </span>
          </div>

          <section className="space-y-4">
            <div>
              <h1 className="text-2xl sm:text-4xl font-black text-slate-900 tracking-tight">
                INCORP ESTUDIO — Servicios
              </h1>
              <p className="text-slate-600 text-sm mt-1">
                Construcción, armado de muebles, instalación de calefont, ventanas y regularizaciones.
              </p>
            </div>

            <div className="relative flex items-center">
              <input
                type="text"
                value={busqueda}
                onChange={(e) => setBusqueda(e.target.value)}
                placeholder="¿Qué servicio estás buscando? (ej. calefont, ventanas, alcantarillado...)"
                className="w-full bg-white border border-slate-200 focus:border-[#155E92] rounded-full py-3.5 pl-5 pr-14 text-sm text-slate-900 outline-none shadow-2xs"
              />
              <span className="absolute right-1.5 w-10 h-10 rounded-full bg-[#155E92] text-white flex items-center justify-center">
                <Search size={18} />
              </span>
            </div>
          </section>

          {gruposVisibles.length === 0 ? (
            <div className="bg-white rounded-2xl border border-slate-200 p-10 text-center space-y-3">
              <p className="font-bold text-slate-800">No encontramos servicios con ese filtro.</p>
              <button
                type="button"
                onClick={() => {
                  setBusqueda('');
                  setFiltroCategoria('TODAS');
                }}
                className="bg-[#155E92] text-white text-xs font-bold px-4 py-2.5 rounded-xl"
              >
                Restablecer filtros
              </button>
            </div>
          ) : (
            <div className="space-y-8">
              {gruposVisibles.map((grupo) => {
                const catMeta = CATEGORIAS.find((c) => c.id === grupo.categoria);
                const esNaranjo = catMeta?.tono === 'naranjo';

                return (
                  <section
                    key={grupo.categoria}
                    className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 space-y-5"
                  >
                    <div className="flex items-center justify-between gap-3">
                      <div className="flex items-center gap-2.5">
                        <span
                          className={`w-8 h-8 rounded-lg flex items-center justify-center text-white ${
                            esNaranjo ? 'bg-[#B45309]' : 'bg-[#155E92]'
                          }`}
                        >
                          {catMeta?.icono}
                        </span>
                        <h2 className="text-lg sm:text-xl font-extrabold text-slate-900">
                          {grupo.categoria}
                        </h2>
                      </div>

                      <button
                        type="button"
                        onClick={() => seleccionarCategoria(grupo.categoria)}
                        className="text-xs font-bold text-[#155E92] hover:underline inline-flex items-center gap-1"
                      >
                        Ver todo <ChevronRight size={14} />
                      </button>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
                      {grupo.items.map((srv) => {
                        const url = `/solicitar?id=${encodeURIComponent(srv.id)}`;

                        return (
                          <Link
                            key={srv.id}
                            href={url}
                            className="group rounded-2xl border border-slate-200 hover:border-[#155E92] bg-white overflow-hidden flex flex-col justify-between transition shadow-2xs hover:shadow-md"
                          >
                            <div>
                              <div className="aspect-[16/10] w-full bg-slate-100 overflow-hidden">
                                <img
                                  src={srv.imagen}
                                  alt={srv.titulo}
                                  className="w-full h-full object-cover group-hover:scale-103 transition duration-300"
                                />
                              </div>
                              <div className="p-4 space-y-1">
                                <h3 className="font-bold text-slate-900 text-base group-hover:text-[#155E92] transition">
                                  {srv.titulo}
                                </h3>
                                <p className="text-xs text-slate-500 leading-relaxed">
                                  {srv.subtitulo}
                                </p>
                              </div>
                            </div>

                            <div className="px-4 pb-4 pt-2 flex items-center justify-between border-t border-slate-100">
                              <span className="text-[11px] font-bold text-slate-500">
                                Melipilla y alrededores
                              </span>
                              <span
                                className={`w-8 h-8 rounded-full flex items-center justify-center text-white ${
                                  esNaranjo ? 'bg-[#B45309]' : 'bg-[#155E92]'
                                }`}
                              >
                                <ChevronRight size={16} />
                              </span>
                            </div>
                          </Link>
                        );
                      })}
                    </div>
                  </section>
                );
              })}
            </div>
          )}

          <section
            id="cobertura"
            className="bg-[#0B3554] text-white rounded-2xl p-6 sm:p-8 flex flex-col sm:flex-row items-center justify-between gap-4"
          >
            <div className="space-y-1 text-center sm:text-left">
              <p className="text-xs font-bold uppercase tracking-wider text-amber-300 flex items-center justify-center sm:justify-start gap-1">
                <MapPin size={14} /> Cobertura
              </p>
              <h3 className="text-xl font-black">Melipilla y alrededores</h3>
              <p className="text-xs sm:text-sm text-sky-100">
                Atención en Melipilla, El Monte, Puangue, Chorombo y Alhué.
              </p>
            </div>
            <Link
              href="/solicitar"
              className="bg-[#B45309] hover:bg-[#92400E] text-white text-sm font-bold px-5 py-3 rounded-xl transition shrink-0"
            >
              Solicitar Atención
            </Link>
          </section>
        </main>
      </div>

      <footer className="bg-white border-t border-slate-200 py-6 text-center text-xs text-slate-500">
        <p>© 2026 INCORP ESTUDIO. Todos los derechos reservados.</p>
      </footer>
    </div>
  );
}