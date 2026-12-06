'use client';

import React, { useEffect, useMemo, useState } from 'react';
import {
  Bug,
  HelpCircle,
  CheckCircle2,
  Trash2,
  RotateCcw,
} from 'lucide-react';
import {
  actualizarEstadoTicketSoporte,
  eliminarTicketSoporte,
  obtenerTicketsSoporte,
  TicketSoporte,
} from '@/lib/soporte';

type FiltroSoporte = 'TODOS' | 'CONSULTA' | 'BUG';

export default function PanelTicketsSoporte() {
  const [tickets, setTickets] = useState<TicketSoporte[]>([]);
  const [filtro, setFiltro] = useState<FiltroSoporte>('TODOS');

  const cargar = () => {
    setTickets(obtenerTicketsSoporte());
  };

  useEffect(() => {
    cargar();
    const onUpdate = () => cargar();
    window.addEventListener('incorp-soporte-actualizado', onUpdate);
    window.addEventListener('storage', onUpdate);
    return () => {
      window.removeEventListener('incorp-soporte-actualizado', onUpdate);
      window.removeEventListener('storage', onUpdate);
    };
  }, []);

  const filtrados = useMemo(() => {
    if (filtro === 'TODOS') return tickets;
    return tickets.filter((t) => t.tipo === filtro);
  }, [tickets, filtro]);

  const totalConsultas = tickets.filter((t) => t.tipo === 'CONSULTA').length;
  const totalBugs = tickets.filter((t) => t.tipo === 'BUG').length;

  return (
    <section className="bg-white rounded-3xl border border-slate-200 p-5 sm:p-6 space-y-5 shadow-2xs">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-4">
        <div>
          <h2 className="text-lg sm:text-xl font-black text-slate-900">
            Tickets de Dudas, Consultas y Bugs
          </h2>
          <p className="text-xs text-slate-500">
            Apartado independiente de las solicitudes de servicio
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setFiltro('TODOS')}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition cursor-pointer ${
              filtro === 'TODOS'
                ? 'bg-[#0B3554] text-white'
                : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
            }`}
          >
            Todos ({tickets.length})
          </button>
          <button
            type="button"
            onClick={() => setFiltro('CONSULTA')}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition cursor-pointer ${
              filtro === 'CONSULTA'
                ? 'bg-[#155E92] text-white'
                : 'bg-sky-50 text-[#155E92] hover:bg-sky-100'
            }`}
          >
            Consultas ({totalConsultas})
          </button>
          <button
            type="button"
            onClick={() => setFiltro('BUG')}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition cursor-pointer ${
              filtro === 'BUG'
                ? 'bg-[#B45309] text-white'
                : 'bg-amber-50 text-[#B45309] hover:bg-amber-100'
            }`}
          >
            Bugs ({totalBugs})
          </button>
        </div>
      </div>

      {filtrados.length === 0 ? (
        <div className="text-center py-8 text-xs sm:text-sm text-slate-500 font-medium">
          No hay tickets registrados en este apartado.
        </div>
      ) : (
        <div className="space-y-3">
          {filtrados.map((ticket) => {
            const esBug = ticket.tipo === 'BUG';
            const resuelto = ticket.estado === 'RESUELTO';

            return (
              <div
                key={ticket.id}
                className={`rounded-2xl border p-4 transition flex flex-col md:flex-row md:items-center justify-between gap-4 ${
                  resuelto
                    ? 'bg-slate-50/70 border-slate-200 opacity-80'
                    : 'bg-white border-slate-200'
                }`}
              >
                <div className="space-y-1.5 min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono text-xs font-black text-slate-900">
                      {ticket.id}
                    </span>

                    <span
                      className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-extrabold ${
                        esBug
                          ? 'bg-amber-100 text-amber-900'
                          : 'bg-sky-100 text-sky-900'
                      }`}
                    >
                      {esBug ? <Bug size={12} /> : <HelpCircle size={12} />}
                      {esBug ? 'Bug de página' : 'Duda / Consulta'}
                    </span>

                    <span
                      className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold ${
                        resuelto
                          ? 'bg-emerald-100 text-emerald-800'
                          : 'bg-slate-100 text-slate-700'
                      }`}
                    >
                      {ticket.estado}
                    </span>

                    <span className="text-[11px] text-slate-400 font-mono">
                      Ruta: {ticket.ruta}
                    </span>
                  </div>

                  <p className="text-xs sm:text-sm font-semibold text-slate-800">
                    {ticket.mensaje}
                  </p>

                  <p className="text-[11px] text-slate-500">
                    De: <strong className="text-slate-700">{ticket.nombre}</strong>{' '}
                    • Contacto:{' '}
                    <strong className="text-slate-700">{ticket.contacto}</strong>{' '}
                    •{' '}
                    {new Date(ticket.creadoEn).toLocaleString('es-CL', {
                      dateStyle: 'short',
                      timeStyle: 'short',
                    })}
                  </p>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() =>
                      setTickets(
                        actualizarEstadoTicketSoporte(
                          ticket.id,
                          resuelto ? 'PENDIENTE' : 'RESUELTO'
                        )
                      )
                    }
                    className={`inline-flex items-center gap-1 px-3 py-2 rounded-xl text-xs font-bold transition cursor-pointer ${
                      resuelto
                        ? 'bg-slate-200 text-slate-800 hover:bg-slate-300'
                        : 'bg-emerald-600 text-white hover:bg-emerald-700'
                    }`}
                  >
                    {resuelto ? (
                      <>
                        <RotateCcw size={13} /> Reabrir
                      </>
                    ) : (
                      <>
                        <CheckCircle2 size={13} /> Resolver
                      </>
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={() =>
                      setTickets(eliminarTicketSoporte(ticket.id))
                    }
                    aria-label="Eliminar ticket"
                    className="p-2 rounded-xl border border-slate-200 text-slate-500 hover:text-red-600 hover:bg-red-50 transition cursor-pointer"
                  >
                    <Trash2 size={15} />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}