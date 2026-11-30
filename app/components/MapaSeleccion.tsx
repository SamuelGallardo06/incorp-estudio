'use client';

import React, { Component, ReactNode, useEffect, useRef, useState } from 'react';
import {
  MapPin,
  ExternalLink,
  RotateCcw,
  LocateFixed,
  Search,
} from 'lucide-react';

interface ErrorBoundaryProps {
  children: ReactNode;
  fallback: (retry: () => void) => ReactNode;
  resetKey: number;
}

interface ErrorBoundaryState {
  hasError: boolean;
}

class MapaErrorBoundary extends Component<
  ErrorBoundaryProps,
  ErrorBoundaryState
> {
  constructor(props: ErrorBoundaryProps) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  componentDidUpdate(prevProps: ErrorBoundaryProps) {
    if (prevProps.resetKey !== this.props.resetKey && this.state.hasError) {
      this.setState({ hasError: false });
    }
  }

  render() {
    if (this.state.hasError) {
      return this.props.fallback(() => this.setState({ hasError: false }));
    }
    return this.props.children;
  }
}

export interface CoordenadaMapa {
  lat: number;
  lng: number;
  mapsUrl: string;
  direccionEscrita?: string;
}

interface MapaSeleccionProps {
  latitud?: number;
  longitud?: number;
  comuna?: string;
  direccionInicial?: string;
  destacarDireccion?: boolean;
  onSeleccionar?: (coords: CoordenadaMapa) => void;
  altura?: string;
}

interface ModulosLeaflet {
  MapContainer: any;
  TileLayer: any;
  Marker: any;
  useMap: any;
  useMapEvents: any;
  icono: any;
}

interface ControladorProps {
  useMap: any;
  useMapEvents: any;
  posicion: [number, number];
  onClickMapa: (lat: number, lng: number) => void;
}

function ControladorMapaEstable({
  useMap,
  useMapEvents,
  posicion,
  onClickMapa,
}: ControladorProps) {
  const map = useMap();
  const clickRef = useRef(onClickMapa);
  clickRef.current = onClickMapa;

  useEffect(() => {
    if (!map || !map._container) return;
    try {
      const current = map.getCenter();
      const diffLat = Math.abs(current.lat - posicion[0]);
      const diffLng = Math.abs(current.lng - posicion[1]);
      if (diffLat > 0.000001 || diffLng > 0.000001) {
        map.setView(posicion, map.getZoom() || 15, { animate: false });
      }
    } catch {
      // Evita error si el mapa se está desmontando
    }
  }, [map, posicion]);

  useMapEvents({
    click(e: any) {
      if (!e?.latlng) return;
      const lat = Number(e.latlng.lat.toFixed(6));
      const lng = Number(e.latlng.lng.toFixed(6));
      clickRef.current(lat, lng);
    },
  });

  return null;
}

export default function MapaSeleccion({
  latitud = -33.6845,
  longitud = -71.2132,
  comuna = 'Melipilla',
  direccionInicial = '',
  destacarDireccion = false,
  onSeleccionar,
  altura = '260px',
}: MapaSeleccionProps) {
  const [mounted, setMounted] = useState(false);
  const [modulos, setModulos] = useState<ModulosLeaflet | null>(null);
  const [posicion, setPosicion] = useState<[number, number]>([
    latitud,
    longitud,
  ]);
  const [intento, setIntento] = useState(0);
  const [buscandoUbicacion, setBuscandoUbicacion] = useState(false);
  const [buscandoDireccion, setBuscandoDireccion] = useState(false);
  const [direccionEscrita, setDireccionEscrita] = useState(direccionInicial);
  const [mensajeUbicacion, setMensajeUbicacion] = useState<string | null>(null);

  const wrapperRef = useRef<HTMLDivElement | null>(null);
  const onSeleccionarRef = useRef(onSeleccionar);
  onSeleccionarRef.current = onSeleccionar;

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    setPosicion((prev) => {
      if (prev[0] === latitud && prev[1] === longitud) return prev;
      return [latitud, longitud];
    });
  }, [latitud, longitud]);

  useEffect(() => {
    setDireccionEscrita(direccionInicial);
  }, [direccionInicial]);

  useEffect(() => {
    if (!mounted) return;
    let cancelado = false;

    async function cargarLeaflet() {
      try {
        if (!document.getElementById('leaflet-css')) {
          const link = document.createElement('link');
          link.id = 'leaflet-css';
          link.rel = 'stylesheet';
          link.href = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.css';
          document.head.appendChild(link);
        }

        const L = (await import('leaflet')).default;
        const rl = await import('react-leaflet');

        const icono = L.icon({
          iconUrl:
            'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
          iconRetinaUrl:
            'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
          shadowUrl:
            'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
          iconSize: [25, 41],
          iconAnchor: [12, 41],
        });

        if (!cancelado) {
          setModulos({
            MapContainer: rl.MapContainer,
            TileLayer: rl.TileLayer,
            Marker: rl.Marker,
            useMap: rl.useMap,
            useMapEvents: rl.useMapEvents,
            icono,
          });
        }
      } catch {
        // El fallback maneja cualquier error de carga
      }
    }

    cargarLeaflet();
    return () => {
      cancelado = true;
      const container = wrapperRef.current?.querySelector(
        '.leaflet-container'
      ) as (HTMLElement & { _leaflet_id?: number }) | null;
      if (container && '_leaflet_id' in container) {
        delete container._leaflet_id;
      }
    };
  }, [mounted, intento]);

  const notificarCambio = (
    lat: number,
    lng: number,
    dirTexto: string,
    origen?: string
  ) => {
    const nuevaPos: [number, number] = [lat, lng];
    const mapsUrl = dirTexto.trim()
      ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
          `${dirTexto.trim()}, ${comuna}, Chile`
        )}`
      : `https://www.google.com/maps?q=${lat},${lng}`;

    setPosicion(nuevaPos);
    if (origen) {
      setMensajeUbicacion(origen);
    }
    onSeleccionarRef.current?.({
      lat,
      lng,
      mapsUrl,
      direccionEscrita: dirTexto,
    });
  };

  const handleClickMapa = (lat: number, lng: number) => {
    notificarCambio(
      lat,
      lng,
      direccionEscrita,
      'Punto marcado manualmente en el mapa.'
    );
  };

  const handleCambioDireccion = (valor: string) => {
    setDireccionEscrita(valor);
    const mapsUrl = valor.trim()
      ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
          `${valor.trim()}, ${comuna}, Chile`
        )}`
      : `https://www.google.com/maps?q=${posicion[0]},${posicion[1]}`;

    onSeleccionarRef.current?.({
      lat: posicion[0],
      lng: posicion[1],
      mapsUrl,
      direccionEscrita: valor,
    });
  };

  const buscarDireccionEnMapa = async () => {
    const limpia = direccionEscrita.trim();
    if (!limpia) {
      setMensajeUbicacion(
        'Escribe una dirección o calle para buscarla en el mapa.'
      );
      return;
    }

    setBuscandoDireccion(true);
    setMensajeUbicacion('Buscando dirección en el mapa...');

    try {
      const consulta = encodeURIComponent(`${limpia}, ${comuna}, Chile`);
      const res = await fetch(
        `https://nominatim.openstreetmap.org/search?format=json&limit=1&q=${consulta}`
      );
      const data = await res.json();

      if (Array.isArray(data) && data.length > 0) {
        const lat = Number(parseFloat(data[0].lat).toFixed(6));
        const lng = Number(parseFloat(data[0].lon).toFixed(6));
        notificarCambio(
          lat,
          lng,
          limpia,
          `Ubicación encontrada para "${limpia}".`
        );
      } else {
        setMensajeUbicacion(
          'No se encontró coincidencia exacta en el mapa, pero se guardará tu dirección escrita.'
        );
      }
    } catch {
      setMensajeUbicacion(
        'No se pudo consultar el mapa en este momento, pero se guardará tu dirección escrita.'
      );
    } finally {
      setBuscandoDireccion(false);
    }
  };

  const usarUbicacionEnTiempoReal = () => {
    if (typeof navigator === 'undefined' || !navigator.geolocation) {
      setMensajeUbicacion('Tu navegador no soporta geolocalización.');
      return;
    }

    setBuscandoUbicacion(true);
    setMensajeUbicacion('Obteniendo ubicación en tiempo real...');

    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const lat = Number(pos.coords.latitude.toFixed(6));
        const lng = Number(pos.coords.longitude.toFixed(6));
        setBuscandoUbicacion(false);
        notificarCambio(
          lat,
          lng,
          direccionEscrita,
          'Ubicación actual obtenida por GPS.'
        );
      },
      (err) => {
        setBuscandoUbicacion(false);
        if (err.code === err.PERMISSION_DENIED) {
          setMensajeUbicacion(
            'Permiso de ubicación denegado. Puedes escribir la dirección o marcar en el mapa.'
          );
        } else {
          setMensajeUbicacion(
            'No se pudo obtener la ubicación actual. Escribe la dirección o marca en el mapa.'
          );
        }
      },
      {
        enableHighAccuracy: true,
        timeout: 10000,
        maximumAge: 0,
      }
    );
  };

  const mapsUrl = `https://www.google.com/maps?q=${posicion[0]},${posicion[1]}`;

  const renderFallback = (retry: () => void) => (
    <div
      style={{ height: altura }}
      className="w-full rounded-2xl border border-slate-200 bg-slate-50 flex flex-col items-center justify-center p-4 text-center space-y-2.5"
    >
      <p className="text-xs font-bold text-slate-700">
        No se pudo cargar el mapa interactivo en este momento.
      </p>
      <div className="flex flex-wrap items-center justify-center gap-2">
        <button
          type="button"
          onClick={() => {
            setIntento((n) => n + 1);
            retry();
          }}
          className="inline-flex items-center gap-1.5 text-xs font-bold bg-white hover:bg-slate-100 text-slate-800 border border-slate-300 px-3 py-1.5 rounded-xl transition"
        >
          <RotateCcw size={13} /> Reintentar mapa
        </button>
        <a
          href={mapsUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 text-xs font-bold bg-indigo-600 hover:bg-indigo-700 text-white px-3 py-1.5 rounded-xl transition"
        >
          <ExternalLink size={13} /> Abrir en Google Maps
        </a>
      </div>
    </div>
  );

  if (!mounted || !modulos) {
    return (
      <div
        style={{ height: altura }}
        className="w-full rounded-2xl border border-slate-200 bg-slate-50 flex items-center justify-center text-xs font-semibold text-slate-500"
      >
        Cargando mapa...
      </div>
    );
  }

  const {
    MapContainer: MC,
    TileLayer: TL,
    Marker: MK,
    useMap,
    useMapEvents,
    icono,
  } = modulos;

  return (
    <div className="space-y-2.5" ref={wrapperRef}>
      {/* Ubicación escrita / búsqueda de dirección */}
      <div
        className={`rounded-2xl p-3 border space-y-2 ${
          destacarDireccion
            ? 'bg-amber-50/80 border-amber-300'
            : 'bg-slate-50 border-slate-200'
        }`}
      >
        <label className="block text-[11px] font-black uppercase tracking-wider text-slate-800">
          {destacarDireccion
            ? 'Dirección exacta donde se realizará el servicio (otra persona)'
            : 'Ubicación escrita / Calle y número'}
        </label>
        <div className="flex flex-col sm:flex-row gap-2">
          <input
            type="text"
            value={direccionEscrita}
            onChange={(e) => handleCambioDireccion(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault();
                buscarDireccionEnMapa();
              }
            }}
            placeholder="Ej: Av. Vicuña Mackenna 450, Villa Los Aromos..."
            className="flex-1 p-2.5 rounded-xl border border-slate-300 bg-white text-xs sm:text-sm text-slate-900 outline-none focus:border-sky-700"
          />
          <button
            type="button"
            onClick={buscarDireccionEnMapa}
            disabled={buscandoDireccion}
            className="inline-flex items-center justify-center gap-1.5 text-xs font-bold bg-slate-900 hover:bg-slate-800 text-white px-3.5 py-2.5 rounded-xl transition disabled:opacity-60 shrink-0"
          >
            <Search size={13} />
            {buscandoDireccion ? 'Buscando...' : 'Ubicar en mapa'}
          </button>
        </div>
      </div>

      {/* Controles de mapa y GPS */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="text-[11px] text-slate-500">
          Haz clic en el mapa o arrastra el marcador para ajustar el punto.
        </span>

        <button
          type="button"
          onClick={usarUbicacionEnTiempoReal}
          disabled={buscandoUbicacion}
          className="inline-flex items-center gap-1.5 text-xs font-bold bg-sky-50 hover:bg-sky-100 text-[#155E92] border border-sky-200 px-3 py-1.5 rounded-xl transition disabled:opacity-60"
        >
          <LocateFixed
            size={13}
            className={buscandoUbicacion ? 'animate-spin' : ''}
          />
          {buscandoUbicacion
            ? 'Ubicando...'
            : 'Usar ubicación en tiempo real'}
        </button>
      </div>

      {mensajeUbicacion && (
        <p className="text-[11px] font-semibold text-sky-800 bg-sky-50/80 border border-sky-200/80 rounded-xl px-3 py-1.5">
          {mensajeUbicacion}
        </p>
      )}

      <MapaErrorBoundary resetKey={intento} fallback={renderFallback}>
        <div
          key={`mapa-instancia-${intento}`}
          style={{ height: altura }}
          className="w-full rounded-2xl overflow-hidden border border-slate-300 relative z-0"
        >
          <MC
            center={posicion}
            zoom={15}
            style={{ height: '100%', width: '100%' }}
          >
            <TL url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
            <ControladorMapaEstable
              useMap={useMap}
              useMapEvents={useMapEvents}
              posicion={posicion}
              onClickMapa={handleClickMapa}
            />
            <MK
              position={posicion}
              icon={icono}
              draggable={true}
              eventHandlers={{
                dragend(e: any) {
                  const latlng = e?.target?.getLatLng?.();
                  if (!latlng) return;
                  const lat = Number(latlng.lat.toFixed(6));
                  const lng = Number(latlng.lng.toFixed(6));
                  notificarCambio(
                    lat,
                    lng,
                    direccionEscrita,
                    'Marcador arrastrado a nueva ubicación.'
                  );
                },
              }}
            />
          </MC>
        </div>
      </MapaErrorBoundary>

      <div className="flex items-center justify-between text-[11px] text-slate-500 px-1">
        <span className="inline-flex items-center gap-1 font-mono">
          <MapPin size={12} className="text-red-500" />
          {posicion[0].toFixed(5)}, {posicion[1].toFixed(5)}
        </span>
        <a
          href={mapsUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1 font-bold text-indigo-600 hover:underline"
        >
          Ver en Google Maps <ExternalLink size={11} />
        </a>
      </div>
    </div>
  );
}