'use client';

import React, { Suspense, useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { usePathname, useSearchParams } from 'next/navigation';
import {
  Search,
  HardHat,
  Hammer,
  AppWindow,
  FileCheck2,
  Trees,
  ClipboardCheck,
  ChevronRight,
  ChevronDown,
  ChevronLeft,
  Scale,
  MapPin,
  Menu,
  X,
  Camera,
  Bug,
  HelpCircle,
  CheckCircle2,
  Send,
  Maximize2,
} from 'lucide-react';
import {
  CATALOGO_SERVICIOS,
  CATEGORIAS_INFO,
  ServicioCatalogo,
} from '@/lib/servicios';
import { crearTicketSoporte, TipoTicketSoporte } from '@/lib/soporte';

interface CategoriaSidebar {
  id: ServicioCatalogo['categoria'];
  nombre: string;
  icono: React.ReactNode;
  tono: 'azul' | 'naranjo';
}

interface SlidePortada {
  id: string;
  src: string;
  titulo: string;
}

const SLIDES_PORTADA: SlidePortada[] = Array.from({ length: 26 }, (_, index) => {
  const numero = index + 1;

  return {
    id: `trabajo-${numero}`,
    src: `/obras/trabajos/img${numero}.jpeg`,
    titulo: `Trabajo Realizado #${numero} — INCORP ESTUDIO`,
  };
});

const INTERVALO_CARRUSEL_MS = 4500;

const ICONOS_Y_TONOS: Record<
  ServicioCatalogo['categoria'],
  { icono: React.ReactNode; tono: 'azul' | 'naranjo' }
> = {
  Construcción: {
    icono: <HardHat size={18} />,
    tono: 'azul',
  },
  'Servicios de Hogar': {
    icono: <Hammer size={18} />,
    tono: 'naranjo',
  },
  Ventanas: {
    icono: <AppWindow size={18} />,
    tono: 'azul',
  },
  Regularizaciones: {
    icono: <FileCheck2 size={18} />,
    tono: 'naranjo',
  },
  Jardinería: {
    icono: <Trees size={18} />,
    tono: 'azul',
  },
  'Asesorías e Inspecciones': {
    icono: <ClipboardCheck size={18} />,
    tono: 'naranjo',
  },
};

const CATEGORIAS: CategoriaSidebar[] = CATEGORIAS_INFO.map((cat) => ({
  id: cat.id,
  nombre: cat.etiquetaCorta,
  icono: ICONOS_Y_TONOS[cat.id].icono,
  tono: ICONOS_Y_TONOS[cat.id].tono,
}));

function PantallaCarga({ visible }: { visible: boolean }) {
  return (
    <div
      aria-hidden={!visible}
      className={`fixed inset-0 z-50 flex flex-col items-center justify-center bg-[#F5F7FA] px-6 transition-all duration-500 ${
        visible
          ? 'opacity-100 pointer-events-auto'
          : 'opacity-0 pointer-events-none scale-105'
      }`}
    >
      <div className="bg-white border border-slate-200 rounded-3xl p-8 shadow-md flex flex-col items-center gap-5 max-w-xs w-full text-center">
        <div className="relative flex items-center justify-center">
          <span className="absolute w-24 h-24 rounded-full bg-sky-100 animate-ping opacity-60" />
          <img
            src="/incorp_logo.jpeg"
            alt="INCORP ESTUDIO"
            className="relative h-16 w-auto object-contain rounded-xl bg-white p-1"
          />
        </div>

        <div className="space-y-1">
          <p className="text-sm font-black tracking-tight text-[#0B3554]">
            INCORP ESTUDIO
          </p>
          <p className="text-xs text-slate-500 font-medium animate-pulse">
            Preparando catálogo y obras...
          </p>
        </div>

        <div className="w-full h-1.5 bg-slate-100 rounded-full overflow-hidden">
          <div className="h-full w-2/3 bg-[#155E92] rounded-full animate-[pulse_1.1s_ease-in-out_infinite]" />
        </div>
      </div>
    </div>
  );
}

function BotonesSoporteInicio() {
  const pathname = usePathname();
  const [tipoAbierto, setTipoAbierto] = useState<TipoTicketSoporte | null>(
    null
  );
  const [nombre, setNombre] = useState('');
  const [contacto, setContacto] = useState('');
  const [mensaje, setMensaje] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [ticketCreadoId, setTicketCreadoId] = useState<string | null>(null);

  const abrirModal = (tipo: TipoTicketSoporte) => {
    setTipoAbierto(tipo);
    setError(null);
    setTicketCreadoId(null);
  };

  const cerrarModal = () => {
    setTipoAbierto(null);
    setError(null);
    setTicketCreadoId(null);
  };

  const handleEnviar = (e: React.FormEvent) => {
    e.preventDefault();
    if (!tipoAbierto) return;

    if (mensaje.trim().length < 5) {
      setError(
        tipoAbierto === 'BUG'
          ? 'Describe brevemente qué falla o error viste en la página.'
          : 'Escribe tu duda o consulta antes de enviar.'
      );
      return;
    }

    setError(null);
    const creado = crearTicketSoporte({
      tipo: tipoAbierto,
      nombre,
      contacto,
      mensaje,
      ruta: pathname || '/',
    });

    setTicketCreadoId(creado.id);
    setMensaje('');
  };

  const esBug = tipoAbierto === 'BUG';

  return (
    <>
      <div className="fixed bottom-5 right-5 z-40 flex flex-col items-end gap-2.5">
        <button
          type="button"
          onClick={() => abrirModal('BUG')}
          className="inline-flex items-center gap-2 rounded-full bg-[#B45309] hover:bg-[#92400E] text-white px-4 py-2.5 text-xs font-extrabold shadow-lg transition-all duration-200 hover:-translate-y-0.5 active:scale-95 cursor-pointer"
        >
          <Bug size={16} className="shrink-0" />
          <span>Reportar bug</span>
        </button>

        <button
          type="button"
          onClick={() => abrirModal('CONSULTA')}
          className="inline-flex items-center gap-2 rounded-full bg-[#155E92] hover:bg-[#0F4770] text-white px-4 py-3 text-xs font-extrabold shadow-lg transition-all duration-200 hover:-translate-y-0.5 active:scale-95 cursor-pointer"
        >
          <HelpCircle size={17} className="shrink-0" />
          <span>Dudas y consultas</span>
        </button>
      </div>

      {tipoAbierto && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/50 backdrop-blur-2xs flex items-end sm:items-center justify-center p-4"
          onClick={cerrarModal}
        >
          <div
            className="bg-white border border-slate-200 rounded-3xl w-full max-w-md p-5 sm:p-6 shadow-xl space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <span
                  className={`w-10 h-10 rounded-xl flex items-center justify-center text-white shrink-0 ${
                    esBug ? 'bg-[#B45309]' : 'bg-[#155E92]'
                  }`}
                >
                  {esBug ? <Bug size={19} /> : <HelpCircle size={19} />}
                </span>
                <div>
                  <h2 className="text-base font-black text-slate-900">
                    {esBug
                      ? 'Reportar un bug de la página'
                      : 'Dudas o consultas generales'}
                  </h2>
                  <p className="text-[11px] text-slate-500">
                    {esBug
                      ? `Se enviará como ticket de soporte (${pathname || '/'})`
                      : 'Se enviará como ticket de consulta al equipo'}
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={cerrarModal}
                aria-label="Cerrar ventana"
                className="p-1.5 rounded-xl text-slate-500 hover:bg-slate-100 hover:text-slate-800 transition cursor-pointer"
              >
                <X size={18} />
              </button>
            </div>

            {ticketCreadoId ? (
              <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-4 text-center space-y-2">
                <CheckCircle2
                  size={28}
                  className="text-emerald-600 mx-auto"
                />
                <p className="text-sm font-black text-slate-900">
                  Ticket registrado
                </p>
                <p className="text-xs text-slate-600">
                  Código:{' '}
                  <span className="font-mono font-black text-[#155E92]">
                    {ticketCreadoId}
                  </span>
                  . Ya quedó visible en la pestaña Dudas y Bugs del panel admin.
                </p>
                <div className="pt-2 flex items-center justify-center gap-2">
                  <button
                    type="button"
                    onClick={() => setTicketCreadoId(null)}
                    className="px-3.5 py-2 rounded-xl bg-white border border-slate-300 text-xs font-bold text-slate-800 hover:bg-slate-50 cursor-pointer"
                  >
                    Enviar otro
                  </button>
                  <button
                    type="button"
                    onClick={cerrarModal}
                    className="px-4 py-2 rounded-xl bg-slate-900 text-white text-xs font-bold hover:bg-slate-800 cursor-pointer"
                  >
                    Listo
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleEnviar} className="space-y-3">
                {error && (
                  <p className="text-xs font-bold text-red-700 bg-red-50 border border-red-200 rounded-xl px-3 py-2">
                    {error}
                  </p>
                )}

                <div>
                  <label className="block text-[11px] font-bold text-slate-700 mb-1">
                    Tu nombre (opcional)
                  </label>
                  <input
                    type="text"
                    value={nombre}
                    onChange={(e) => setNombre(e.target.value)}
                    placeholder="Ej: Javier"
                    className="w-full px-3 py-2.5 rounded-xl border border-slate-300 text-xs sm:text-sm outline-none focus:border-[#155E92]"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-slate-700 mb-1">
                    Teléfono o correo de contacto (opcional)
                  </label>
                  <input
                    type="text"
                    value={contacto}
                    onChange={(e) => setContacto(e.target.value)}
                    placeholder="Ej: +56912345678 o correo@ejemplo.cl"
                    className="w-full px-3 py-2.5 rounded-xl border border-slate-300 text-xs sm:text-sm outline-none focus:border-[#155E92]"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-slate-700 mb-1">
                    {esBug
                      ? '¿Qué pasó o qué no funcionó? *'
                      : '¿En qué te podemos ayudar? *'}
                  </label>
                  <textarea
                    rows={3}
                    required
                    value={mensaje}
                    onChange={(e) => setMensaje(e.target.value)}
                    placeholder={
                      esBug
                        ? 'Ej: Al abrir una categoría en el celular no se ve el botón...'
                        : 'Ej: ¿Atienden en Paine o hacen regularización de ampliación?'
                    }
                    className="w-full px-3 py-2.5 rounded-xl border border-slate-300 text-xs sm:text-sm outline-none focus:border-[#155E92]"
                  />
                </div>

                <button
                  type="submit"
                  className={`w-full inline-flex items-center justify-center gap-2 py-3 px-4 rounded-2xl text-xs sm:text-sm font-bold text-white transition cursor-pointer ${
                    esBug
                      ? 'bg-[#B45309] hover:bg-[#92400E]'
                      : 'bg-[#155E92] hover:bg-[#0F4770]'
                  }`}
                >
                  <Send size={15} />
                  {esBug ? 'Crear ticket de bug' : 'Enviar consulta'}
                </button>
              </form>
            )}
          </div>
        </div>
      )}
    </>
  );
}

function ContenidoInicio() {
  const searchParams = useSearchParams();
  const categoriaQuery = searchParams.get('categoria');

  const [cargandoInicial, setCargandoInicial] = useState(true);
  const [busqueda, setBusqueda] = useState('');
  const [filtroCategoria, setFiltroCategoria] = useState<string>('TODAS');
  const [menuMovilAbierto, setMenuMovilAbierto] = useState(false);
  const [normativaAbierta, setNormativaAbierta] = useState<
    Record<string, boolean>
  >({});
  const [slideActiva, setSlideActiva] = useState(0);
  const [cambiandoSlide, setCambiandoSlide] = useState(false);
  const [pausarCarrusel, setPausarCarrusel] = useState(false);
  const [fotoAmpliadaAbierta, setFotoAmpliadaAbierta] = useState(false);

  const refCatalogo = useRef<HTMLDivElement | null>(null);
  const timeoutSlideRef = useRef<number | null>(null);

  const mostrarPortada = filtroCategoria === 'TODAS' && !busqueda.trim();

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setCargandoInicial(false);
    }, 650);
    return () => window.clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (
      categoriaQuery &&
      CATEGORIAS_INFO.some((c) => c.id === categoriaQuery)
    ) {
      setFiltroCategoria(categoriaQuery);
      requestAnimationFrame(() => {
        refCatalogo.current?.scrollIntoView({
          behavior: 'smooth',
          block: 'start',
        });
      });
    } else if (!categoriaQuery) {
      setFiltroCategoria('TODAS');
      setSlideActiva(0);
    }
  }, [categoriaQuery]);

  const irASlide = (idx: number) => {
    const total = SLIDES_PORTADA.length;
    const indiceNormalizado = ((idx % total) + total) % total;
    if (indiceNormalizado === slideActiva) return;

    if (timeoutSlideRef.current) {
      window.clearTimeout(timeoutSlideRef.current);
    }

    setCambiandoSlide(true);
    timeoutSlideRef.current = window.setTimeout(() => {
      setSlideActiva(indiceNormalizado);
      setCambiandoSlide(false);
    }, 170);
  };

  useEffect(() => {
    return () => {
      if (timeoutSlideRef.current) {
        window.clearTimeout(timeoutSlideRef.current);
      }
    };
  }, []);

  useEffect(() => {
    if (
      !mostrarPortada ||
      cargandoInicial ||
      pausarCarrusel ||
      fotoAmpliadaAbierta
    ) {
      return;
    }

    const intervalo = window.setInterval(() => {
      setCambiandoSlide(true);
      if (timeoutSlideRef.current) {
        window.clearTimeout(timeoutSlideRef.current);
      }
      timeoutSlideRef.current = window.setTimeout(() => {
        setSlideActiva((prev) => (prev + 1) % SLIDES_PORTADA.length);
        setCambiandoSlide(false);
      }, 170);
    }, INTERVALO_CARRUSEL_MS);

    return () => window.clearInterval(intervalo);
  }, [mostrarPortada, cargandoInicial, pausarCarrusel, fotoAmpliadaAbierta]);

  useEffect(() => {
    if (!fotoAmpliadaAbierta) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setFotoAmpliadaAbierta(false);
      } else if (e.key === 'ArrowRight') {
        irASlide(slideActiva + 1);
      } else if (e.key === 'ArrowLeft') {
        irASlide(slideActiva - 1);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [fotoAmpliadaAbierta, slideActiva]);

  const miniaturasVisibles = useMemo(() => {
    const total = SLIDES_PORTADA.length;
    const cantidad = Math.min(4, total);

    return Array.from({ length: cantidad }, (_, offset) => {
      const idx = (slideActiva + offset) % total;
      return {
        slide: SLIDES_PORTADA[idx],
        idx,
        esSiguiente: offset === 1,
      };
    });
  }, [slideActiva]);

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
    requestAnimationFrame(() => {
      refCatalogo.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  };

  const toggleNormativa = (catId: string) => {
    setNormativaAbierta((prev) => ({
      ...prev,
      [catId]: !prev[catId],
    }));
  };

  const portadaActual = SLIDES_PORTADA[slideActiva] || SLIDES_PORTADA[0];

  return (
    <div className="min-h-screen bg-[#F5F7FA] text-slate-900 flex flex-col justify-between font-sans">
      <PantallaCarga visible={cargandoInicial} />

      <div
        className={`max-w-7xl mx-auto w-full px-4 sm:px-6 py-6 flex-1 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start transition-all duration-700 ${
          cargandoInicial
            ? 'opacity-0 translate-y-3'
            : 'opacity-100 translate-y-0'
        }`}
      >
        <div className="lg:hidden flex items-center justify-between bg-white rounded-2xl border border-slate-200 px-4 py-3 shadow-2xs">
          <span className="text-xs font-extrabold uppercase tracking-wider text-[#0B3554]">
            Categorías de servicio
          </span>
          <button
            type="button"
            onClick={() => setMenuMovilAbierto((v) => !v)}
            className="inline-flex items-center gap-1.5 text-xs font-bold text-[#155E92] px-3 py-1.5 rounded-xl bg-sky-50 hover:bg-sky-100 transition"
          >
            {menuMovilAbierto ? <X size={16} /> : <Menu size={16} />}
            {menuMovilAbierto ? 'Cerrar' : 'Filtrar'}
          </button>
        </div>

        <aside
          className={`lg:col-span-3 bg-white rounded-2xl border border-slate-200 p-4 space-y-3 lg:sticky lg:top-24 shadow-2xs transition-all duration-300 ${
            menuMovilAbierto ? 'block' : 'hidden lg:block'
          }`}
        >
          <div className="flex items-center justify-between px-1">
            <h2 className="font-extrabold text-slate-900 text-base">
              Categorías
            </h2>
            {filtroCategoria !== 'TODAS' && (
              <button
                type="button"
                onClick={() => seleccionarCategoria('TODAS')}
                className="text-xs font-bold text-[#155E92] hover:underline transition"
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
                  className={`group w-full flex items-center justify-between gap-3 p-3 rounded-xl border text-left transition-all duration-200 active:scale-[0.98] cursor-pointer ${
                    activa
                      ? 'border-[#155E92] bg-sky-50/90 text-[#0B3554] shadow-2xs'
                      : 'border-slate-200 bg-white hover:bg-slate-50 hover:border-slate-300 text-slate-800'
                  }`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span
                      className={`w-9 h-9 rounded-lg flex items-center justify-center text-white shrink-0 transition-transform duration-200 group-hover:scale-105 ${
                        cat.tono === 'naranjo' ? 'bg-[#B45309]' : 'bg-[#155E92]'
                      }`}
                    >
                      {cat.icono}
                    </span>
                    <div className="truncate">
                      <p className="font-bold text-xs sm:text-sm truncate">
                        {cat.nombre}
                      </p>
                      <p className="text-[11px] text-slate-500">
                        {cantidad} servicios
                      </p>
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </aside>

        <main className="lg:col-span-9 space-y-8 min-w-0">
          {mostrarPortada && (
            <section
              onMouseEnter={() => setPausarCarrusel(true)}
              onMouseLeave={() => setPausarCarrusel(false)}
              className="bg-white rounded-3xl border border-slate-200 overflow-hidden shadow-xs transition-all duration-300"
            >
              <div className="relative aspect-[16/9] sm:aspect-[21/10] w-full bg-slate-900 overflow-hidden">
                <div
                  role="button"
                  tabIndex={0}
                  onClick={() => setFotoAmpliadaAbierta(true)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      setFotoAmpliadaAbierta(true);
                    }
                  }}
                  aria-label="Ampliar foto de portada"
                  className="group/foto absolute inset-0 z-10 cursor-zoom-in"
                >
                  <img
                    src={portadaActual.src}
                    alt={portadaActual.titulo}
                    className={`w-full h-full object-cover transition-all duration-500 ${
                      cambiandoSlide
                        ? 'opacity-35 scale-105'
                        : 'opacity-100 scale-100 group-hover/foto:scale-[1.02]'
                    }`}
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-slate-950/85 via-slate-950/25 to-transparent" />
                </div>

                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    irASlide(slideActiva - 1);
                  }}
                  aria-label="Imagen anterior"
                  className="hidden sm:flex absolute left-3 top-1/2 -translate-y-1/2 z-20 w-9 h-9 rounded-full bg-slate-950/55 hover:bg-slate-950/85 text-white items-center justify-center backdrop-blur-xs transition cursor-pointer"
                >
                  <ChevronLeft size={18} />
                </button>

                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    irASlide(slideActiva + 1);
                  }}
                  aria-label="Siguiente imagen"
                  className="hidden sm:flex absolute right-3 top-1/2 -translate-y-1/2 z-20 w-9 h-9 rounded-full bg-slate-950/55 hover:bg-slate-950/85 text-white items-center justify-center backdrop-blur-xs transition cursor-pointer"
                >
                  <ChevronRight size={18} />
                </button>

                <div className="relative z-10 h-full p-5 sm:p-8 flex flex-col justify-between pointer-events-none">
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/15 backdrop-blur-xs border border-white/20 text-white text-[11px] font-extrabold uppercase tracking-wider">
                      <Camera size={13} /> Portada • {slideActiva + 1} /{' '}
                      {SLIDES_PORTADA.length}
                    </span>

                    <div className="flex items-center gap-2 pointer-events-auto">
                      <button
                        type="button"
                        onClick={() => setFotoAmpliadaAbierta(true)}
                        className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-slate-950/55 hover:bg-slate-950/80 backdrop-blur-xs border border-white/20 text-white text-[11px] font-bold transition cursor-pointer"
                      >
                        <Maximize2 size={12} />
                        <span>Ver grande</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => irASlide(slideActiva - 1)}
                        className="sm:hidden px-2.5 py-1 rounded-full bg-white/15 text-white text-[11px] font-bold"
                      >
                        Ant
                      </button>
                      <button
                        type="button"
                        onClick={() => irASlide(slideActiva + 1)}
                        className="sm:hidden px-2.5 py-1 rounded-full bg-white/15 text-white text-[11px] font-bold"
                      >
                        Sig
                      </button>
                    </div>
                  </div>

                  <div
                    className={`max-w-2xl transition-all duration-300 ${
                      cambiandoSlide
                        ? 'opacity-0 translate-y-2'
                        : 'opacity-100 translate-y-0'
                    }`}
                  >
                    <h1 className="text-2xl sm:text-4xl font-black text-white tracking-tight leading-tight">
                      {portadaActual.titulo}
                    </h1>
                  </div>
                </div>
              </div>

              <div className="p-3.5 sm:p-4 bg-slate-50/80 border-t border-slate-200 space-y-2">
                <div className="flex items-center justify-between px-1">
                  <span className="text-[11px] font-bold text-slate-500">
                    Haz clic en cualquier miniatura para verla y avanzar en la
                    secuencia
                  </span>
                  <span className="text-[11px] font-bold text-[#155E92]">
                    {slideActiva + 1} de {SLIDES_PORTADA.length}
                  </span>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                  {miniaturasVisibles.map(({ slide, idx, esSiguiente }) => {
                    const activa = idx === slideActiva;
                    return (
                      <button
                        key={`${slide.id}-pos-${idx}`}
                        type="button"
                        onClick={() => irASlide(idx)}
                        className={`group text-left rounded-2xl border p-1.5 transition-all duration-200 active:scale-[0.98] cursor-pointer ${
                          activa
                            ? 'border-[#155E92] bg-white ring-2 ring-[#155E92]/20 shadow-2xs'
                            : esSiguiente
                              ? 'border-sky-300 bg-white hover:border-[#155E92]'
                              : 'border-slate-200 bg-white/80 hover:bg-white hover:border-slate-300'
                        }`}
                      >
                        <div className="relative aspect-[16/9] w-full rounded-xl overflow-hidden bg-slate-200">
                          <img
                            src={slide.src}
                            alt={slide.titulo}
                            className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                          />
                          {esSiguiente && (
                            <span className="absolute top-1.5 right-1.5 px-2 py-0.5 rounded-full bg-[#155E92] text-white text-[10px] font-extrabold shadow-xs">
                              Siguiente
                            </span>
                          )}
                        </div>
                        <p className="text-[11px] font-bold text-slate-800 truncate mt-1.5 px-1">
                          {slide.titulo}
                        </p>
                      </button>
                    );
                  })}
                </div>
              </div>
            </section>
          )}

          <div
            ref={refCatalogo}
            className="space-y-8 scroll-mt-24 transition-all duration-300"
          >
            <div className="flex items-center gap-1.5 text-xs text-slate-500 font-medium">
              <span>Inicio</span>
              <ChevronRight size={13} />
              <span className="text-slate-800 font-semibold">
                {filtroCategoria === 'TODAS' ? 'Servicios' : filtroCategoria}
              </span>
            </div>

            <section className="space-y-4">
              <div>
                <h2 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
                  INCORP ESTUDIO — Arquitectura Y Construcción
                </h2>
                <p className="text-slate-600 text-sm mt-1">
                  Construcción, servicios de hogar, ventanas eficientes,
                  regularizaciones, jardinería y asesorías técnicas.
                </p>
              </div>

              <div className="relative flex items-center group">
                <input
                  type="text"
                  value={busqueda}
                  onChange={(e) => setBusqueda(e.target.value)}
                  placeholder="¿Qué servicio estás buscando? (ej. calefont, ventanas, regularización, ITO...)"
                  className="w-full bg-white border border-slate-200 focus:border-[#155E92] focus:ring-4 focus:ring-[#155E92]/10 rounded-full py-3.5 pl-5 pr-14 text-sm text-slate-900 outline-none shadow-2xs transition-all duration-200"
                />
                <span className="absolute right-1.5 w-10 h-10 rounded-full bg-[#155E92] text-white flex items-center justify-center transition-transform duration-200 group-focus-within:scale-105">
                  <Search size={18} />
                </span>
              </div>
            </section>

            {gruposVisibles.length === 0 ? (
              <div className="bg-white rounded-2xl border border-slate-200 p-10 text-center space-y-3">
                <p className="font-bold text-slate-800">
                  No encontramos servicios con ese filtro.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setBusqueda('');
                    setFiltroCategoria('TODAS');
                  }}
                  className="bg-[#155E92] hover:bg-[#0F4770] text-white text-xs font-bold px-4 py-2.5 rounded-xl transition active:scale-95 cursor-pointer"
                >
                  Restablecer filtros
                </button>
              </div>
            ) : (
              <div className="space-y-8">
                {gruposVisibles.map((grupo) => {
                  const catMeta = CATEGORIAS.find(
                    (c) => c.id === grupo.categoria
                  );
                  const infoDetalle = CATEGORIAS_INFO.find(
                    (c) => c.id === grupo.categoria
                  );
                  const esNaranjo = catMeta?.tono === 'naranjo';
                  const mostrarNormativa = Boolean(
                    normativaAbierta[grupo.categoria]
                  );

                  return (
                    <section
                      key={grupo.categoria}
                      className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 space-y-5 shadow-2xs transition-all duration-300"
                    >
                      <div className="space-y-3">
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

                          {filtroCategoria === 'TODAS' ? (
                            <button
                              type="button"
                              onClick={() =>
                                seleccionarCategoria(grupo.categoria)
                              }
                              className="group text-xs font-bold text-[#155E92] hover:underline inline-flex items-center gap-1 shrink-0 cursor-pointer"
                            >
                              Ver todo{' '}
                              <ChevronRight
                                size={14}
                                className="transition-transform duration-200 group-hover:translate-x-0.5"
                              />
                            </button>
                          ) : (
                            <button
                              type="button"
                              onClick={() => seleccionarCategoria('TODAS')}
                              className="text-xs font-bold text-[#155E92] hover:underline shrink-0 cursor-pointer"
                            >
                              ← Todas las categorías
                            </button>
                          )}
                        </div>

                        {infoDetalle && (
                          <div className="space-y-2.5">
                            <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                              {infoDetalle.descripcion}
                            </p>

                            <div className="border border-slate-200 rounded-xl overflow-hidden bg-slate-50/70">
                              <button
                                type="button"
                                onClick={() => toggleNormativa(grupo.categoria)}
                                className="w-full px-3.5 py-2.5 flex items-center justify-between gap-2 text-left text-xs font-bold text-[#0B3554] hover:bg-slate-100/80 transition cursor-pointer"
                              >
                                <span className="inline-flex items-center gap-1.5">
                                  <Scale size={14} className="text-[#155E92]" />
                                  Normativa y leyes aplicables (
                                  {infoDetalle.normativa.length})
                                </span>
                                <ChevronDown
                                  size={15}
                                  className={`transition-transform duration-200 ${
                                    mostrarNormativa ? 'rotate-180' : ''
                                  }`}
                                />
                              </button>

                              {mostrarNormativa && (
                                <ul className="px-4 pb-3.5 pt-1 list-disc pl-8 space-y-1.5 text-xs text-slate-700 border-t border-slate-200/80 bg-white">
                                  {infoDetalle.normativa.map((ley, idx) => (
                                    <li key={idx} className="leading-relaxed">
                                      {ley}
                                    </li>
                                  ))}
                                </ul>
                              )}
                            </div>
                          </div>
                        )}
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
                        {grupo.items.map((srv) => {
                          const url = `/${encodeURIComponent(srv.id)}`;
                          const imagenSrc = (srv as { imagen?: string }).imagen;

                          return (
                            <Link
                              key={srv.id}
                              href={url}
                              className="group rounded-2xl border border-slate-200 hover:border-[#155E92] bg-white overflow-hidden flex flex-col justify-between transition-all duration-200 hover:-translate-y-1 shadow-2xs hover:shadow-md"
                            >
                              <div>
                                {imagenSrc && (
                                  <div className="aspect-[16/10] w-full bg-slate-100 overflow-hidden">
                                    <img
                                      src={imagenSrc}
                                      alt={srv.titulo}
                                      className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                                    />
                                  </div>
                                )}
                                <div className="p-4 space-y-1">
                                  <h3 className="font-bold text-slate-900 text-sm sm:text-base group-hover:text-[#155E92] transition-colors">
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
                                  className={`w-8 h-8 rounded-full flex items-center justify-center text-white transition-transform duration-200 group-hover:translate-x-0.5 ${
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
              className="bg-[#0B3554] text-white rounded-2xl p-6 sm:p-8 flex flex-col sm:flex-row items-center justify-between gap-4 shadow-sm"
            >
              <div className="space-y-1 text-center sm:text-left">
                <p className="text-xs font-bold uppercase tracking-wider text-amber-300 flex items-center justify-center sm:justify-start gap-1">
                  <MapPin size={14} /> Cobertura
                </p>
                <h3 className="text-xl font-black">Melipilla y alrededores</h3>
                <p className="text-xs sm:text-sm text-sky-100">
                  Atención en Melipilla, Santiago poniente, Buin, Paine,
                  Talagante, V y VI región.
                </p>
              </div>
              <Link
                href="/solicitar"
                className="bg-[#B45309] hover:bg-[#92400E] text-white text-sm font-bold px-5 py-3 rounded-xl transition-all duration-200 active:scale-95 shrink-0"
              >
                Solicitar Atención
              </Link>
            </section>
          </div>
        </main>
      </div>

      {fotoAmpliadaAbierta && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/90 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setFotoAmpliadaAbierta(false)}
        >
          <div
            className="relative w-full max-w-5xl bg-slate-900 border border-white/15 rounded-3xl overflow-hidden shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-3 px-4 sm:px-6 py-3.5 border-b border-white/10 text-white">
              <div className="min-w-0">
                <p className="text-sm sm:text-base font-black truncate">
                  {portadaActual.titulo}
                </p>
                <p className="text-[11px] text-slate-300 truncate">
                  Foto {slideActiva + 1} de {SLIDES_PORTADA.length}
                </p>
              </div>

              <button
                type="button"
                onClick={() => setFotoAmpliadaAbierta(false)}
                aria-label="Cerrar imagen ampliada"
                className="p-2 rounded-xl bg-white/10 hover:bg-white/20 text-white transition cursor-pointer shrink-0"
              >
                <X size={18} />
              </button>
            </div>

            <div className="relative bg-black flex items-center justify-center max-h-[75vh] overflow-hidden">
              <button
                type="button"
                onClick={() => irASlide(slideActiva - 1)}
                aria-label="Foto anterior"
                className="absolute left-3 top-1/2 -translate-y-1/2 z-10 w-10 h-10 rounded-full bg-slate-950/65 hover:bg-slate-950/90 text-white flex items-center justify-center transition cursor-pointer"
              >
                <ChevronLeft size={20} />
              </button>

              <img
                src={portadaActual.src}
                alt={portadaActual.titulo}
                className="max-h-[75vh] w-auto max-w-full object-contain"
              />

              <button
                type="button"
                onClick={() => irASlide(slideActiva + 1)}
                aria-label="Foto siguiente"
                className="absolute right-3 top-1/2 -translate-y-1/2 z-10 w-10 h-10 rounded-full bg-slate-950/65 hover:bg-slate-950/90 text-white flex items-center justify-center transition cursor-pointer"
              >
                <ChevronRight size={20} />
              </button>
            </div>

            <div className="px-4 sm:px-6 py-3.5 bg-slate-900/95 border-t border-white/10">
              <span className="text-xs text-slate-300">
                Usa las flechas o haz clic fuera para cerrar
              </span>
            </div>
          </div>
        </div>
      )}

      <BotonesSoporteInicio />
    </div>
  );
}

export default function Home() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#F5F7FA] flex items-center justify-center text-xs font-bold text-slate-500">
          Cargando catálogo de servicios...
        </div>
      }
    >
      <ContenidoInicio />
    </Suspense>
  );
}