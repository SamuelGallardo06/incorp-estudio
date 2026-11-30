import { createClient, SupabaseClient } from '@supabase/supabase-js';

const rawUrl = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim() || '';
const rawKey =
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.trim() ||
  process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY?.trim() ||
  '';

const supabaseUrl =
  rawUrl && !rawUrl.startsWith('http://') && !rawUrl.startsWith('https://')
    ? `https://${rawUrl}.supabase.co`
    : rawUrl;

function esUrlValida(url: string): boolean {
  try {
    const parsed = new URL(url);
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

export const supabase: SupabaseClient | null =
  esUrlValida(supabaseUrl) && rawKey
    ? createClient(supabaseUrl, rawKey)
    : null;

function requireCliente(): SupabaseClient {
  if (!supabase) {
    throw new Error(
      'Configura NEXT_PUBLIC_SUPABASE_URL y NEXT_PUBLIC_SUPABASE_ANON_KEY en .env.local y reinicia el servidor.'
    );
  }
  return supabase;
}

export type EstadoSolicitud =
  | 'NUEVA'
  | 'CONTACTADA'
  | 'ASIGNADA'
  | 'EN PROCESO'
  | 'FINALIZADA';

export type EstadoTrabajador = 'DISPONIBLE' | 'OCUPADO' | 'INACTIVO';

export type BloqueVisita =
  | 'SIN_DEFINIR'
  | 'MANANA'
  | 'TARDE'
  | 'COORD_WHATSAPP';

export interface Solicitud {
  id: string;
  cliente: string;
  telefono: string;
  paraOtraPersona?: boolean;
  beneficiarioNombre?: string;
  beneficiarioTelefono?: string;
  comuna: string;
  sector: string;
  maps: string;
  categoria: string;
  servicio: string;
  descripcion: string;
  foto?: string;
  estado: EstadoSolicitud;
  trabajadorAsignado: string;
  fecha: string;
  fechaVisita?: string;
  horaVisita?: string;
  bloqueVisita?: BloqueVisita;
  notaAgenda?: string;
}

export interface Trabajador {
  id: string;
  nombre: string;
  telefono: string;
  especialidades: string[];
  estado: EstadoTrabajador;
}

export interface NuevaSolicitudInput {
  cliente: string;
  telefono: string;
  paraOtraPersona?: boolean;
  beneficiarioNombre?: string;
  beneficiarioTelefono?: string;
  comuna: string;
  sector?: string;
  maps: string;
  categoria: string;
  servicio?: string;
  descripcion: string;
  foto?: string;
  fechaVisita?: string;
  horaVisita?: string;
  bloqueVisita?: BloqueVisita;
  notaAgenda?: string;
}

export interface NuevoTrabajadorInput {
  nombre: string;
  telefono: string;
  especialidades: string[];
  estado?: EstadoTrabajador;
}

function mapearSolicitudDesdeDB(row: any): Solicitud {
  return {
    id: row.id,
    cliente: row.cliente,
    telefono: row.telefono,
    paraOtraPersona: row.para_otra_persona,
    beneficiarioNombre: row.beneficiario_nombre || undefined,
    beneficiarioTelefono: row.beneficiario_telefono || undefined,
    comuna: row.comuna,
    sector: row.sector,
    maps: row.maps,
    categoria: row.categoria,
    servicio: row.servicio,
    descripcion: row.descripcion,
    foto: row.foto || undefined,
    estado: row.estado as EstadoSolicitud,
    trabajadorAsignado: row.trabajador_asignado,
    fecha: row.fecha,
    fechaVisita: row.fecha_visita || '',
    horaVisita: row.hora_visita || '',
    bloqueVisita: (row.bloque_visita as BloqueVisita) || 'SIN_DEFINIR',
    notaAgenda: row.nota_agenda || '',
  };
}

function mapearTrabajadorDesdeDB(row: any): Trabajador {
  let especialidades: string[] = [];
  if (Array.isArray(row.especialidades)) {
    especialidades = row.especialidades.map(String).filter(Boolean);
  } else if (typeof row.especialidades === 'string' && row.especialidades.trim()) {
    especialidades = row.especialidades
      .split(',')
      .map((s: string) => s.trim())
      .filter(Boolean);
  }

  return {
    id: String(row.id),
    nombre: String(row.nombre || ''),
    telefono: String(row.telefono || ''),
    especialidades,
    estado: (row.estado as EstadoTrabajador) || 'DISPONIBLE',
  };
}

export async function obtenerSolicitudes(): Promise<Solicitud[]> {
  const db = requireCliente();
  const { data, error } = await db
    .from('solicitudes')
    .select('*')
    .order('created_at', { ascending: false });

  if (error) {
    console.error('Error al obtener solicitudes:', error.message, error);
    throw new Error(error.message || 'No se pudieron obtener las solicitudes');
  }

  return (data || []).map(mapearSolicitudDesdeDB);
}

export async function guardarSolicitud(datos: NuevaSolicitudInput): Promise<string> {
  const db = requireCliente();
  const nuevoId = `INC-${Math.floor(1000 + Math.random() * 9000)}`;
  const fechaActual = new Date().toLocaleString('es-CL', {
    day: '2-digit',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
  });

  const { error } = await db.from('solicitudes').insert({
    id: nuevoId,
    cliente: datos.cliente.trim(),
    telefono: datos.telefono.trim(),
    para_otra_persona: Boolean(datos.paraOtraPersona),
    beneficiario_nombre: datos.paraOtraPersona
      ? datos.beneficiarioNombre?.trim() || null
      : null,
    beneficiario_telefono: datos.paraOtraPersona
      ? datos.beneficiarioTelefono?.trim() || null
      : null,
    comuna: datos.comuna,
    sector: datos.sector || datos.comuna,
    maps: datos.maps || 'No especificado',
    categoria: datos.categoria,
    servicio: datos.servicio || datos.categoria,
    descripcion: datos.descripcion.trim(),
    foto: datos.foto || null,
    estado: 'NUEVA',
    trabajador_asignado: 'Sin asignar',
    fecha: fechaActual,
    fecha_visita: datos.fechaVisita || '',
    hora_visita: datos.horaVisita || '',
    bloque_visita: datos.bloqueVisita || 'SIN_DEFINIR',
    nota_agenda: datos.notaAgenda?.trim() || '',
  });

  if (error) {
    console.error('Error al guardar solicitud:', error.message, error);
    throw new Error(error.message || 'No se pudo guardar la solicitud');
  }

  return nuevoId;
}

export async function actualizarEstadoSolicitud(
  id: string,
  nuevoEstado: EstadoSolicitud
): Promise<Solicitud[]> {
  const db = requireCliente();
  const { error } = await db
    .from('solicitudes')
    .update({ estado: nuevoEstado })
    .eq('id', id);

  if (error) {
    console.error('Error al actualizar estado de solicitud:', error.message, error);
    throw new Error(error.message || 'No se pudo actualizar el estado de la solicitud');
  }

  return obtenerSolicitudes();
}

export async function actualizarAgendaSolicitud(
  id: string,
  agenda: {
    fechaVisita?: string;
    horaVisita?: string;
    bloqueVisita?: BloqueVisita;
    notaAgenda?: string;
  }
): Promise<Solicitud[]> {
  const db = requireCliente();
  const { error } = await db
    .from('solicitudes')
    .update({
      fecha_visita: agenda.fechaVisita,
      hora_visita: agenda.horaVisita,
      bloque_visita: agenda.bloqueVisita,
      nota_agenda: agenda.notaAgenda,
    })
    .eq('id', id);

  if (error) {
    console.error('Error al actualizar agenda de solicitud:', error.message, error);
    throw new Error(error.message || 'No se pudo actualizar la agenda de la solicitud');
  }

  return obtenerSolicitudes();
}

export async function asignarTrabajadorASolicitud(
  solicitudId: string,
  nombreTrabajador: string
): Promise<Solicitud[]> {
  const db = requireCliente();
  const tieneTrabajador =
    nombreTrabajador && nombreTrabajador !== 'Sin asignar';

  const { data: actual } = await db
    .from('solicitudes')
    .select('estado')
    .eq('id', solicitudId)
    .single();

  const nuevoEstado =
    tieneTrabajador && actual?.estado === 'NUEVA'
      ? 'ASIGNADA'
      : actual?.estado || 'NUEVA';

  const { error } = await db
    .from('solicitudes')
    .update({
      trabajador_asignado: nombreTrabajador,
      estado: nuevoEstado,
    })
    .eq('id', solicitudId);

  if (error) {
    console.error('Error al asignar trabajador:', error.message, error);
    throw new Error(error.message || 'No se pudo asignar el trabajador');
  }

  return obtenerSolicitudes();
}

export async function eliminarSolicitud(id: string): Promise<Solicitud[]> {
  const db = requireCliente();
  const { error } = await db.from('solicitudes').delete().eq('id', id);

  if (error) {
    console.error('Error al eliminar solicitud:', error.message, error);
    throw new Error(error.message || 'No se pudo eliminar la solicitud');
  }

  return obtenerSolicitudes();
}

export async function obtenerTrabajadores(): Promise<Trabajador[]> {
  const db = requireCliente();
  const { data, error } = await db
    .from('trabajadores')
    .select('*')
    .order('nombre', { ascending: true });

  if (error) {
    console.error('Error al obtener trabajadores:', error.message, error);
    throw new Error(error.message || 'No se pudieron obtener los trabajadores');
  }

  return (data || []).map(mapearTrabajadorDesdeDB);
}

export async function guardarTrabajador(
  datos: NuevoTrabajadorInput
): Promise<Trabajador[]> {
  const db = requireCliente();
  const nuevoId = `TRB-${Date.now().toString().slice(-5)}`;

  const { error } = await db.from('trabajadores').insert({
    id: nuevoId,
    nombre: datos.nombre.trim(),
    telefono: datos.telefono.trim(),
    especialidades: datos.especialidades,
    estado: datos.estado || 'DISPONIBLE',
  });

  if (error) {
    console.error('Error al guardar trabajador:', error.message, error);
    throw new Error(error.message || 'No se pudo guardar el trabajador');
  }

  return obtenerTrabajadores();
}

export async function actualizarEstadoTrabajador(
  id: string,
  nuevoEstado: EstadoTrabajador
): Promise<Trabajador[]> {
  const db = requireCliente();
  const { error } = await db
    .from('trabajadores')
    .update({ estado: nuevoEstado })
    .eq('id', id);

  if (error) {
    console.error('Error al actualizar estado de trabajador:', error.message, error);
    throw new Error(error.message || 'No se pudo actualizar el estado del trabajador');
  }

  return obtenerTrabajadores();
}

export async function eliminarTrabajador(id: string): Promise<Trabajador[]> {
  const db = requireCliente();
  const { error } = await db.from('trabajadores').delete().eq('id', id);

  if (error) {
    console.error('Error al eliminar trabajador:', error.message, error);
    throw new Error(error.message || 'No se pudo eliminar el trabajador');
  }

  return obtenerTrabajadores();
}