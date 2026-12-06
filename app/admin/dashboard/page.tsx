'use client';

import React, { useCallback, useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { useSession, signIn, signOut } from 'next-auth/react';
import {
  Wrench,
  Phone,
  MapPin,
  ExternalLink,
  RefreshCw,
  Users,
  CalendarDays,
  UserPlus,
  ArrowLeft,
  Image as ImageIcon,
  Radio,
  Lock,
  LogOut,
  Trash2,
  Clock,
  UsersRound,
  X,
  Search,
  ChevronDown,
  ChevronUp,
  ChevronRight,
  CheckCircle2,
  PlayCircle,
  ListTodo,
  MessageSquareWarning,
} from 'lucide-react';
import {
  obtenerSolicitudes,
  actualizarEstadoSolicitud,
  actualizarAgendaSolicitud,
  asignarTrabajadorASolicitud,
  obtenerTrabajadores,
  guardarTrabajador,
  actualizarEstadoTrabajador,
  eliminarSolicitud,
  eliminarTrabajador,
  Solicitud,
  Trabajador,
  EstadoSolicitud,
  EstadoTrabajador,
} from '@/lib/store';
import { obtenerTicketsSoporte } from '@/lib/soporte';
import PanelTicketsSoporte from '@/app/components/PanelTicketsSoporte';

import dynamic from 'next/dynamic';

const MapContainer = dynamic(
  () => import('react-leaflet').then((mod) => mod.MapContainer),
  { ssr: false }
);
const TileLayer = dynamic(
  () => import('react-leaflet').then((mod) => mod.TileLayer),
  { ssr: false }
);
const Marker = dynamic(
  () => import('react-leaflet').then((mod) => mod.Marker),
  { ssr: false }
);

type EtapaFlujo = 'POR_HACER' | 'EN_CURSO' | 'HECHO';
type PestanaAdmin = 'agenda' | 'trabajadores' | 'soporte';

const ESTADOS_TICKET: EstadoSolicitud[] = [
  'NUEVA',
  'CONTACTADA',
  'ASIGNADA',
  'EN PROCESO',
  'FINALIZADA',
];

function obtenerHoyLocalISO(): string {
  const ahora = new Date();
  const offsetMs = ahora.getTimezoneOffset() * 60000;
  return new Date(ahora.getTime() - offsetMs).toISOString().slice(0, 10);
}

function tieneHorarioDefinido(sol: Solicitud): boolean {
  return Boolean(sol.fechaVisita?.trim()) || Boolean(sol.horaVisita?.trim());
}

function tieneTrabajadorAsignado(sol: Solicitud): boolean {
  return (
    Boolean(sol.trabajadorAsignado?.trim()) &&
    sol.trabajadorAsignado !== 'Sin asignar'
  );
}

function estaListoParaEnCurso(sol: Solicitud): {
  ok: boolean;
  motivo?: string;
} {
  const faltaTrabajador = !tieneTrabajadorAsignado(sol);
  const faltaHorario = !tieneHorarioDefinido(sol);

  if (faltaTrabajador && faltaHorario) {
    return {
      ok: false,
      motivo: 'Debes asignar un trabajador y definir fecha u hora de visita.',
    };
  }
  if (faltaTrabajador) {
    return {
      ok: false,
      motivo: 'Debes asignar un trabajador antes de pasar a En curso.',
    };
  }
  if (faltaHorario) {
    return {
      ok: false,
      motivo: 'Debes definir fecha u hora de visita antes de pasar a En curso.',
    };
  }
  return { ok: true };
}

function clasificarFlujo(sol: Solicitud): EtapaFlujo {
  if (sol.estado === 'FINALIZADA') return 'HECHO';
  if (
    (sol.estado === 'ASIGNADA' || sol.estado === 'EN PROCESO') &&
    estaListoParaEnCurso(sol).ok
  ) {
    return 'EN_CURSO';
  }
  return 'POR_HACER';
}

function etiquetaJornadaPorHora(hora?: string): string {
  if (!hora || !/^\d{2}:\d{2}$/.test(hora)) return '';
  const hh = parseInt(hora.slice(0, 2), 10);
  return hh < 12 ? 'AM' : 'PM';
}

function formatearCitaAgenda(sol: Solicitud): string {
  const partes: string[] = [];
  if (sol.fechaVisita) partes.push(sol.fechaVisita);
  if (sol.horaVisita) {
    const jornada = etiquetaJornadaPorHora(sol.horaVisita);
    partes.push(`${sol.horaVisita} hrs${jornada ? ` (${jornada})` : ''}`);
  }
  return partes.join(' · ') || 'Sin horario definido';
}

function badgeEstadoClase(estado: Solicitud['estado']): string {
  switch (estado) {
    case 'NUEVA':
      return 'bg-amber-100 text-amber-800 border-amber-200';
    case 'CONTACTADA':
      return 'bg-slate-100 text-slate-800 border-slate-200';
    case 'ASIGNADA':
      return 'bg-purple-100 text-purple-800 border-purple-200';
    case 'EN PROCESO':
      return 'bg-blue-100 text-blue-800 border-blue-200';
    case 'FINALIZADA':
      return 'bg-emerald-100 text-emerald-800 border-emerald-200';
    default:
      return 'bg-gray-100 text-gray-800 border-gray-200';
  }
}

function formatearDescripcion(raw: string): string[] {
  if (!raw) return [];
  return raw
    .replace(/\s*\[Para otra persona\]\s*/g, '\n[Para otra persona]\n')
    .replace(/\s*\[Detalles técnicos\]\s*/g, '\n[Detalles técnicos]\n')
    .replace(
      /\s*\[Comentarios del cliente\]\s*/g,
      '\n[Comentarios del cliente]\n'
    )
    .replace(/\s*•\s*/g, '\n• ')
    .split('\n')
    .map((linea) => linea.trim())
    .filter(Boolean);
}

function extraerCoordenadas(mapsUrl: string): [number, number] | null {
  if (!mapsUrl) return [-33.6845, -71.2132];
  const regexQ = /q=(-?\d+\.\d+),(-?\d+\.\d+)/;
  const matchQ = mapsUrl.match(regexQ);
  if (matchQ) return [parseFloat(matchQ[1]), parseFloat(matchQ[2])];

  const regexAt = /@(-?\d+\.\d+),(-?\d+\.\d+)/;
  const matchAt = mapsUrl.match(regexAt);
  if (matchAt) return [parseFloat(matchAt[1]), parseFloat(matchAt[2])];

  return [-33.6845, -71.2132];
}

function obtenerUrlMapsValida(
  sol: Solicitud,
  coords: [number, number] | null
): string {
  if (sol.maps && /^https?:\/\//i.test(sol.maps.trim())) {
    return sol.maps.trim();
  }
  if (coords) {
    return `https://www.google.com/maps?q=${coords[0]},${coords[1]}`;
  }
  const lugar = encodeURIComponent(
    `${sol.sector && sol.sector !== sol.comuna ? `${sol.sector}, ` : ''}${
      sol.comuna
    }, Chile`
  );
  return `https://www.google.com/maps/search/?api=1&query=${lugar}`;
}

export default function AdminDashboard() {
  const { data: session, status } = useSession();

  const [pestanaActiva, setPestanaActiva] = useState<PestanaAdmin>('agenda');
  const [solicitudes, setSolicitudes] = useState<Solicitud[]>([]);
  const [trabajadores, setTrabajadores] = useState<Trabajador[]>([]);
  const [cantidadSoporte, setCantidadSoporte] = useState<number>(0);
  const [filtroFlujo, setFiltroFlujo] = useState<'TODOS' | EtapaFlujo>('TODOS');
  const [busqueda, setBusqueda] = useState<string>('');
  const [avisoValidacion, setAvisoValidacion] = useState<string | null>(null);
  const [mostrarHecho, setMostrarHecho] = useState<boolean>(true);
  const [mostrarProximasVisitas, setMostrarProximasVisitas] =
    useState<boolean>(true);
  const [ticketSeleccionadoId, setTicketSeleccionadoId] = useState<
    string | null
  >(null);
  const [cargandoDatos, setCargandoDatos] = useState<boolean>(false);
  const [errorGlobal, setErrorGlobal] = useState<string | null>(null);
  const [hoyISO, setHoyISO] = useState<string>('');

  const [nombreT, setNombreT] = useState('');
  const [telefonoT, setTelefonoT] = useState('+569');
  const [especialidadesT, setEspecialidadesT] = useState('Electricidad');

  useEffect(() => {
    setHoyISO(obtenerHoyLocalISO());
  }, []);

  useEffect(() => {
    const actualizarConteoSoporte = () => {
      setCantidadSoporte(obtenerTicketsSoporte().length);
    };
    actualizarConteoSoporte();
    window.addEventListener('incorp-soporte-actualizado', actualizarConteoSoporte);
    window.addEventListener('storage', actualizarConteoSoporte);
    return () => {
      window.removeEventListener(
        'incorp-soporte-actualizado',
        actualizarConteoSoporte
      );
      window.removeEventListener('storage', actualizarConteoSoporte);
    };
  }, []);

  useEffect(() => {
    if (!document.getElementById('leaflet-css')) {
      const link = document.createElement('link');
      link.id = 'leaflet-css';
      link.rel = 'stylesheet';
      link.href = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.css';
      document.head.appendChild(link);
    }
  }, []);

  const recargarDatos = useCallback(async (mostrarSpinner = false) => {
    try {
      if (mostrarSpinner) setCargandoDatos(true);
      const [dataSolicitudes, dataTrabajadores] = await Promise.all([
        obtenerSolicitudes(),
        obtenerTrabajadores(),
      ]);
      setSolicitudes(Array.isArray(dataSolicitudes) ? dataSolicitudes : []);
      setTrabajadores(
        Array.isArray(dataTrabajadores) ? dataTrabajadores : []
      );
      setCantidadSoporte(obtenerTicketsSoporte().length);
    } catch (err) {
      console.error('Error al cargar datos del panel:', err);
      const mensaje =
        err instanceof Error ? err.message : 'Error al cargar datos del panel';
      setErrorGlobal(mensaje);
    } finally {
      if (mostrarSpinner) setCargandoDatos(false);
    }
  }, []);

  useEffect(() => {
    if (!session) return;

    recargarDatos(true);
    const intervalo = setInterval(() => {
      recargarDatos(false);
    }, 8000);
    return () => clearInterval(intervalo);
  }, [session, recargarDatos]);

  const ticketActivo = useMemo(
    () => solicitudes.find((s) => s.id === ticketSeleccionadoId) || null,
    [solicitudes, ticketSeleccionadoId]
  );

  const cambiarEstadoSolicitud = async (
    id: string,
    nuevoEstado: EstadoSolicitud,
    solicitudActual?: Solicitud
  ) => {
    const base = solicitudActual || solicitudes.find((s) => s.id === id);
    if (!base) return;

    if (nuevoEstado === 'ASIGNADA' || nuevoEstado === 'EN PROCESO') {
      const validacion = estaListoParaEnCurso(base);
      if (!validacion.ok) {
        const msg = `${id}: ${validacion.motivo}`;
        setAvisoValidacion(msg);
        window.alert(msg);
        return;
      }
    }

    if (nuevoEstado === 'FINALIZADA') {
      const confirmar = window.confirm(
        `¿Estás seguro de marcar la solicitud ${id} como FINALIZADA?`
      );
      if (!confirmar) return;
    }

    setAvisoValidacion(null);
    setErrorGlobal(null);
    try {
      const actualizadas = await actualizarEstadoSolicitud(id, nuevoEstado);
      setSolicitudes(Array.isArray(actualizadas) ? [...actualizadas] : []);
    } catch (err) {
      const mensaje =
        err instanceof Error ? err.message : 'Error al cambiar estado';
      setErrorGlobal(mensaje);
    }
  };

  const cambiarAgenda = async (
    id: string,
    cambios: {
      fechaVisita?: string;
      horaVisita?: string;
      notaAgenda?: string;
    }
  ) => {
    setAvisoValidacion(null);
    setErrorGlobal(null);
    try {
      const actualizadas = await actualizarAgendaSolicitud(id, {
        ...cambios,
        bloqueVisita: 'SIN_DEFINIR',
      });
      setSolicitudes(Array.isArray(actualizadas) ? [...actualizadas] : []);
    } catch (err) {
      const mensaje =
        err instanceof Error ? err.message : 'Error al actualizar agenda';
      setErrorGlobal(mensaje);
    }
  };

  const manejarCambioFechaVisita = async (id: string, nuevaFecha: string) => {
    if (!nuevaFecha) {
      await cambiarAgenda(id, { fechaVisita: '', horaVisita: '' });
      return;
    }

    if (hoyISO && nuevaFecha < hoyISO) {
      window.alert(
        'No puedes agendar una visita en una fecha pasada. Selecciona hoy o una fecha futura.'
      );
      return;
    }

    await cambiarAgenda(id, { fechaVisita: nuevaFecha });
  };

  const borrarSolicitud = async (id: string) => {
    const confirmar = window.confirm(
      `¿Estás seguro de que deseas eliminar permanentemente la solicitud ${id}?`
    );
    if (!confirmar) return;

    setErrorGlobal(null);
    try {
      const actualizadas = await eliminarSolicitud(id);
      setSolicitudes(Array.isArray(actualizadas) ? [...actualizadas] : []);
      if (ticketSeleccionadoId === id) {
        setTicketSeleccionadoId(null);
      }
    } catch (err) {
      const mensaje =
        err instanceof Error ? err.message : 'Error al eliminar solicitud';
      setErrorGlobal(mensaje);
    }
  };

  const borrarTrabajador = async (id: string, nombre: string) => {
    const confirmar = window.confirm(
      `¿Estás seguro de eliminar al trabajador ${nombre}? Esta acción no se puede deshacer.`
    );
    if (!confirmar) return;

    setErrorGlobal(null);
    try {
      const actualizados = await eliminarTrabajador(id);
      setTrabajadores(Array.isArray(actualizados) ? [...actualizados] : []);
      window.alert('Trabajador eliminado con éxito.');
    } catch (err) {
      const mensaje =
        err instanceof Error ? err.message : 'Error al eliminar trabajador';
      setErrorGlobal(mensaje);
    }
  };

  const asignarTrabajador = async (
    solicitudId: string,
    nombreTrabajador: string
  ) => {
    setAvisoValidacion(null);
    setErrorGlobal(null);
    try {
      const actualizadas = await asignarTrabajadorASolicitud(
        solicitudId,
        nombreTrabajador
      );
      setSolicitudes(Array.isArray(actualizadas) ? [...actualizadas] : []);
    } catch (err) {
      const mensaje =
        err instanceof Error ? err.message : 'Error al asignar trabajador';
      setErrorGlobal(mensaje);
    }
  };

  const handleCrearTrabajador = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!nombreT.trim() || !telefonoT.trim()) return;

    setErrorGlobal(null);
    try {
      const listaActualizada = await guardarTrabajador({
        nombre: nombreT.trim(),
        telefono: telefonoT.trim(),
        especialidades: [especialidadesT],
        estado: 'DISPONIBLE',
      });
      setNombreT('');
      setTelefonoT('+569');
      setTrabajadores(
        Array.isArray(listaActualizada) ? [...listaActualizada] : []
      );
      window.alert('¡Trabajador registrado con éxito!');
    } catch (err) {
      const mensaje =
        err instanceof Error ? err.message : 'Error al registrar trabajador';
      setErrorGlobal(mensaje);
    }
  };

  const handleCambioEstadoTrabajador = async (
    id: string,
    nuevoEstado: EstadoTrabajador
  ) => {
    setErrorGlobal(null);
    try {
      const listaActualizada = await actualizarEstadoTrabajador(id, nuevoEstado);
      setTrabajadores(
        Array.isArray(listaActualizada) ? [...listaActualizada] : []
      );
    } catch (err) {
      const mensaje =
        err instanceof Error
          ? err.message
          : 'Error al cambiar estado del trabajador';
      setErrorGlobal(mensaje);
    }
  };

  const solicitudesFiltradas = useMemo(() => {
    const listaSegura = Array.isArray(solicitudes) ? solicitudes : [];
    const q = busqueda.trim().toLowerCase();
    return listaSegura.filter((s) => {
      if (!q) return true;
      const texto = [
        s.id,
        s.cliente,
        s.telefono,
        s.comuna,
        s.sector,
        s.categoria,
        s.servicio,
        s.trabajadorAsignado,
        s.descripcion,
        s.notaAgenda,
      ]
        .filter(Boolean)
        .join(' ')
        .toLowerCase();
      return texto.includes(q);
    });
  }, [solicitudes, busqueda]);

  const proximasVisitas = useMemo(() => {
    return solicitudesFiltradas
      .filter((s) => s.estado !== 'FINALIZADA' && tieneHorarioDefinido(s))
      .sort((a, b) => {
        const claveA = `${a.fechaVisita || '9999-12-31'} ${
          a.horaVisita || '99:99'
        }`;
        const claveB = `${b.fechaVisita || '9999-12-31'} ${
          b.horaVisita || '99:99'
        }`;
        return claveA.localeCompare(claveB);
      });
  }, [solicitudesFiltradas]);

  const gruposFlujo = useMemo(() => {
    const porHacer = solicitudesFiltradas.filter(
      (s) => clasificarFlujo(s) === 'POR_HACER'
    );
    const enCurso = solicitudesFiltradas.filter(
      (s) => clasificarFlujo(s) === 'EN_CURSO'
    );
    const hecho = solicitudesFiltradas.filter(
      (s) => clasificarFlujo(s) === 'HECHO'
    );
    return { porHacer, enCurso, hecho };
  }, [solicitudesFiltradas]);

  if (status === 'loading') {
    return (
      <div className="min-h-screen bg-gray-900 flex items-center justify-center text-white font-bold">
        Verificando sesión...
      </div>
    );
  }

  if (!session) {
    return (
      <div className="min-h-screen bg-gray-900 flex items-center justify-center p-4 font-sans text-gray-900">
        <div className="bg-white p-8 sm:p-10 rounded-3xl shadow-2xl border border-gray-200 max-w-md w-full space-y-6 text-center">
          <div className="w-16 h-16 bg-indigo-50 text-indigo-600 rounded-2xl flex items-center justify-center mx-auto shadow-inner">
            <Lock size={30} />
          </div>

          <div className="space-y-2">
            <h1 className="text-2xl font-black text-gray-900">
              Panel de Administración
            </h1>
            <p className="text-xs text-gray-500 font-medium leading-relaxed">
              Inicia sesión con tu cuenta de Google autorizada para acceder a
              INCORP ESTUDIO.
            </p>
          </div>

          <button
            type="button"
            onClick={() => signIn('google')}
            className="w-full bg-white hover:bg-gray-50 text-gray-800 font-bold p-4 rounded-2xl transition border border-gray-300 shadow-md text-sm flex items-center justify-center gap-3"
          >
            <svg className="w-5 h-5" viewBox="0 0 24 24">
              <path
                fill="#4285F4"
                d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
              />
              <path
                fill="#34A853"
                d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
              />
              <path
                fill="#FBBC05"
                d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
              />
              <path
                fill="#EA4335"
                d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
              />
            </svg>
            Iniciar sesión con Google
          </button>

          <div className="pt-2 border-t border-gray-100">
            <Link
              href="/"
              className="text-xs font-bold text-indigo-600 hover:underline inline-flex items-center gap-1"
            >
              <ArrowLeft size={14} /> Volver a la página principal
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const renderFilaHorizontal = (sol: Solicitud) => {
    const etapa = clasificarFlujo(sol);
    const coords = extraerCoordenadas(sol.maps);
    const urlMaps = obtenerUrlMapsValida(sol, coords);
    const tieneHorario = tieneHorarioDefinido(sol);
    const tieneMaestro = tieneTrabajadorAsignado(sol);

    return (
      <div
        key={sol.id}
        onClick={() => setTicketSeleccionadoId(sol.id)}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            setTicketSeleccionadoId(sol.id);
          }
        }}
        className="w-full bg-white hover:bg-indigo-50/30 rounded-2xl p-4 border border-gray-200 hover:border-indigo-300 shadow-2xs transition cursor-pointer flex flex-col xl:flex-row xl:items-center justify-between gap-3"
      >
        <div className="space-y-1.5 min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-mono font-black text-indigo-600 text-sm shrink-0">
              {sol.id}
            </span>
            <span
              className={`px-2.5 py-0.5 rounded-full text-[10px] font-extrabold border shrink-0 ${badgeEstadoClase(
                sol.estado
              )}`}
            >
              {sol.estado}
            </span>
            <span className="text-xs font-extrabold text-slate-900 truncate">
              {sol.servicio || sol.categoria}
            </span>
            <span className="text-[10px] font-bold uppercase text-slate-500 bg-slate-100 px-2 py-0.5 rounded-md shrink-0">
              {sol.categoria}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-600">
            <span className="font-bold text-slate-800">{sol.cliente}</span>
            <span className="font-mono text-[11px]">{sol.telefono}</span>
            <span className="inline-flex items-center gap-1">
              <MapPin size={12} className="text-red-500 shrink-0" />
              {sol.comuna}
              {sol.sector && sol.sector !== sol.comuna
                ? ` · ${sol.sector}`
                : ''}
            </span>
            <a
              href={urlMaps}
              target="_blank"
              rel="noopener noreferrer"
              onClick={(e) => e.stopPropagation()}
              className="inline-flex items-center gap-1 font-bold text-indigo-600 hover:underline shrink-0"
            >
              Maps <ExternalLink size={11} />
            </a>
          </div>

          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[11px] text-slate-600">
            <span>
              Maestro:{' '}
              <strong
                className={tieneMaestro ? 'text-slate-900' : 'text-amber-700'}
              >
                {sol.trabajadorAsignado || 'Sin asignar'}
              </strong>
            </span>
            <span>
              Horario:{' '}
              <strong
                className={tieneHorario ? 'text-indigo-700' : 'text-amber-700'}
              >
                {tieneHorario ? formatearCitaAgenda(sol) : 'Sin definir'}
              </strong>
            </span>
            {sol.notaAgenda && (
              <span className="text-slate-700 bg-amber-50 border border-amber-200/80 px-2 py-0.5 rounded-md truncate max-w-md">
                Nota: {sol.notaAgenda}
              </span>
            )}
          </div>
        </div>

        <div
          className="flex flex-wrap items-center justify-between xl:justify-end gap-2 shrink-0 pt-2 xl:pt-0 border-t xl:border-t-0 border-gray-100"
          onClick={(e) => e.stopPropagation()}
        >
          {etapa === 'POR_HACER' && (
            <button
              type="button"
              onClick={() => cambiarEstadoSolicitud(sol.id, 'EN PROCESO', sol)}
              className="text-xs font-bold bg-blue-50 hover:bg-blue-100 text-blue-700 border border-blue-200 px-3 py-1.5 rounded-xl transition whitespace-nowrap"
            >
              Pasar a En curso
            </button>
          )}

          {etapa === 'EN_CURSO' && (
            <button
              type="button"
              onClick={() => cambiarEstadoSolicitud(sol.id, 'FINALIZADA', sol)}
              className="text-xs font-bold bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border border-emerald-200 px-3 py-1.5 rounded-xl transition whitespace-nowrap"
            >
              Marcar hecho
            </button>
          )}

          {etapa === 'HECHO' && (
            <button
              type="button"
              onClick={() => cambiarEstadoSolicitud(sol.id, 'EN PROCESO', sol)}
              className="text-xs font-bold bg-slate-100 hover:bg-slate-200 text-slate-700 px-3 py-1.5 rounded-xl transition whitespace-nowrap"
            >
              Reabrir
            </button>
          )}

          <a
            href={`https://wa.me/${sol.telefono.replace(
              /\D/g,
              ''
            )}?text=${encodeURIComponent(
              `¡Hola ${sol.cliente}! Te escribimos de INCORP ESTUDIO respecto a tu solicitud *${
                sol.id
              }* de *${sol.servicio || sol.categoria}*. ` +
                (tieneMaestro
                  ? `Maestro asignado: *${sol.trabajadorAsignado}*. `
                  : '') +
                (tieneHorario
                  ? `Horario considerado: *${formatearCitaAgenda(sol)}*. `
                  : '') +
                `Nos contactamos a la brevedad.`
            )}`}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 text-xs bg-emerald-600 hover:bg-emerald-700 text-white px-3 py-1.5 rounded-xl font-bold transition whitespace-nowrap"
          >
            <Phone size={12} /> WhatsApp
          </a>

          <button
            type="button"
            onClick={() => setTicketSeleccionadoId(sol.id)}
            className="inline-flex items-center gap-1 text-xs font-bold text-indigo-700 bg-indigo-50 hover:bg-indigo-100 border border-indigo-200 px-3 py-1.5 rounded-xl transition whitespace-nowrap"
          >
            Ver detalle <ChevronRight size={14} />
          </button>
        </div>
      </div>
    );
  };

  const renderModalDetalle = (sol: Solicitud) => {
    const coords = extraerCoordenadas(sol.maps);
    const urlMaps = obtenerUrlMapsValida(sol, coords);
    const lineasDescripcion = formatearDescripcion(sol.descripcion);
    const tieneHorario = tieneHorarioDefinido(sol);

    return (
      <div className="bg-white rounded-3xl border border-gray-200 p-5 sm:p-7 space-y-5 shadow-2xl max-h-[90vh] overflow-y-auto">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 border-b border-gray-100 pb-4">
          <div className="flex flex-wrap items-center gap-2 min-w-0">
            <span className="font-mono font-black text-indigo-600 text-lg sm:text-xl shrink-0">
              {sol.id}
            </span>
            <span
              className={`px-3 py-1 rounded-full text-xs font-extrabold border shrink-0 ${badgeEstadoClase(
                sol.estado
              )}`}
            >
              {sol.estado}
            </span>
            <span className="px-2.5 py-1 rounded-lg bg-slate-100 text-slate-700 text-[11px] font-extrabold uppercase shrink-0">
              {sol.categoria}
            </span>
            <span className="px-2.5 py-1 rounded-lg bg-sky-50 text-[#155E92] border border-sky-200 text-xs font-bold">
              {sol.servicio || sol.categoria}
            </span>
          </div>

          <div className="flex flex-wrap items-center justify-between lg:justify-end gap-2.5 shrink-0">
            <select
              value={sol.estado}
              onChange={(e) =>
                cambiarEstadoSolicitud(
                  sol.id,
                  e.target.value as EstadoSolicitud,
                  sol
                )
              }
              className="p-2 border border-gray-300 rounded-xl text-xs font-bold bg-white text-gray-900 outline-none"
            >
              {ESTADOS_TICKET.map((st) => (
                <option key={st} value={st}>
                  {st}
                </option>
              ))}
            </select>

            {tieneHorario && (
              <span className="inline-flex items-center gap-1 text-xs font-bold bg-indigo-50 text-indigo-700 px-2.5 py-1 rounded-lg border border-indigo-100 whitespace-nowrap">
                <Clock size={12} className="shrink-0" />{' '}
                {formatearCitaAgenda(sol)}
              </span>
            )}
            <span className="text-xs text-gray-500 font-bold whitespace-nowrap">
              {sol.fecha}
            </span>
            <button
              type="button"
              onClick={() => borrarSolicitud(sol.id)}
              className="bg-red-50 hover:bg-red-100 text-red-600 p-2 rounded-xl transition border border-red-200 shrink-0"
              title="Eliminar Solicitud"
            >
              <Trash2 size={15} />
            </button>
            <button
              type="button"
              onClick={() => setTicketSeleccionadoId(null)}
              className="inline-flex items-center gap-1 bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold px-3 py-2 rounded-xl transition shrink-0"
            >
              <X size={14} /> Cerrar
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 sm:gap-5 text-sm">
          <div className="space-y-3 bg-gray-50 p-4 rounded-2xl border border-gray-200 flex flex-col justify-between min-w-0">
            <div className="space-y-2.5">
              <div>
                <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider block">
                  Cliente solicitante
                </span>
                <p className="font-bold text-gray-900 text-base break-words">
                  {sol.cliente}
                </p>
                <p className="text-gray-700 flex items-center gap-1.5 text-xs font-mono mt-0.5 font-bold">
                  <Phone size={13} className="text-indigo-600 shrink-0" />{' '}
                  {sol.telefono}
                </p>
              </div>

              {sol.paraOtraPersona && (
                <div className="p-2.5 rounded-xl bg-amber-50 border border-amber-200 space-y-0.5">
                  <span className="text-[10px] font-extrabold text-amber-800 uppercase flex items-center gap-1">
                    <UsersRound size={12} className="shrink-0" /> Para otra
                    persona
                  </span>
                  <p className="text-xs font-bold text-slate-900 break-words">
                    {sol.beneficiarioNombre || 'Beneficiario indicado'}
                  </p>
                  {sol.beneficiarioTelefono && (
                    <p className="text-xs font-mono text-slate-700">
                      {sol.beneficiarioTelefono}
                    </p>
                  )}
                </div>
              )}
            </div>

            <a
              href={`https://wa.me/${sol.telefono.replace(
                /\D/g,
                ''
              )}?text=${encodeURIComponent(
                `¡Hola ${sol.cliente}! Te escribimos de INCORP ESTUDIO respecto a tu solicitud *${
                  sol.id
                }* de *${sol.servicio || sol.categoria}* (${sol.categoria}). ` +
                  (sol.trabajadorAsignado !== 'Sin asignar'
                    ? `El maestro asignado es *${sol.trabajadorAsignado}*. `
                    : `Estamos revisando los detalles de tu caso. `) +
                  (tieneHorario
                    ? `Tenemos considerada la visita para *${formatearCitaAgenda(
                        sol
                      )}*. `
                    : '') +
                  `Nos contactamos a la brevedad para coordinar.`
              )}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 text-xs bg-emerald-600 text-white px-4 py-2.5 rounded-xl font-bold hover:bg-emerald-700 transition shadow-sm w-full justify-center"
            >
              <Phone size={14} className="shrink-0" /> WhatsApp con Estado
            </a>
          </div>

          <div className="space-y-3 bg-gray-50 p-4 rounded-2xl border border-gray-200 min-w-0">
            <div>
              <span className="text-xs font-extrabold text-indigo-600 uppercase tracking-wide block mb-1">
                {sol.servicio || sol.categoria}
              </span>
              <div className="text-gray-800 text-xs leading-relaxed bg-white p-3 rounded-xl border border-gray-200 font-medium space-y-1 break-words">
                {lineasDescripcion.length > 0 ? (
                  lineasDescripcion.map((linea, i) => <p key={i}>{linea}</p>)
                ) : (
                  <p>{sol.descripcion}</p>
                )}
              </div>
            </div>

            {sol.foto && (
              <div>
                <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider block mb-1 flex items-center gap-1">
                  <ImageIcon size={12} /> Evidencia Fotográfica:
                </span>
                <a
                  href={sol.foto}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="block"
                >
                  <img
                    src={sol.foto}
                    alt="Evidencia"
                    className="w-full h-24 object-cover rounded-xl border border-gray-300 hover:opacity-90 transition shadow-sm"
                  />
                </a>
              </div>
            )}

            <div>
              <label className="text-[10px] font-bold text-gray-400 uppercase tracking-wider block mb-1">
                Técnico Asignado:
              </label>
              <select
                value={sol.trabajadorAsignado}
                onChange={(e) => asignarTrabajador(sol.id, e.target.value)}
                className="w-full p-2.5 border border-gray-300 rounded-xl text-xs font-bold bg-white text-gray-900 shadow-sm outline-none"
              >
                <option value="Sin asignar">⚠️ Sin asignar</option>
                {trabajadores.map((t) => (
                  <option key={t.id} value={t.nombre}>
                    {t.nombre} (
                    {Array.isArray(t.especialidades)
                      ? t.especialidades.join(', ')
                      : ''}
                    )
                  </option>
                ))}
              </select>
            </div>

            <div className="pt-2.5 border-t border-gray-200 space-y-2">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[10px] font-extrabold text-slate-600 uppercase tracking-wider">
                  Horario de Visita
                </span>
                {tieneHorario && (
                  <button
                    type="button"
                    onClick={() =>
                      cambiarAgenda(sol.id, {
                        fechaVisita: '',
                        horaVisita: '',
                      })
                    }
                    className="text-[10px] font-bold text-red-600 hover:underline whitespace-nowrap shrink-0"
                  >
                    Limpiar horario
                  </button>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                <div className="min-w-0">
                  <label className="block text-[10px] font-semibold text-slate-500 mb-0.5">
                    Fecha{hoyISO ? ` (desde ${hoyISO})` : ''}
                  </label>
                  <input
                    type="date"
                    min={hoyISO || undefined}
                    value={sol.fechaVisita || ''}
                    onChange={(e) =>
                      manejarCambioFechaVisita(sol.id, e.target.value)
                    }
                    className="w-full min-w-0 p-2 border border-gray-300 rounded-xl text-xs bg-white text-gray-900 outline-none"
                  />
                </div>

                <div className="min-w-0">
                  <label className="block text-[10px] font-semibold text-slate-500 mb-0.5">
                    Hora (24 hrs)
                  </label>
                  <input
                    type="time"
                    value={sol.horaVisita || ''}
                    onChange={(e) =>
                      cambiarAgenda(sol.id, { horaVisita: e.target.value })
                    }
                    className="w-full min-w-0 p-2 border border-gray-300 rounded-xl text-xs bg-white text-gray-900 outline-none"
                  />
                </div>
              </div>

              <input
                type="text"
                value={sol.notaAgenda || ''}
                onChange={(e) =>
                  cambiarAgenda(sol.id, { notaAgenda: e.target.value })
                }
                placeholder="Nota de visita (ej: confirmar llegada, llevar materiales...)"
                className="w-full p-2 border border-gray-300 rounded-xl text-xs bg-white text-gray-900 outline-none"
              />
            </div>
          </div>

          <div className="space-y-2.5 bg-gray-50 p-4 rounded-2xl border border-gray-200 flex flex-col justify-between min-w-0">
            <div className="space-y-2">
              <div>
                <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider block">
                  Ubicación
                </span>
                <p className="text-gray-900 flex items-center gap-1.5 text-xs font-bold mt-0.5">
                  <MapPin size={14} className="text-red-500 shrink-0" />
                  <span className="break-words">
                    {sol.comuna}
                    {sol.sector && sol.sector !== sol.comuna
                      ? ` · ${sol.sector}`
                      : ''}
                  </span>
                </p>
              </div>

              {coords && (
                <div className="h-44 rounded-xl overflow-hidden border border-gray-300">
                  <MapContainer
                    center={coords}
                    zoom={14}
                    style={{ height: '100%', width: '100%' }}
                    scrollWheelZoom={false}
                  >
                    <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
                    <Marker position={coords} />
                  </MapContainer>
                </div>
              )}
            </div>

            <a
              href={urlMaps}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-1.5 text-xs bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2.5 rounded-xl font-bold transition w-full"
            >
              Abrir en Google Maps <ExternalLink size={13} />
            </a>
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-slate-100 text-gray-900 font-sans">
      <header className="bg-slate-900 text-white sticky top-0 z-30 border-b border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <Link
              href="/"
              className="inline-flex items-center gap-1 text-xs font-bold text-slate-300 hover:text-white shrink-0"
            >
              <ArrowLeft size={14} /> Inicio
            </Link>
            <span className="font-black tracking-tight text-sm sm:text-base truncate">
              INCORP <span className="text-indigo-400">ESTUDIO · ADMIN</span>
            </span>
            {session?.user?.email && (
              <span className="hidden md:inline-block text-[11px] text-slate-400 font-mono truncate">
                {session.user.email}
              </span>
            )}
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => recargarDatos(true)}
              className="inline-flex items-center gap-1.5 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold px-3 py-2 rounded-xl transition"
            >
              <RefreshCw
                size={13}
                className={cargandoDatos ? 'animate-spin' : ''}
              />
              Actualizar
            </button>

            <button
              type="button"
              onClick={() => signOut()}
              className="inline-flex items-center gap-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-bold px-3 py-2 rounded-xl transition"
            >
              <LogOut size={13} /> Salir
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 py-6 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex flex-wrap bg-white p-1 rounded-2xl border border-gray-200 shadow-2xs w-fit gap-1">
            <button
              type="button"
              onClick={() => setPestanaActiva('agenda')}
              className={`px-4 py-2 rounded-xl text-xs font-extrabold flex items-center gap-2 transition cursor-pointer ${
                pestanaActiva === 'agenda'
                  ? 'bg-indigo-600 text-white shadow-xs'
                  : 'text-gray-700 hover:bg-gray-50'
              }`}
            >
              <CalendarDays size={15} /> Agenda y Tickets ({solicitudes.length})
            </button>

            <button
              type="button"
              onClick={() => setPestanaActiva('trabajadores')}
              className={`px-4 py-2 rounded-xl text-xs font-extrabold flex items-center gap-2 transition cursor-pointer ${
                pestanaActiva === 'trabajadores'
                  ? 'bg-indigo-600 text-white shadow-xs'
                  : 'text-gray-700 hover:bg-gray-50'
              }`}
            >
              <Users size={15} /> Trabajadores ({trabajadores.length})
            </button>

            <button
              type="button"
              onClick={() => setPestanaActiva('soporte')}
              className={`px-4 py-2 rounded-xl text-xs font-extrabold flex items-center gap-2 transition cursor-pointer ${
                pestanaActiva === 'soporte'
                  ? 'bg-[#155E92] text-white shadow-xs'
                  : 'text-gray-700 hover:bg-gray-50'
              }`}
            >
              <MessageSquareWarning size={15} /> Dudas y Bugs ({cantidadSoporte})
            </button>
          </div>

          {pestanaActiva === 'agenda' && (
            <div className="relative w-full sm:w-80">
              <Search
                size={15}
                className="text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2"
              />
              <input
                type="text"
                value={busqueda}
                onChange={(e) => setBusqueda(e.target.value)}
                placeholder="Buscar ID, cliente, comuna, servicio..."
                className="w-full pl-9 pr-3.5 py-2.5 rounded-2xl border border-gray-300 bg-white text-xs font-medium text-gray-900 outline-none focus:border-indigo-600"
              />
            </div>
          )}
        </div>

        {errorGlobal && (
          <div className="bg-red-50 border border-red-300 text-red-900 px-4 py-3 rounded-2xl text-xs font-bold flex items-center justify-between gap-2">
            <span>⚠️ Error de base de datos: {errorGlobal}</span>
            <button
              type="button"
              onClick={() => setErrorGlobal(null)}
              className="text-red-800 hover:text-red-950"
            >
              <X size={14} />
            </button>
          </div>
        )}

        {avisoValidacion && (
          <div className="bg-amber-50 border border-amber-300 text-amber-900 px-4 py-3 rounded-2xl text-xs font-bold flex items-center justify-between gap-2">
            <span>{avisoValidacion}</span>
            <button
              type="button"
              onClick={() => setAvisoValidacion(null)}
              className="text-amber-800 hover:text-amber-950"
            >
              <X size={14} />
            </button>
          </div>
        )}

        {pestanaActiva === 'agenda' && (
          <>
            <section className="bg-white rounded-3xl border border-gray-200 p-4 sm:p-5 shadow-2xs space-y-3">
              <button
                type="button"
                onClick={() => setMostrarProximasVisitas((v) => !v)}
                className="w-full flex items-center justify-between text-left"
              >
                <span className="text-sm font-black text-gray-900 flex items-center gap-2">
                  <Radio size={16} className="text-indigo-600" /> Próximas
                  visitas agendadas ({proximasVisitas.length})
                </span>
                {mostrarProximasVisitas ? (
                  <ChevronUp size={18} className="text-gray-500" />
                ) : (
                  <ChevronDown size={18} className="text-gray-500" />
                )}
              </button>

              {mostrarProximasVisitas && (
                <div className="pt-2">
                  {proximasVisitas.length === 0 ? (
                    <p className="text-xs text-gray-500 py-2">
                      No hay visitas pendientes con fecha u hora definida.
                    </p>
                  ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                      {proximasVisitas.map((v) => (
                        <div
                          key={v.id}
                          onClick={() => setTicketSeleccionadoId(v.id)}
                          className="p-3.5 rounded-2xl border border-indigo-100 bg-indigo-50/40 hover:bg-indigo-50 cursor-pointer transition space-y-1"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="font-mono font-black text-xs text-indigo-700">
                              {v.id}
                            </span>
                            <span className="text-[11px] font-bold text-indigo-900 bg-white px-2 py-0.5 rounded-md border border-indigo-200">
                              {formatearCitaAgenda(v)}
                            </span>
                          </div>
                          <p className="text-xs font-extrabold text-gray-900 truncate">
                            {v.servicio || v.categoria} · {v.cliente}
                          </p>
                          <p className="text-[11px] text-gray-600 truncate">
                            {v.comuna} · Maestro:{' '}
                            {v.trabajadorAsignado || 'Sin asignar'}
                          </p>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </section>

            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => setFiltroFlujo('TODOS')}
                className={`px-3.5 py-2 rounded-xl text-xs font-bold border transition ${
                  filtroFlujo === 'TODOS'
                    ? 'bg-gray-900 text-white border-gray-900'
                    : 'bg-white text-gray-700 border-gray-300 hover:bg-gray-50'
                }`}
              >
                Todos ({solicitudesFiltradas.length})
              </button>
              <button
                type="button"
                onClick={() => setFiltroFlujo('POR_HACER')}
                className={`px-3.5 py-2 rounded-xl text-xs font-bold border transition inline-flex items-center gap-1.5 ${
                  filtroFlujo === 'POR_HACER'
                    ? 'bg-amber-600 text-white border-amber-600'
                    : 'bg-white text-gray-700 border-gray-300 hover:bg-gray-50'
                }`}
              >
                <ListTodo size={14} /> Por hacer ({gruposFlujo.porHacer.length})
              </button>
              <button
                type="button"
                onClick={() => setFiltroFlujo('EN_CURSO')}
                className={`px-3.5 py-2 rounded-xl text-xs font-bold border transition inline-flex items-center gap-1.5 ${
                  filtroFlujo === 'EN_CURSO'
                    ? 'bg-blue-600 text-white border-blue-600'
                    : 'bg-white text-gray-700 border-gray-300 hover:bg-gray-50'
                }`}
              >
                <PlayCircle size={14} /> En curso ({gruposFlujo.enCurso.length})
              </button>
              <button
                type="button"
                onClick={() => setFiltroFlujo('HECHO')}
                className={`px-3.5 py-2 rounded-xl text-xs font-bold border transition inline-flex items-center gap-1.5 ${
                  filtroFlujo === 'HECHO'
                    ? 'bg-emerald-600 text-white border-emerald-600'
                    : 'bg-white text-gray-700 border-gray-300 hover:bg-gray-50'
                }`}
              >
                <CheckCircle2 size={14} /> Hecho ({gruposFlujo.hecho.length})
              </button>
            </div>

            {cargandoDatos && solicitudes.length === 0 ? (
              <div className="bg-white rounded-3xl border border-gray-200 p-10 text-center text-xs font-bold text-gray-500">
                Cargando solicitudes desde Supabase...
              </div>
            ) : (
              <div className="space-y-6">
                {(filtroFlujo === 'TODOS' || filtroFlujo === 'POR_HACER') && (
                  <section className="space-y-3">
                    <h2 className="text-sm font-black uppercase tracking-wider text-amber-800 flex items-center gap-2">
                      <ListTodo size={16} /> Por hacer (
                      {gruposFlujo.porHacer.length})
                    </h2>
                    {gruposFlujo.porHacer.length === 0 ? (
                      <div className="bg-white rounded-2xl border border-gray-200 p-6 text-xs text-gray-500">
                        No hay tickets en Por hacer.
                      </div>
                    ) : (
                      <div className="space-y-2.5">
                        {gruposFlujo.porHacer.map(renderFilaHorizontal)}
                      </div>
                    )}
                  </section>
                )}

                {(filtroFlujo === 'TODOS' || filtroFlujo === 'EN_CURSO') && (
                  <section className="space-y-3">
                    <h2 className="text-sm font-black uppercase tracking-wider text-blue-800 flex items-center gap-2">
                      <PlayCircle size={16} /> En curso (
                      {gruposFlujo.enCurso.length})
                    </h2>
                    {gruposFlujo.enCurso.length === 0 ? (
                      <div className="bg-white rounded-2xl border border-gray-200 p-6 text-xs text-gray-500">
                        No hay tickets en En curso.
                      </div>
                    ) : (
                      <div className="space-y-2.5">
                        {gruposFlujo.enCurso.map(renderFilaHorizontal)}
                      </div>
                    )}
                  </section>
                )}

                {(filtroFlujo === 'TODOS' || filtroFlujo === 'HECHO') && (
                  <section className="space-y-3">
                    <button
                      type="button"
                      onClick={() => setMostrarHecho((v) => !v)}
                      className="text-sm font-black uppercase tracking-wider text-emerald-800 flex items-center gap-2"
                    >
                      <CheckCircle2 size={16} /> Hecho (
                      {gruposFlujo.hecho.length})
                      {mostrarHecho ? (
                        <ChevronUp size={16} />
                      ) : (
                        <ChevronDown size={16} />
                      )}
                    </button>

                    {mostrarHecho &&
                      (gruposFlujo.hecho.length === 0 ? (
                        <div className="bg-white rounded-2xl border border-gray-200 p-6 text-xs text-gray-500">
                          No hay tickets finalizados.
                        </div>
                      ) : (
                        <div className="space-y-2.5">
                          {gruposFlujo.hecho.map(renderFilaHorizontal)}
                        </div>
                      ))}
                  </section>
                )}
              </div>
            )}
          </>
        )}

        {pestanaActiva === 'trabajadores' && (
          <section className="bg-white rounded-3xl border border-gray-200 p-5 sm:p-6 shadow-2xs space-y-6">
            <h1 className="text-lg font-black text-gray-900 flex items-center gap-2">
              <Wrench size={18} className="text-indigo-600" /> Gestión de
              Trabajadores
            </h1>

            <form
              onSubmit={handleCrearTrabajador}
              className="grid grid-cols-1 sm:grid-cols-4 gap-3 bg-gray-50 p-4 rounded-2xl border border-gray-200"
            >
              <input
                type="text"
                required
                value={nombreT}
                onChange={(e) => setNombreT(e.target.value)}
                placeholder="Nombre del trabajador"
                className="p-2.5 rounded-xl border border-gray-300 bg-white text-xs font-medium outline-none"
              />
              <input
                type="text"
                required
                value={telefonoT}
                onChange={(e) => setTelefonoT(e.target.value)}
                placeholder="+56912345678"
                className="p-2.5 rounded-xl border border-gray-300 bg-white text-xs font-mono outline-none"
              />
              <input
                type="text"
                required
                value={especialidadesT}
                onChange={(e) => setEspecialidadesT(e.target.value)}
                placeholder="Especialidad"
                className="p-2.5 rounded-xl border border-gray-300 bg-white text-xs outline-none"
              />
              <button
                type="submit"
                className="inline-flex items-center justify-center gap-1.5 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold px-4 py-2.5 rounded-xl transition"
              >
                <UserPlus size={14} /> Registrar trabajador
              </button>
            </form>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
              {trabajadores.map((t) => (
                <div
                  key={t.id}
                  className="p-4 rounded-2xl border border-gray-200 bg-gray-50/60 flex items-center justify-between gap-3"
                >
                  <div className="min-w-0 space-y-0.5">
                    <p className="text-sm font-black text-gray-900 truncate">
                      {t.nombre}
                    </p>
                    <p className="text-xs font-mono text-gray-600">
                      {t.telefono}
                    </p>
                    <p className="text-[11px] text-gray-500 truncate">
                      {Array.isArray(t.especialidades)
                        ? t.especialidades.join(', ')
                        : ''}
                    </p>
                  </div>

                  <div className="flex items-center gap-1.5 shrink-0">
                    <select
                      value={t.estado}
                      onChange={(e) =>
                        handleCambioEstadoTrabajador(
                          t.id,
                          e.target.value as EstadoTrabajador
                        )
                      }
                      className="p-2 rounded-xl border border-gray-300 bg-white text-[11px] font-bold"
                    >
                      <option value="DISPONIBLE">DISPONIBLE</option>
                      <option value="OCUPADO">OCUPADO</option>
                      <option value="INACTIVO">INACTIVO</option>
                    </select>

                    <button
                      type="button"
                      onClick={() => borrarTrabajador(t.id, t.nombre)}
                      className="p-2 rounded-xl border border-red-200 bg-red-50 text-red-600 hover:bg-red-100"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {pestanaActiva === 'soporte' && <PanelTicketsSoporte />}
      </main>

      {ticketActivo && (
        <div
          className="fixed inset-0 z-50 bg-black/60 backdrop-blur-2xs flex items-center justify-center p-4"
          onClick={() => setTicketSeleccionadoId(null)}
        >
          <div
            className="w-full max-w-5xl"
            onClick={(e) => e.stopPropagation()}
          >
            {renderModalDetalle(ticketActivo)}
          </div>
        </div>
      )}
    </div>
  );
}