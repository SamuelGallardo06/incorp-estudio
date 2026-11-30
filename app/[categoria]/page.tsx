import Link from 'next/link';
import { notFound } from 'next/navigation';
import {
  ChevronRight,
  CheckCircle2,
  HardHat,
  Hammer,
  AppWindow,
  FileCheck2,
  MapPin,
} from 'lucide-react';
import { CATALOGO_SERVICIOS, ServicioCatalogo } from '@/lib/servicios';
import BotonSolicitarServicio from '@/app/components/BotonSolicitarServicio';

interface ConfigCategoria {
  slug: string;
  nombre: ServicioCatalogo['categoria'];
  tituloPagina: string;
  descripcion: string;
  tono: 'azul' | 'naranjo';
  icono: React.ReactNode;
}

const CATEGORIAS_CONFIG: ConfigCategoria[] = [
  {
    slug: 'construccion',
    nombre: 'Construcción',
    tituloPagina: 'Construcción en general y obras',
    descripcion: 'Ejecución de obras, ampliaciones, albañilería, radieres y cierres en Melipilla y alrededores.',
    tono: 'azul',
    icono: <HardHat size={20} />,
  },
  {
    slug: 'hogar',
    nombre: 'Hogar, Muebles y Calefont',
    tituloPagina: 'Armado de muebles, calefont y gasfitería',
    descripcion: 'Instalación de calefont, armado de muebles, ajustes y reparaciones domiciliarias.',
    tono: 'naranjo',
    icono: <Hammer size={20} />,
  },
  {
    slug: 'ventanas',
    nombre: 'Ventanas',
    tituloPagina: 'Instalación, mantención y reparación de ventanas',
    descripcion: 'Soluciones integrales para ventanas en aluminio, PVC y madera, sellados y herrajes.',
    tono: 'azul',
    icono: <AppWindow size={20} />,
  },
  {
    slug: 'regulaciones',
    nombre: 'Regularizaciones y Alcantarillado',
    tituloPagina: 'Regularizaciones y alcantarillado',
    descripcion: 'Gestión de regularizaciones, redes sanitarias, cámaras y soluciones de evacuación.',
    tono: 'naranjo',
    icono: <FileCheck2 size={20} />,
  },
];

export function generateStaticParams() {
  return CATEGORIAS_CONFIG.map((cat) => ({ categoria: cat.slug }));
}

export default async function CategoriaPage({
  params,
}: {
  params: Promise<{ categoria: string }>;
}) {
  const { categoria } = await params;
  const data = CATEGORIAS_CONFIG.find((c) => c.slug === categoria);

  if (!data) notFound();

  const serviciosCategoria = CATALOGO_SERVICIOS.filter(
    (s) => s.categoria === data.nombre
  );
  const esNaranjo = data.tono === 'naranjo';

  return (
    <main className="max-w-7xl mx-auto w-full px-4 sm:px-6 py-6 space-y-8">
      <nav className="flex items-center gap-1.5 text-xs text-slate-500 font-medium">
        <Link href="/" className="hover:text-[#155E92] transition">
          Inicio
        </Link>
        <ChevronRight size={13} />
        <span className="text-slate-800 font-semibold">{data.nombre}</span>
      </nav>

      <header className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-2xs">
        <div className="space-y-2">
          <div className="flex items-center gap-2.5">
            <span
              className={`w-9 h-9 rounded-lg flex items-center justify-center text-white shrink-0 ${
                esNaranjo ? 'bg-[#B45309]' : 'bg-[#155E92]'
              }`}
            >
              {data.icono}
            </span>
            <span
              className={`text-xs font-bold uppercase tracking-wider ${
                esNaranjo ? 'text-[#B45309]' : 'text-[#155E92]'
              }`}
            >
              {data.nombre}
            </span>
          </div>

          <h1 className="text-2xl sm:text-4xl font-black text-slate-900 tracking-tight">
            {data.tituloPagina}
          </h1>
          <p className="text-sm text-slate-600 max-w-2xl leading-relaxed">
            {data.descripcion}
          </p>
        </div>

        <div className="sm:w-52 shrink-0">
          <BotonSolicitarServicio
            servicioTitulo={serviciosCategoria[0]?.titulo}
            esNaranjo={esNaranjo}
            texto="Cotizar ahora"
          />
        </div>
      </header>

      <section className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {serviciosCategoria.map((srv) => (
          <article
            key={srv.id}
            className="rounded-2xl border border-slate-200 bg-white overflow-hidden flex flex-col justify-between shadow-2xs hover:border-slate-300 transition"
          >
            <div>
              <div className="aspect-[16/10] w-full bg-slate-100 overflow-hidden">
                <img
                  src={srv.imagen}
                  alt={srv.titulo}
                  className="w-full h-full object-cover"
                />
              </div>

              <div className="p-5 space-y-3">
                <span className="inline-block text-[11px] font-bold text-slate-500 uppercase tracking-wide">
                  {srv.categoria}
                </span>
                <h2 className="font-extrabold text-slate-900 text-lg">
                  {srv.titulo}
                </h2>
                <p className="text-xs text-slate-600 leading-relaxed">
                  {srv.subtitulo}
                </p>

                <div className="pt-3 border-t border-slate-100 space-y-2">
                  <p className="text-[11px] font-bold text-slate-700 uppercase tracking-wider">
                    Qué incluye el servicio:
                  </p>
                  <ul className="space-y-1.5">
                    {srv.incluye.map((item) => (
                      <li
                        key={item}
                        className="flex items-center gap-2 text-xs text-slate-700"
                      >
                        <CheckCircle2
                          size={14}
                          className={`shrink-0 ${
                            esNaranjo ? 'text-[#B45309]' : 'text-[#155E92]'
                          }`}
                        />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>

            <div className="p-5 pt-0">
              <BotonSolicitarServicio
                servicioTitulo={srv.titulo}
                esNaranjo={esNaranjo}
              />
            </div>
          </article>
        ))}
      </section>

      <section className="bg-[#0B3554] text-white rounded-2xl p-6 sm:p-8 flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="space-y-1 text-center sm:text-left">
          <p className="text-xs font-bold uppercase tracking-wider text-amber-300 flex items-center justify-center sm:justify-start gap-1">
            <MapPin size={14} /> Cobertura
          </p>
          <h3 className="text-xl font-black">Melipilla y alrededores</h3>
          <p className="text-xs sm:text-sm text-sky-100">
            Atención en Melipilla, El Monte, Puangue, Chorombo y Alhué.
          </p>
        </div>
        <div className="sm:w-52 shrink-0">
          <BotonSolicitarServicio
            servicioTitulo={serviciosCategoria[0]?.titulo}
            esNaranjo={true}
            texto="Solicitar Atención"
          />
        </div>
      </section>
    </main>
  );
}