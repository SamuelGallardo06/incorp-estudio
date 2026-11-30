'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  ArrowRight,
  Menu,
  X,
  ChevronDown,
  Building2,
  ClipboardCheck,
  MapPin,
  ShieldCheck,
} from 'lucide-react';
import {
  CATALOGO_SERVICIOS,
  CATEGORIAS_INFO,
  ServicioCatalogo,
} from '@/lib/servicios';

const CATEGORIAS_NAV: {
  id: ServicioCatalogo['categoria'];
  etiqueta: string;
}[] = CATEGORIAS_INFO.map((c) => ({
  id: c.id,
  etiqueta: c.etiquetaCorta,
}));

type SeccionEmpresaId =
  | 'quienes-somos'
  | 'como-trabajamos'
  | 'zona-cobertura'
  | 'garantias-pago';

const SECCIONES_EMPRESA: {
  id: SeccionEmpresaId;
  titulo: string;
  subtitulo: string;
  icono: typeof Building2;
}[] = [
    {
      id: 'quienes-somos',
      titulo: 'Quiénes Somos',
      subtitulo: 'Equipo profesional, formación técnica y enfoque',
      icono: Building2,
    },
    {
      id: 'como-trabajamos',
      titulo: 'Cómo Trabajamos',
      subtitulo: 'Nuestro proceso en 5 pasos transparentes',
      icono: ClipboardCheck,
    },
    {
      id: 'zona-cobertura',
      titulo: 'Zona de Cobertura',
      subtitulo: 'Melipilla, Santiago poniente, V y VI región',
      icono: MapPin,
    },
    {
      id: 'garantias-pago',
      titulo: 'Garantías y Forma de Pago',
      subtitulo: 'Respaldo de trabajos, boleta o factura',
      icono: ShieldCheck,
    },
  ];

export default function Navbar() {
  const pathname = usePathname();
  const [menuMovilAbierto, setMenuMovilAbierto] = useState(false);
  const [seccionActiva, setSeccionActiva] = useState<SeccionEmpresaId | null>(
    null
  );

  const grupos = useMemo(() => {
    return CATEGORIAS_NAV.map((cat) => ({
      ...cat,
      servicios: CATALOGO_SERVICIOS.filter((s) => s.categoria === cat.id),
    }));
  }, []);

  if (pathname?.startsWith('/admin')) return null;

  const abrirSeccion = (id: SeccionEmpresaId) => {
    setMenuMovilAbierto(false);
    setSeccionActiva(id);
  };

  return (
    <>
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
                className="h-14 sm:h-16 w-auto max-w-[220px] sm:max-w-[240px] object-contain scale-80 rounded-lg bg-white"
              />
            </Link>
          </div>

          <nav className="hidden lg:flex items-center gap-5 text-sm font-semibold text-slate-700">
            {grupos.map((cat) => (
              <div key={cat.id} className="relative group">
                <Link
                  href={`/?categoria=${encodeURIComponent(cat.id)}`}
                  className="inline-flex items-center gap-1 py-2 hover:text-[#155E92] transition"
                >
                  {cat.etiqueta}
                  <ChevronDown size={14} className="opacity-60" />
                </Link>

                <div className="invisible opacity-0 group-hover:visible group-hover:opacity-100 transition-all duration-150 absolute left-0 top-full pt-2 w-68 z-50">
                  <div className="bg-white rounded-2xl border border-slate-200 shadow-lg p-2 space-y-1 max-h-96 overflow-y-auto">
                    {cat.servicios.map((srv) => (
                      <Link
                        key={srv.id}
                        href={`/${encodeURIComponent(srv.id)}`}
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

            <div className="relative group">
              <button
                type="button"
                onClick={() => abrirSeccion('quienes-somos')}
                className="inline-flex items-center gap-1 py-2 hover:text-[#155E92] transition cursor-pointer"
              >
                Nosotros
                <ChevronDown size={14} className="opacity-60" />
              </button>

              <div className="invisible opacity-0 group-hover:visible group-hover:opacity-100 transition-all duration-150 absolute right-0 top-full pt-2 w-72 z-50">
                <div className="bg-white rounded-2xl border border-slate-200 shadow-lg p-2 space-y-1">
                  {SECCIONES_EMPRESA.map((sec) => {
                    const Icono = sec.icono;
                    return (
                      <button
                        key={sec.id}
                        type="button"
                        onClick={() => abrirSeccion(sec.id)}
                        className="w-full text-left flex items-start gap-2.5 px-3 py-2.5 rounded-xl hover:bg-slate-50 transition"
                      >
                        <Icono
                          size={16}
                          className="text-[#155E92] shrink-0 mt-0.5"
                        />
                        <div className="min-w-0">
                          <p className="text-xs font-bold text-slate-900">
                            {sec.titulo}
                          </p>
                          <p className="text-[11px] text-slate-500 truncate">
                            {sec.subtitulo}
                          </p>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          </nav>

          <Link
            href="/solicitar"
            className="bg-[#155E92] hover:bg-[#0F4770] text-white text-xs sm:text-sm font-bold px-4 py-2.5 rounded-xl transition flex items-center gap-1.5 shrink-0"
          >
            Pedir Servicio <ArrowRight size={15} />
          </Link>
        </div>

        {menuMovilAbierto && (
          <div className="lg:hidden bg-white border-t border-slate-200 px-4 py-4 space-y-4 max-h-[80vh] overflow-y-auto">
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
                      href={`/${encodeURIComponent(srv.id)}`}
                      onClick={() => setMenuMovilAbierto(false)}
                      className="block text-xs text-slate-600 hover:text-[#155E92] py-1"
                    >
                      {srv.titulo}
                    </Link>
                  ))}
                </div>
              </div>
            ))}

            <div className="border-t border-slate-200 pt-3 space-y-1.5">
              <p className="font-extrabold text-sm text-[#0B3554]">Nosotros</p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                {SECCIONES_EMPRESA.map((sec) => {
                  const Icono = sec.icono;
                  return (
                    <button
                      key={sec.id}
                      type="button"
                      onClick={() => abrirSeccion(sec.id)}
                      className="flex items-center gap-2 text-left text-xs font-semibold text-slate-700 hover:text-[#155E92] bg-slate-50 px-3 py-2 rounded-xl"
                    >
                      <Icono size={14} className="text-[#155E92] shrink-0" />
                      {sec.titulo}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        )}
      </header>

      {seccionActiva && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-2xs flex items-center justify-center p-4"
          onClick={() => setSeccionActiva(null)}
        >
          <div
            className="bg-white rounded-3xl border border-slate-200 shadow-2xl max-w-2xl w-full max-h-[88vh] flex flex-col overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-5 sm:px-6 py-4 border-b border-slate-200 flex items-center justify-between gap-3 bg-slate-50">
              <div className="flex flex-wrap gap-1.5">
                {SECCIONES_EMPRESA.map((sec) => (
                  <button
                    key={sec.id}
                    type="button"
                    onClick={() => setSeccionActiva(sec.id)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-bold transition ${seccionActiva === sec.id
                        ? 'bg-[#155E92] text-white'
                        : 'bg-white text-slate-700 border border-slate-200 hover:bg-slate-100'
                      }`}
                  >
                    {sec.titulo}
                  </button>
                ))}
              </div>

              <button
                type="button"
                onClick={() => setSeccionActiva(null)}
                className="p-2 rounded-xl text-slate-500 hover:text-slate-800 hover:bg-slate-200/70 shrink-0"
                aria-label="Cerrar"
              >
                <X size={18} />
              </button>
            </div>

            <div className="p-5 sm:p-6 overflow-y-auto space-y-4 text-sm text-slate-700 leading-relaxed">
              {seccionActiva === 'quienes-somos' && (
                <div className="space-y-4">
                  <h2 className="text-xl font-black text-[#0B3554]">
                    Quiénes Somos
                  </h2>
                  <p>
                    En <strong>Incorp SPA</strong> somos una empresa de
                    construcción con base en Melipilla, especializada en
                    soluciones integrales para el hogar: construcción, ventanas
                    eficientes, regularizaciones, servicios de hogar e
                    inspecciones técnicas.
                  </p>
                  <p>
                    Somos liderados por un{' '}
                    <strong>
                      Ingeniero Constructor con Diplomado en Eficiencia
                      Energética de la Pontificia Universidad Católica de Chile
                      (PUC)
                    </strong>
                    , ITO, curso PAC aprobado por el MOP, auditor interno (ISO
                    9001) y proyectista de la Seremi de Salud. Esta formación
                    nos permite entregar un enfoque técnico y profesional en cada
                    trabajo, priorizando la calidad, el cumplimiento normativo y
                    la eficiencia energética.
                  </p>
                  <p>
                    Nuestro equipo se complementa por{' '}
                    <strong>
                      arquitecto de la Universidad de Chile, instaladores de gas
                      y eléctricos certificados por la SEC
                    </strong>
                    , y personal con experiencia en los distintos oficios.
                  </p>
                  <p>
                    Atendemos principalmente en Melipilla y sus alrededores
                    (Santiago poniente, Buin, Paine y Talagante), V y VI región,
                    con el compromiso de entregar trabajos bien hechos, con
                    transparencia y responsabilidad.
                  </p>

                  <div className="bg-slate-50 border border-slate-200 rounded-2xl p-4 space-y-2">
                    <h3 className="text-sm font-black text-[#0B3554]">
                      Nuestro enfoque
                    </h3>
                    <ul className="list-disc pl-5 space-y-1 text-xs sm:text-sm text-slate-700">
                      <li>
                        Trabajo con responsabilidad técnica y cumplimiento de
                        normativa
                      </li>
                      <li>
                        Enfoque en eficiencia energética y calidad de vida
                      </li>
                      <li>Atención directa y cercana</li>
                      <li>
                        Informes y documentación clara cuando el servicio lo
                        requiere
                      </li>
                    </ul>
                  </div>
                </div>
              )}

              {seccionActiva === 'como-trabajamos' && (
                <div className="space-y-4">
                  <h2 className="text-xl font-black text-[#0B3554]">
                    Cómo Trabajamos
                  </h2>
                  <p>Nuestro proceso es simple, transparente y ordenado:</p>
                  <ol className="space-y-2.5">
                    {[
                      {
                        paso: '1. Contacto inicial',
                        detalle:
                          'Nos escribes por WhatsApp, teléfono o formulario y nos cuentas qué necesitas.',
                      },
                      {
                        paso: '2. Visita técnica',
                        detalle:
                          'Coordinamos una visita para evaluar el trabajo en terreno (de ser requerido).',
                      },
                      {
                        paso: '3. Cotización clara',
                        detalle:
                          'Te entregamos una propuesta detallada con alcance, plazos y valor.',
                      },
                      {
                        paso: '4. Ejecución',
                        detalle:
                          'Realizamos el trabajo con los estándares acordados y mantenemos comunicación constante.',
                      },
                      {
                        paso: '5. Entrega',
                        detalle:
                          'Finalizamos el servicio y, cuando corresponde, entregamos informe o documentación técnica.',
                      },
                    ].map((item) => (
                      <li
                        key={item.paso}
                        className="bg-slate-50 border border-slate-200 rounded-2xl p-3.5"
                      >
                        <p className="font-extrabold text-slate-900 text-xs sm:text-sm">
                          {item.paso}
                        </p>
                        <p className="text-xs sm:text-sm text-slate-600 mt-0.5">
                          {item.detalle}
                        </p>
                      </li>
                    ))}
                  </ol>
                </div>
              )}

              {seccionActiva === 'zona-cobertura' && (
                <div className="space-y-4">
                  <h2 className="text-xl font-black text-[#0B3554]">
                    Zona de Cobertura
                  </h2>
                  <p>Trabajamos principalmente en:</p>
                  <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {[
                      'Melipilla y alrededores',
                      'Santiago poniente',
                      'Buin',
                      'Paine',
                      'Talagante',
                      'V y VI región',
                    ].map((zona) => (
                      <li
                        key={zona}
                        className="flex items-center gap-2 bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-xs sm:text-sm font-bold text-slate-800"
                      >
                        <MapPin size={15} className="text-[#155E92] shrink-0" />
                        {zona}
                      </li>
                    ))}
                  </ul>
                  <p className="text-xs sm:text-sm text-slate-600 bg-sky-50 border border-sky-200 rounded-2xl p-3.5">
                    Si tu comuna no aparece en la lista, consúltanos. Evaluamos
                    cada caso según el tipo de servicio y la distancia.
                  </p>
                </div>
              )}

              {seccionActiva === 'garantias-pago' && (
                <div className="space-y-4">
                  <h2 className="text-xl font-black text-[#0B3554]">
                    Garantías y Forma de Pago
                  </h2>

                  <div className="bg-slate-50 border border-slate-200 rounded-2xl p-4 space-y-2">
                    <h3 className="text-sm font-black text-[#0B3554]">
                      Garantías
                    </h3>
                    <p className="text-xs sm:text-sm text-slate-700">
                      Todos nuestros trabajos cuentan con garantía según el tipo
                      de servicio ejecutado. El detalle específico se informa en
                      la cotización y se respalda al momento de la entrega.
                      Trabajamos con materiales de calidad y procesos
                      controlados para minimizar problemas posteriores.
                    </p>
                  </div>

                  <div className="bg-slate-50 border border-slate-200 rounded-2xl p-4 space-y-2">
                    <h3 className="text-sm font-black text-[#0B3554]">
                      Formas de pago
                    </h3>
                    <ul className="list-disc pl-5 space-y-1 text-xs sm:text-sm text-slate-700">
                      <li>Transferencia bancaria</li>
                      <li>Efectivo</li>
                      <li>Otras formas según acuerdo previo</li>
                    </ul>
                    <p className="text-xs sm:text-sm font-bold text-slate-900 pt-1">
                      Emitimos boleta o factura según corresponda.
                    </p>
                  </div>
                </div>
              )}
            </div>

            <div className="px-5 sm:px-6 py-3.5 border-t border-slate-200 bg-slate-50 flex items-center justify-between gap-3">
              <button
                type="button"
                onClick={() => setSeccionActiva(null)}
                className="text-xs font-bold text-slate-600 hover:text-slate-900"
              >
                Cerrar
              </button>
              <Link
                href="/solicitar"
                onClick={() => setSeccionActiva(null)}
                className="bg-[#155E92] hover:bg-[#0F4770] text-white text-xs font-bold px-4 py-2.5 rounded-xl transition inline-flex items-center gap-1.5"
              >
                Pedir Servicio <ArrowRight size={14} />
              </Link>
            </div>
          </div>
        </div>
      )}
    </>
  );
}