'use client';

import React, { useState } from 'react';
import { usePathname } from 'next/navigation';
import {
  Bug,
  HelpCircle,
  X,
  CheckCircle2,
  Send,
} from 'lucide-react';
import {
  crearTicketSoporte,
  TipoTicketSoporte,
} from '@/lib/soporte';

export default function BotonesSoporteFlotantes() {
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
          className="group inline-flex items-center gap-2 rounded-full bg-[#B45309] hover:bg-[#92400E] text-white px-4 py-2.5 text-xs font-extrabold shadow-lg transition-all duration-200 hover:-translate-y-0.5 active:scale-95 cursor-pointer"
        >
          <Bug size={16} className="shrink-0" />
          <span>Reportar bug</span>
        </button>

        <button
          type="button"
          onClick={() => abrirModal('CONSULTA')}
          className="group inline-flex items-center gap-2 rounded-full bg-[#155E92] hover:bg-[#0F4770] text-white px-4 py-3 text-xs font-extrabold shadow-lg transition-all duration-200 hover:-translate-y-0.5 active:scale-95 cursor-pointer"
        >
          <HelpCircle size={17} className="shrink-0" />
          <span>Dudas y consultas</span>
        </button>
      </div>

      {tipoAbierto && (
        <div className="fixed inset-0 z-50 bg-slate-950/50 backdrop-blur-2xs flex items-end sm:items-center justify-center p-4">
          <div className="bg-white border border-slate-200 rounded-3xl w-full max-w-md p-5 sm:p-6 shadow-xl space-y-4">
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
                  . Ya quedó visible en el apartado de soporte del panel
                  administrativo.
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