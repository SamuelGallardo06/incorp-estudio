'use client';

import React, { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import {
    ArrowLeft,
    CheckCircle2,
    MapPin,
    Phone,
    User,
    UsersRound,
    Wrench,
    Image as ImageIcon,
    MessageCircle,
    AlertCircle,
} from 'lucide-react';
import MapaSeleccion, { CoordenadaMapa } from '@/app/components/MapaSeleccion';
import { guardarSolicitud } from '@/lib/store';
import {
    CATALOGO_SERVICIOS,
    CATEGORIAS_INFO,
    CategoriaServicio,
    ServicioCatalogo,
} from '@/lib/servicios';

interface ResumenTicketEnviado {
    id: string;
    servicio: string;
    categoria: string;
}

const WHATSAPP_CONTACTO_ESTUDIO = '56956568470';

const IMAGENES_FALLBACK = ['/img1.jpeg', '/img2.jpeg', '/img3.jpeg', '/img4.jpeg'];

const ALIAS_SERVICIOS: Record<
    string,
    { titulo: string; subtitulo: string; categoria: CategoriaServicio }
> = {
    'construccion-general': {
        titulo: 'Construcción general',
        subtitulo: 'Obras, ampliaciones, remodelaciones y proyectos bajo normativa',
        categoria: 'Construcción',
    },
    'servicios-hogar-general': {
        titulo: 'Servicios de hogar general',
        subtitulo: 'Instalaciones, reparaciones, muebles, gasfitería y electricidad',
        categoria: 'Servicios de Hogar',
    },
    'ventanas-general': {
        titulo: 'Ventanas y eficiencia térmica',
        subtitulo: 'Termopanel, PVC, aluminio RPT, mantención y asesoría',
        categoria: 'Ventanas',
    },
    'regularizaciones-general': {
        titulo: 'Regularizaciones y proyectos',
        subtitulo: 'Trámites DOM, Ley del Mono, redes de gas y alcantarillado',
        categoria: 'Regularizaciones',
    },
    'jardineria-general': {
        titulo: 'Jardinería y áreas verdes',
        subtitulo: 'Diseño, riego tecnificado, plantación y mantención',
        categoria: 'Jardinería',
    },
    'inspecciones-general': {
        titulo: 'Asesorías e inspecciones técnicas',
        subtitulo: 'Pre-entrega, ITO, control de calidad e informes técnicos',
        categoria: 'Asesorías e Inspecciones',
    },
};

const COMUNAS_COORDS: Record<string, [number, number]> = {
    Melipilla: [-33.6845, -71.2132],
    Alhué: [-34.0278, -71.0986],
    Chorombo: [-33.635, -71.335],
    Curacaví: [-33.4047, -71.1394],
    Talagante: [-33.6667, -70.9333],
    Peñaflor: [-33.6064, -70.8781],
    Buin: [-33.7325, -70.7428],
    Paine: [-33.8086, -70.7414],
};

function formatearSlug(slug: string): string {
    const limpio = decodeURIComponent(slug)
        .replace(/[-_]+/g, ' ')
        .replace(/\s+/g, ' ')
        .trim();
    if (!limpio) return 'Servicio técnico';
    return limpio.charAt(0).toUpperCase() + limpio.slice(1);
}

function inferirCategoriaDesdeTexto(texto: string): CategoriaServicio {
    const t = texto.toLowerCase();
    if (
        t.includes('ventana') ||
        t.includes('termopanel') ||
        t.includes('aluminio') ||
        t.includes('pvc') ||
        t.includes('rpt')
    ) {
        return 'Ventanas';
    }
    if (
        t.includes('hogar') ||
        t.includes('calefont') ||
        t.includes('mueble') ||
        t.includes('lavadora') ||
        t.includes('gas') ||
        t.includes('agua')
    ) {
        return 'Servicios de Hogar';
    }
    if (
        t.includes('regulariz') ||
        t.includes('alcantarillado') ||
        t.includes('fosa') ||
        t.includes('plano') ||
        t.includes('mono')
    ) {
        return 'Regularizaciones';
    }
    if (
        t.includes('jardin') ||
        t.includes('riego') ||
        t.includes('cesped') ||
        t.includes('césped') ||
        t.includes('arbol') ||
        t.includes('árbol')
    ) {
        return 'Jardinería';
    }
    if (
        t.includes('inspecc') ||
        t.includes('asesor') ||
        t.includes('ito') ||
        t.includes('pre-entrega') ||
        t.includes('pre entrega') ||
        t.includes('calidad') ||
        t.includes('eficiencia')
    ) {
        return 'Asesorías e Inspecciones';
    }
    return 'Construcción';
}

function obtenerOpcionesPorCategoria(categoria: CategoriaServicio): {
    beneficios: string[];
    opcionesCantidad: string[];
    opcionesDetalle: string[];
} {
    switch (categoria) {
        case 'Ventanas':
            return {
                beneficios: [
                    'Eficiencia térmica (Art. 4.1.10 OGUC)',
                    'Sellado y terminación limpia',
                    'Asesoría según orientación y zona',
                ],
                opcionesCantidad: ['1 a 2 ventanas', '3 a 5 ventanas', '6 o más ventanas'],
                opcionesDetalle: [
                    'Fabricación e instalación nueva',
                    'Cambio de ventanas existentes',
                    'Mantención, ajustes, herrajes o sellos',
                ],
            };
        case 'Servicios de Hogar':
            return {
                beneficios: [
                    'Ejecución segura y ordenada',
                    'Cumplimiento normativo SEC cuando aplica',
                    'Revisión y prueba de funcionamiento',
                ],
                opcionesCantidad: ['1 equipo / mueble', '2 a 3 unidades', 'Varios trabajos en el hogar'],
                opcionesDetalle: [
                    'Instalación o cambio de artefacto/mueble',
                    'Reparación o mantención',
                    'Conexión menor de gas o agua',
                ],
            };
        case 'Regularizaciones':
            return {
                beneficios: [
                    'Evaluación normativa (DOM / SEC / Salud)',
                    'Enfoque claro y documentado',
                    'Acompañamiento técnico',
                ],
                opcionesCantidad: ['Evaluación inicial', 'Expediente / proyecto completo'],
                opcionesDetalle: [
                    'Vivienda o ampliación (Ley del Mono / DOM)',
                    'Red de gas (DS N° 66 / SEC)',
                    'Alcantarillado / fosa séptica + drenes',
                ],
            };
        case 'Jardinería':
            return {
                beneficios: [
                    'Criterio de eficiencia hídrica',
                    'Adecuación al clima y suelo local',
                    'Ejecución y terminación prolija',
                ],
                opcionesCantidad: ['Sector o patio puntual', 'Jardín completo', 'Mantención periódica'],
                opcionesDetalle: [
                    'Diseño o construcción de jardín',
                    'Sistema de riego / plantación',
                    'Mantención o preparación de suelo',
                ],
            };
        case 'Asesorías e Inspecciones':
            return {
                beneficios: [
                    'Respaldo de Ingeniero Constructor',
                    'Criterios normativos (OGUC / CChC / SEC)',
                    'Informe técnico con respaldo fotográfico',
                ],
                opcionesCantidad: ['1 inmueble / visita', '2 a 3 revisiones', 'Seguimiento de obra / ITO'],
                opcionesDetalle: [
                    'Revisión pre-entrega o recepción',
                    'Inspección técnica de obra (ITO) / calidad',
                    'Asesoría o eficiencia energética / informe',
                ],
            };
        case 'Construcción':
        default:
            return {
                beneficios: [
                    'Responsabilidad técnica y normativa',
                    'Ejecución en terreno coordinada',
                    'Alcance y plazos claros',
                ],
                opcionesCantidad: ['Obra o mejora puntual', 'Ampliación / sector específico', 'Proyecto integral'],
                opcionesDetalle: [
                    'Ampliación, remodelación o obra nueva',
                    'Red sanitaria, agua o gas',
                    'Deck, terraza, piscina o paisajismo',
                ],
            };
    }
}

function resolverServicioPorSlug(slugRaw: string): ServicioCatalogo & {
    imagen: string;
    beneficios: string[];
    opcionesCantidad: string[];
    opcionesDetalle: string[];
} {
    const idLimpio = (slugRaw || '').trim().toLowerCase();
    const exacto = CATALOGO_SERVICIOS.find(
        (s) => s.id.toLowerCase() === idLimpio
    );
    const alias = idLimpio ? ALIAS_SERVICIOS[idLimpio] : undefined;

    const categoriaResuelta: CategoriaServicio =
        exacto?.categoria ||
        alias?.categoria ||
        (idLimpio ? inferirCategoriaDesdeTexto(idLimpio) : 'Construcción');

    const infoCat =
        CATEGORIAS_INFO.find((c) => c.id === categoriaResuelta) || CATEGORIAS_INFO[0];

    const tituloResuelto =
        exacto?.titulo ||
        alias?.titulo ||
        (idLimpio ? formatearSlug(idLimpio) : CATALOGO_SERVICIOS[0].titulo);

    const subtituloResuelto =
        exacto?.subtitulo || alias?.subtitulo || infoCat.descripcion;

    const extras = obtenerOpcionesPorCategoria(categoriaResuelta);

    const imagenResuelta =
        (exacto as (ServicioCatalogo & { imagen?: string }) | undefined)?.imagen ||
        IMAGENES_FALLBACK[
        Math.abs(
            tituloResuelto.split('').reduce((acc, ch) => acc + ch.charCodeAt(0), 0)
        ) % IMAGENES_FALLBACK.length
        ];

    return {
        id: exacto?.id || idLimpio || CATALOGO_SERVICIOS[0].id,
        titulo: tituloResuelto,
        subtitulo: subtituloResuelto,
        categoria: categoriaResuelta,
        descripcion: infoCat.descripcion,
        normativa: infoCat.normativa,
        imagen: imagenResuelta,
        ...extras,
    };
}

export default function SolicitarPorSlugPage() {
    const params = useParams<{ slug: string }>();
    const router = useRouter();
    const slugParam = params?.slug || '';

    const servicioSeleccionado = useMemo(() => {
        return resolverServicioPorSlug(slugParam);
    }, [slugParam]);

    const [cantidad, setCantidad] = useState(
        servicioSeleccionado.opcionesCantidad[0]
    );
    const [detallePrincipal, setDetallePrincipal] = useState(
        servicioSeleccionado.opcionesDetalle[0]
    );
    const [observaciones, setObservaciones] = useState('');

    useEffect(() => {
        setCantidad(servicioSeleccionado.opcionesCantidad[0]);
        setDetallePrincipal(servicioSeleccionado.opcionesDetalle[0]);
    }, [servicioSeleccionado]);

    const [paraOtraPersona, setParaOtraPersona] = useState(false);
    const [beneficiarioNombre, setBeneficiarioNombre] = useState('');
    const [beneficiarioTelefono, setBeneficiarioTelefono] = useState('');

    const [cliente, setCliente] = useState('');
    const [telefonoDigitos, setTelefonoDigitos] = useState('');
    const [comuna, setComuna] = useState('Melipilla');
    const [sector, setSector] = useState('');
    const [direccionEscrita, setDireccionEscrita] = useState('');
    const [fotoDataUrl, setFotoDataUrl] = useState('');
    const [fileInputKey, setFileInputKey] = useState(0);

    const [errorValidacion, setErrorValidacion] = useState<string | null>(null);
    const [enviando, setEnviando] = useState(false);

    const coordsBase = COMUNAS_COORDS[comuna] || [-33.6845, -71.2132];
    const [coordsMapa, setCoordsMapa] = useState<{
        lat: number;
        lng: number;
        mapsUrl: string;
    }>({
        lat: coordsBase[0],
        lng: coordsBase[1],
        mapsUrl: `https://www.google.com/maps?q=${coordsBase[0]},${coordsBase[1]}`,
    });

    const [ticketEnviado, setTicketEnviado] =
        useState<ResumenTicketEnviado | null>(null);

    const limpiarFormulario = () => {
        setCantidad(servicioSeleccionado.opcionesCantidad[0]);
        setDetallePrincipal(servicioSeleccionado.opcionesDetalle[0]);
        setObservaciones('');
        setParaOtraPersona(false);
        setBeneficiarioNombre('');
        setBeneficiarioTelefono('');
        setCliente('');
        setTelefonoDigitos('');
        setSector('');
        setDireccionEscrita('');
        setFotoDataUrl('');
        setFileInputKey((k) => k + 1);
        setErrorValidacion(null);

        const base = COMUNAS_COORDS[comuna] || [-33.6845, -71.2132];
        setCoordsMapa({
            lat: base[0],
            lng: base[1],
            mapsUrl: `https://www.google.com/maps?q=${base[0]},${base[1]}`,
        });
    };

    const cambiarComuna = (nuevaComuna: string) => {
        setComuna(nuevaComuna);
        const c = COMUNAS_COORDS[nuevaComuna] || [-33.6845, -71.2132];
        setCoordsMapa({
            lat: c[0],
            lng: c[1],
            mapsUrl: direccionEscrita.trim()
                ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
                    `${direccionEscrita.trim()}, ${nuevaComuna}, Chile`
                )}`
                : `https://www.google.com/maps?q=${c[0]},${c[1]}`,
        });
    };

    const manejarSeleccionMapa = (coord: CoordenadaMapa) => {
        setCoordsMapa({
            lat: coord.lat,
            lng: coord.lng,
            mapsUrl: coord.mapsUrl,
        });
        if (coord.direccionEscrita !== undefined) {
            setDireccionEscrita(coord.direccionEscrita);
        }
    };

    const manejarFoto = (e: React.ChangeEvent<HTMLInputElement>) => {
        const archivo = e.target.files?.[0];
        if (!archivo) {
            setFotoDataUrl('');
            return;
        }
        const reader = new FileReader();
        reader.onload = () => {
            if (typeof reader.result === 'string') {
                setFotoDataUrl(reader.result);
            }
        };
        reader.readAsDataURL(archivo);
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (enviando) return;

        const clienteLimpio = cliente.trim();
        const digitosLimpios = telefonoDigitos.replace(/\D/g, '').slice(0, 8);
        const sectorLimpio = sector.trim();
        const direccionLimpia = direccionEscrita.trim();
        const beneficiarioNombreLimpio = beneficiarioNombre.trim();
        const beneficiarioTelefonoLimpio = beneficiarioTelefono.trim();

        if (clienteLimpio.length < 2) {
            setErrorValidacion('Ingresa tu nombre completo antes de enviar.');
            return;
        }

        if (digitosLimpios.length !== 8) {
            setErrorValidacion(
                'Ingresa los 8 dígitos de tu teléfono / WhatsApp (ej: 12345678).'
            );
            return;
        }

        if (!sectorLimpio && !direccionLimpia) {
            setErrorValidacion(
                'Indica el sector o la dirección escrita donde se realizará el servicio.'
            );
            return;
        }

        if (paraOtraPersona && beneficiarioNombreLimpio.length < 2) {
            setErrorValidacion(
                'Ingresa el nombre de la persona que recibirá el servicio.'
            );
            return;
        }

        setErrorValidacion(null);
        setEnviando(true);

        try {
            const telefonoCompleto = `+569${digitosLimpios}`;

            const partesDescripcion = [
                `[Detalles técnicos] • Cantidad: ${cantidad} • Detalle principal: ${detallePrincipal}`,
                direccionLimpia ? `[Dirección escrita] ${direccionLimpia}` : '',
                observaciones.trim()
                    ? `[Comentarios del cliente] ${observaciones.trim()}`
                    : '',
                paraOtraPersona
                    ? `[Para otra persona] Beneficiario: ${beneficiarioNombreLimpio} ${beneficiarioTelefonoLimpio
                        ? `(${beneficiarioTelefonoLimpio})`
                        : ''
                    }`
                    : '',
            ]
                .filter(Boolean)
                .join(' ');

            const sectorFinal =
                [sectorLimpio, direccionLimpia].filter(Boolean).join(' — ') || comuna;

            const idGenerado = await guardarSolicitud({
                cliente: clienteLimpio,
                telefono: telefonoCompleto,
                comuna,
                sector: sectorFinal,
                categoria: servicioSeleccionado.categoria,
                servicio: servicioSeleccionado.titulo,
                descripcion: partesDescripcion,
                maps: coordsMapa.mapsUrl,
                foto: fotoDataUrl || undefined,
                paraOtraPersona,
                beneficiarioNombre: paraOtraPersona
                    ? beneficiarioNombreLimpio
                    : undefined,
                beneficiarioTelefono: paraOtraPersona
                    ? beneficiarioTelefonoLimpio || undefined
                    : undefined,
            });

            const resumen: ResumenTicketEnviado = {
                id: idGenerado,
                servicio: servicioSeleccionado.titulo,
                categoria: servicioSeleccionado.categoria,
            };

            limpiarFormulario();
            setTicketEnviado(resumen);
            window.scrollTo({ top: 0, behavior: 'smooth' });
        } catch (err) {
            const mensaje =
                err instanceof Error
                    ? err.message
                    : 'Error desconocido al enviar la solicitud';
            setErrorValidacion(mensaje);
        } finally {
            setEnviando(false);
        }
    };

    const urlWhatsAppTicket = useMemo(() => {
        if (!ticketEnviado) return '#';
        const texto = `Hola, ingresé un nuevo ticket (${ticketEnviado.id}) para ${ticketEnviado.servicio}. Quedo atento a su revisión y contacto.`;

        return `https://wa.me/${WHATSAPP_CONTACTO_ESTUDIO}?text=${encodeURIComponent(
            texto
        )}`;
    }, [ticketEnviado]);

    return (
        <div className="min-h-screen bg-slate-50 text-slate-900 font-sans">


            <main className="max-w-5xl mx-auto px-4 sm:px-6 py-8 space-y-6">
                <div className="flex items-center justify-between gap-3">
                    <Link
                        href="/"
                        className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-700 hover:text-sky-700 transition"
                    >
                        <ArrowLeft size={14} /> Volver al catálogo
                    </Link>
                    <span className="px-3 py-1 rounded-full text-[11px] font-extrabold bg-sky-50 text-sky-800 border border-sky-200">
                        INCORP ESTUDIO
                    </span>
                </div>

                {ticketEnviado ? (
                    <section className="bg-white border border-slate-200 rounded-3xl p-6 sm:p-10 shadow-sm max-w-2xl mx-auto text-center space-y-5">
                        <div className="w-16 h-16 rounded-2xl bg-emerald-100 text-emerald-700 flex items-center justify-center mx-auto">
                            <CheckCircle2 size={34} />
                        </div>

                        <div className="space-y-1.5">
                            <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
                                Solicitud enviada
                            </h1>
                            <p className="text-xs sm:text-sm text-slate-600">
                                Se agregó un nuevo ticket para{' '}
                                <strong className="text-slate-900">
                                    {ticketEnviado.servicio}
                                </strong>
                                . Nuestro equipo lo revisará y se contactará contigo a la
                                brevedad.
                            </p>
                        </div>

                        <div className="bg-slate-50 border border-slate-200 rounded-2xl p-4 space-y-1 text-center">
                            <span className="text-[11px] font-black uppercase tracking-wider text-slate-500 block">
                                ID de tu ticket
                            </span>
                            <p className="text-xl sm:text-2xl font-mono font-black text-[#155E92]">
                                {ticketEnviado.id}
                            </p>
                        </div>

                        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-center gap-3 pt-2">
                            <a
                                href={urlWhatsAppTicket}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center justify-center gap-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs sm:text-sm px-5 py-3.5 rounded-2xl transition shadow-sm"
                            >
                                <MessageCircle size={16} /> Contactar por WhatsApp
                            </a>

                            <button
                                type="button"
                                onClick={() => {
                                    limpiarFormulario();
                                    setTicketEnviado(null);
                                }}
                                className="inline-flex items-center justify-center bg-white hover:bg-slate-50 text-slate-800 border border-slate-300 font-bold text-xs sm:text-sm px-5 py-3.5 rounded-2xl transition"
                            >
                                Ingresar otra solicitud
                            </button>

                            <button
                                type="button"
                                onClick={() => router.push('/')}
                                className="inline-flex items-center justify-center bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs sm:text-sm px-5 py-3.5 rounded-2xl transition"
                            >
                                Volver al inicio
                            </button>
                        </div>
                    </section>
                ) : (
                    <>
                        <section className="bg-white rounded-3xl border border-slate-200 shadow-2xs p-4 sm:p-6">
                            <div className="grid grid-cols-1 md:grid-cols-12 gap-5 items-center">
                                <div className="md:col-span-4">
                                    <img
                                        src={servicioSeleccionado.imagen}
                                        alt={servicioSeleccionado.titulo}
                                        className="w-full h-44 md:h-48 object-cover rounded-2xl border border-slate-200"
                                    />
                                </div>

                                <div className="md:col-span-8 space-y-3 min-w-0">
                                    <div className="flex flex-wrap items-start justify-between gap-3">
                                        <div className="space-y-1 min-w-0">
                                            <h1 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
                                                {servicioSeleccionado.titulo}
                                            </h1>
                                            <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                                                {servicioSeleccionado.subtitulo ||
                                                    servicioSeleccionado.descripcion}
                                            </p>
                                        </div>

                                        <span className="inline-flex items-center px-3 py-1 rounded-full text-[11px] font-extrabold uppercase tracking-wide bg-sky-50 text-[#155E92] border border-sky-200 shrink-0">
                                            Categoría: {servicioSeleccionado.categoria}
                                        </span>
                                    </div>

                                    <div className="flex flex-wrap gap-2 pt-1">
                                        {servicioSeleccionado.beneficios.map((ben) => (
                                            <span
                                                key={ben}
                                                className="inline-flex items-center gap-1 text-[11px] font-semibold bg-slate-100 text-slate-700 px-2.5 py-1 rounded-full"
                                            >
                                                <CheckCircle2 size={12} className="text-emerald-600" />
                                                {ben}
                                            </span>
                                        ))}
                                    </div>
                                </div>
                            </div>
                        </section>

                        <form
                            onSubmit={handleSubmit}
                            className="bg-white rounded-3xl border border-slate-200 shadow-2xs p-5 sm:p-8 space-y-6"
                        >
                            {errorValidacion && (
                                <div className="bg-red-50 border border-red-200 text-red-800 rounded-2xl p-3.5 flex items-center gap-2 text-xs font-bold">
                                    <AlertCircle size={16} className="shrink-0" />
                                    <span>{errorValidacion}</span>
                                </div>
                            )}

                            <div className="bg-slate-50/90 border border-slate-200/90 rounded-2xl p-4 sm:p-5 space-y-4">
                                <h2 className="text-xs font-black uppercase tracking-wider text-slate-800 flex items-center gap-2">
                                    <Wrench size={15} className="text-sky-700" /> Detalles de{' '}
                                    {servicioSeleccionado.titulo.toLowerCase()}
                                </h2>

                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                    <div>
                                        <label className="block text-xs font-bold text-slate-700 mb-1.5">
                                            Cantidad o alcance
                                        </label>
                                        <select
                                            value={cantidad}
                                            onChange={(e) => setCantidad(e.target.value)}
                                            className="w-full p-3 rounded-xl border border-slate-300 bg-white text-sm font-medium text-slate-900 outline-none focus:border-sky-700"
                                        >
                                            {servicioSeleccionado.opcionesCantidad.map((op) => (
                                                <option key={op} value={op}>
                                                    {op}
                                                </option>
                                            ))}
                                        </select>
                                    </div>

                                    <div>
                                        <label className="block text-xs font-bold text-slate-700 mb-1.5">
                                            Detalle principal
                                        </label>
                                        <select
                                            value={detallePrincipal}
                                            onChange={(e) => setDetallePrincipal(e.target.value)}
                                            className="w-full p-3 rounded-xl border border-slate-300 bg-white text-sm font-medium text-slate-900 outline-none focus:border-sky-700"
                                        >
                                            {servicioSeleccionado.opcionesDetalle.map((op) => (
                                                <option key={op} value={op}>
                                                    {op}
                                                </option>
                                            ))}
                                        </select>
                                    </div>
                                </div>

                                <div>
                                    <label className="block text-xs font-bold text-slate-700 mb-1.5">
                                        Observaciones adicionales
                                    </label>
                                    <textarea
                                        rows={3}
                                        value={observaciones}
                                        onChange={(e) => setObservaciones(e.target.value)}
                                        placeholder={`Cuéntanos más detalles sobre ${servicioSeleccionado.titulo.toLowerCase()}...`}
                                        className="w-full p-3 rounded-xl border border-slate-300 bg-white text-sm text-slate-900 outline-none focus:border-sky-700"
                                    />
                                </div>
                            </div>

                            <div className="space-y-3">
                                <label className="block text-[11px] font-black uppercase tracking-wider text-slate-700">
                                    ¿Para quién es el servicio?
                                </label>
                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                    <button
                                        type="button"
                                        onClick={() => setParaOtraPersona(false)}
                                        className={`p-3.5 rounded-2xl border text-xs font-bold flex items-center justify-center gap-2 transition ${!paraOtraPersona
                                                ? 'bg-[#155E92] text-white border-[#155E92] shadow-xs'
                                                : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-50'
                                            }`}
                                    >
                                        <User size={15} /> Para mí
                                    </button>

                                    <button
                                        type="button"
                                        onClick={() => setParaOtraPersona(true)}
                                        className={`p-3.5 rounded-2xl border text-xs font-bold flex items-center justify-center gap-2 transition ${paraOtraPersona
                                                ? 'bg-[#155E92] text-white border-[#155E92] shadow-xs'
                                                : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-50'
                                            }`}
                                    >
                                        <UsersRound size={15} /> Para otra persona
                                    </button>
                                </div>

                                {paraOtraPersona && (
                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 bg-amber-50/70 border border-amber-200 p-4 rounded-2xl">
                                        <div>
                                            <label className="block text-xs font-bold text-slate-800 mb-1">
                                                Nombre de quien recibe / beneficiario *
                                            </label>
                                            <input
                                                type="text"
                                                required
                                                value={beneficiarioNombre}
                                                onChange={(e) => setBeneficiarioNombre(e.target.value)}
                                                placeholder="Ej: Carlos Pérez"
                                                className="w-full p-3 rounded-xl border border-slate-300 bg-white text-sm outline-none"
                                            />
                                        </div>
                                        <div>
                                            <label className="block text-xs font-bold text-slate-800 mb-1">
                                                Teléfono de contacto en sitio (opcional)
                                            </label>
                                            <div className="flex rounded-xl border border-slate-300 overflow-hidden bg-white focus-within:border-sky-700">
                                                <span className="px-3 py-3 bg-slate-100 text-xs font-mono font-bold text-slate-700 border-r border-slate-300 flex items-center gap-1">
                                                    <Phone size={13} /> +569
                                                </span>
                                                <input
                                                    type="tel"
                                                    minLength={8}
                                                    maxLength={8}
                                                    pattern="[0-9]{8}"
                                                    value={beneficiarioTelefono}
                                                    onChange={(e) =>
                                                        setBeneficiarioTelefono(
                                                            e.target.value.replace(/\D/g, '').slice(0, 8)
                                                        )
                                                    }
                                                    placeholder="12345678"
                                                    className="w-full p-3 text-sm font-mono text-slate-900 outline-none"
                                                />
                                            </div>
                                            <span className="text-[11px] text-slate-500 mt-1 block">
                                                {beneficiarioTelefono.length}/8 dígitos
                                            </span>
                                        </div>
                                    </div>
                                )}
                            </div>

                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-[11px] font-black uppercase tracking-wider text-slate-700 mb-1.5">
                                        Tu nombre *
                                    </label>
                                    <input
                                        type="text"
                                        required
                                        value={cliente}
                                        onChange={(e) => setCliente(e.target.value)}
                                        placeholder="Ej: María Silva"
                                        className="w-full p-3 rounded-xl border border-slate-300 bg-white text-sm text-slate-900 outline-none focus:border-sky-700"
                                    />
                                </div>

                                <div>
                                    <label className="block text-[11px] font-black uppercase tracking-wider text-slate-700 mb-1.5">
                                        Tu teléfono / WhatsApp (8 dígitos) *
                                    </label>
                                    <div className="flex rounded-xl border border-slate-300 overflow-hidden bg-white focus-within:border-sky-700">
                                        <span className="px-3 py-3 bg-slate-100 text-xs font-mono font-bold text-slate-700 border-r border-slate-300 flex items-center gap-1">
                                            <Phone size={13} /> +569
                                        </span>
                                        <input
                                            type="tel"
                                            required
                                            minLength={8}
                                            maxLength={8}
                                            pattern="[0-9]{8}"
                                            value={telefonoDigitos}
                                            onChange={(e) =>
                                                setTelefonoDigitos(
                                                    e.target.value.replace(/\D/g, '').slice(0, 8)
                                                )
                                            }
                                            placeholder="12345678"
                                            className="w-full p-3 text-sm font-mono text-slate-900 outline-none"
                                        />
                                    </div>
                                    <span className="text-[11px] text-slate-500 mt-1 block">
                                        {telefonoDigitos.length}/8 dígitos
                                    </span>
                                </div>
                            </div>

                            <div className="space-y-4">
                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                    <div>
                                        <label className="block text-[11px] font-black uppercase tracking-wider text-slate-700 mb-1.5">
                                            Comuna
                                        </label>
                                        <select
                                            value={comuna}
                                            onChange={(e) => cambiarComuna(e.target.value)}
                                            className="w-full p-3 rounded-xl border border-slate-300 bg-white text-sm font-semibold text-slate-900 outline-none focus:border-sky-700"
                                        >
                                            {Object.keys(COMUNAS_COORDS).map((c) => (
                                                <option key={c} value={c}>
                                                    {c}
                                                </option>
                                            ))}
                                        </select>
                                    </div>

                                    <div>
                                        <label className="block text-[11px] font-black uppercase tracking-wider text-slate-700 mb-1.5">
                                            Sector / Referencia
                                        </label>
                                        <input
                                            type="text"
                                            value={sector}
                                            onChange={(e) => setSector(e.target.value)}
                                            placeholder="Ej: Centro, Villa, Calle / Pasaje..."
                                            className="w-full p-3 rounded-xl border border-slate-300 bg-white text-sm text-slate-900 outline-none focus:border-sky-700"
                                        />
                                    </div>
                                </div>

                                <div className="space-y-1.5">
                                    <label className="text-[11px] font-black uppercase tracking-wider text-slate-700 flex items-center gap-1.5">
                                        <MapPin size={13} className="text-red-500" /> Ubicación del
                                        servicio
                                    </label>
                                    <MapaSeleccion
                                        latitud={coordsMapa.lat}
                                        longitud={coordsMapa.lng}
                                        comuna={comuna}
                                        direccionInicial={direccionEscrita}
                                        destacarDireccion={paraOtraPersona}
                                        onSeleccionar={manejarSeleccionMapa}
                                        altura="250px"
                                    />
                                </div>
                            </div>

                            <div>
                                <label className="text-[11px] font-black uppercase tracking-wider text-slate-700 mb-1.5 flex items-center gap-1.5">
                                    <ImageIcon size={13} className="text-sky-700" /> Foto del
                                    lugar o problema (opcional)
                                </label>
                                <input
                                    key={fileInputKey}
                                    type="file"
                                    accept="image/*"
                                    onChange={manejarFoto}
                                    className="block w-full text-xs text-slate-600 file:mr-4 file:py-2 file:px-4 file:rounded-xl file:border-0 file:text-xs file:font-bold file:bg-sky-50 file:text-sky-800 hover:file:bg-sky-100"
                                />
                            </div>

                            <button
                                type="submit"
                                disabled={enviando}
                                className="w-full bg-[#155E92] hover:bg-sky-900 disabled:opacity-60 text-white font-bold py-3.5 px-6 rounded-2xl text-sm transition shadow-sm"
                            >
                                {enviando
                                    ? 'Enviando solicitud...'
                                    : `Enviar solicitud de ${servicioSeleccionado.titulo}`}
                            </button>
                        </form>
                    </>
                )}
            </main>
        </div>
    );
}