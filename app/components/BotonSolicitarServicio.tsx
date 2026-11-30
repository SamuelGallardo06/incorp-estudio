'use client';

import { useRouter } from 'next/navigation';
import { ChevronRight } from 'lucide-react';

export default function BotonSolicitarServicio({
  servicioTitulo,
  esNaranjo = false,
  texto = 'Solicitar este servicio',
}: {
  servicioTitulo?: string;
  esNaranjo?: boolean;
  texto?: string;
}) {
  const router = useRouter();

  const handleClick = () => {
    if (servicioTitulo) {
      sessionStorage.setItem('servicio_preseleccionado', servicioTitulo);
    } else {
      sessionStorage.removeItem('servicio_preseleccionado');
    }
    router.push('/solicitar');
  };

  return (
    <button
      type="button"
      onClick={handleClick}
      className={`w-full text-white text-sm font-bold py-3 px-4 rounded-xl flex items-center justify-center gap-2 transition cursor-pointer ${
        esNaranjo
          ? 'bg-[#B45309] hover:bg-[#92400E]'
          : 'bg-[#155E92] hover:bg-[#0F4770]'
      }`}
    >
      {texto} <ChevronRight size={16} />
    </button>
  );
}