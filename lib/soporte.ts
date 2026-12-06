export type TipoTicketSoporte = 'CONSULTA' | 'BUG';
export type EstadoTicketSoporte = 'PENDIENTE' | 'RESUELTO';

export interface TicketSoporte {
  id: string;
  tipo: TipoTicketSoporte;
  estado: EstadoTicketSoporte;
  nombre: string;
  contacto: string;
  mensaje: string;
  ruta: string;
  creadoEn: string;
}

const STORAGE_KEY_SOPORTE = 'incorp_estudio_tickets_soporte_v1';

function generarIdSoporte(tipo: TipoTicketSoporte): string {
  const prefijo = tipo === 'BUG' ? 'BUG' : 'CON';
  const aleatorio = Math.floor(1000 + Math.random() * 9000);
  return `${prefijo}-${aleatorio}`;
}

export function obtenerTicketsSoporte(): TicketSoporte[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY_SOPORTE);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function crearTicketSoporte(datos: {
  tipo: TipoTicketSoporte;
  nombre?: string;
  contacto?: string;
  mensaje: string;
  ruta?: string;
}): TicketSoporte {
  const nuevo: TicketSoporte = {
    id: generarIdSoporte(datos.tipo),
    tipo: datos.tipo,
    estado: 'PENDIENTE',
    nombre: (datos.nombre || '').trim() || 'Visitante',
    contacto: (datos.contacto || '').trim() || 'No especificado',
    mensaje: datos.mensaje.trim(),
    ruta: (datos.ruta || '').trim() || '/',
    creadoEn: new Date().toISOString(),
  };

  const actuales = obtenerTicketsSoporte();
  const actualizados = [nuevo, ...actuales];

  if (typeof window !== 'undefined') {
    window.localStorage.setItem(
      STORAGE_KEY_SOPORTE,
      JSON.stringify(actualizados)
    );
    window.dispatchEvent(new Event('incorp-soporte-actualizado'));
  }

  return nuevo;
}

export function actualizarEstadoTicketSoporte(
  id: string,
  estado: EstadoTicketSoporte
): TicketSoporte[] {
  const actuales = obtenerTicketsSoporte();
  const actualizados = actuales.map((t) =>
    t.id === id ? { ...t, estado } : t
  );

  if (typeof window !== 'undefined') {
    window.localStorage.setItem(
      STORAGE_KEY_SOPORTE,
      JSON.stringify(actualizados)
    );
    window.dispatchEvent(new Event('incorp-soporte-actualizado'));
  }

  return actualizados;
}

export function eliminarTicketSoporte(id: string): TicketSoporte[] {
  const actuales = obtenerTicketsSoporte();
  const actualizados = actuales.filter((t) => t.id !== id);

  if (typeof window !== 'undefined') {
    window.localStorage.setItem(
      STORAGE_KEY_SOPORTE,
      JSON.stringify(actualizados)
    );
    window.dispatchEvent(new Event('incorp-soporte-actualizado'));
  }

  return actualizados;
}