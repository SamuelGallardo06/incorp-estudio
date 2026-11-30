export interface CampoEspecifico {
  id: string;
  label: string;
  tipo: 'select' | 'text';
  placeholder?: string;
  opciones?: string[];
}

export interface ServicioCatalogo {
  id: string;
  categoria: 'Construcción' | 'Hogar, Muebles y Calefont' | 'Ventanas' | 'Regularizaciones y Alcantarillado';
  titulo: string;
  subtitulo: string;
  detalleLargo: string;
  incluye: string[];
  imagen: string;
  tono: 'azul' | 'naranjo';
  camposExtra: CampoEspecifico[];
}

export const CATALOGO_SERVICIOS: ServicioCatalogo[] = [
  {
    id: 'construccion-general',
    categoria: 'Construcción',
    titulo: 'Construcción en general',
    subtitulo: 'Obras, cierres, radieres y trabajos integrales',
    detalleLargo: 'Ejecución de obras civiles menores y mayores, radieres, cierres perimetrales y estructuras completas.',
    incluye: ['Visita de evaluación técnica', 'Cubicaciones y planificación', 'Ejecución con maestros especializados'],
    imagen: '/img2.jpeg',
    tono: 'azul',
    camposExtra: [
      { id: 'tipoObra', label: 'Tipo de obra', tipo: 'select', opciones: ['Obra nueva', 'Radier / Loza', 'Cierre perimetral', 'Remodelación', 'Otro'] },
      { id: 'metros', label: 'Superficie aproximada (m²)', tipo: 'text', placeholder: 'Ej: 25 m² aprox.' },
      { id: 'materiales', label: '¿Cuentas con materiales?', tipo: 'select', opciones: ['Necesito presupuesto con materiales', 'Ya tengo los materiales', 'A evaluar en visita'] },
    ],
  },
  {
    id: 'ampliaciones-albanileria',
    categoria: 'Construcción',
    titulo: 'Ampliaciones y albañilería',
    subtitulo: 'Muros, tabiquería, revestimientos y terminaciones',
    detalleLargo: 'Ampliación de habitaciones, quinchos, muros de albañilería, tabiquería y terminaciones interiores o exteriores.',
    incluye: ['Levantamiento en terreno', 'Obra gruesa y terminaciones', 'Asesoría en materialidad'],
    imagen: '/img3.jpeg',
    tono: 'azul',
    camposExtra: [
      { id: 'tipoAmpliacion', label: 'Tipo de trabajo', tipo: 'select', opciones: ['Ampliación de vivienda', 'Quincho / Terraza', 'Tabiquería / Muros', 'Revestimiento / Fachada'] },
      { id: 'metros', label: 'Metros cuadrados aprox.', tipo: 'text', placeholder: 'Ej: 18 m²' },
    ],
  },
  {
    id: 'armado-muebles',
    categoria: 'Hogar, Muebles y Calefont',
    titulo: 'Armado de muebles',
    subtitulo: 'Clósets, cocinas, escritorios, repisas y anclajes',
    detalleLargo: 'Armado profesional de muebles en caja (RTA), instalación de muebles murales, clósets y fijaciones seguras.',
    incluye: ['Armado completo según manual', 'Nivelación de puertas y cajones', 'Anclaje a muro si requiere'],
    imagen: '/img1.jpeg',
    tono: 'naranjo',
    camposExtra: [
      { id: 'tipoMueble', label: 'Tipo de mueble', tipo: 'select', opciones: ['Clóset / Ropero', 'Muebles de cocina', 'Escritorio / Rack TV', 'Varios muebles'] },
      { id: 'cantidad', label: 'Cantidad de muebles', tipo: 'select', opciones: ['1 mueble', '2 a 3 muebles', '4 o más muebles'] },
    ],
  },
  {
    id: 'instalacion-calefont',
    categoria: 'Hogar, Muebles y Calefont',
    titulo: 'Instalación de calefont',
    subtitulo: 'Instalación, recambio y mantención de calefont',
    detalleLargo: 'Instalación segura, recambio de equipos antiguos, revisión de serpentín, encendido y ducto de evacuación.',
    incluye: ['Prueba de estanqueidad y presión', 'Revisión de evacuación de gases', 'Puesta en marcha'],
    imagen: '/img4.jpeg',
    tono: 'naranjo',
    camposExtra: [
      { id: 'accionCalefont', label: '¿Qué necesitas?', tipo: 'select', opciones: ['Instalación equipo nuevo', 'Recambio por equipo antiguo', 'Mantención / Reparación'] },
      { id: 'tipoGas', label: 'Tipo de gas y tiro', tipo: 'select', opciones: ['Gas Licuado (cilindro) - Tiro natural', 'Gas Licuado - Tiro forzado', 'Gas Natural', 'No estoy seguro'] },
    ],
  },
  {
    id: 'gasfiteria-hogar',
    categoria: 'Hogar, Muebles y Calefont',
    titulo: 'Gasfitería y reparaciones del hogar',
    subtitulo: 'Fugas de agua, llaves, artefactos y ajustes generales',
    detalleLargo: 'Solución rápida a filtraciones, cambio de grifería, WC, lavamanos, sifones y mantenciones domiciliarias.',
    incluye: ['Diagnóstico en terreno', 'Reparación y sellado', 'Prueba de funcionamiento'],
    imagen: '/img2.jpeg',
    tono: 'naranjo',
    camposExtra: [
      { id: 'urgencia', label: 'Nivel de urgencia', tipo: 'select', opciones: ['Normal (coordinar día)', 'Urgente (filtración activa)'] },
      { id: 'artefacto', label: 'Área o artefacto', tipo: 'select', opciones: ['Baño (WC / Lavamanos / Ducha)', 'Cocina (Lavaplatos / Llaves)', 'Red exterior / Patio', 'Otro'] },
    ],
  },
  {
    id: 'instalacion-ventanas',
    categoria: 'Ventanas',
    titulo: 'Instalación de ventanas',
    subtitulo: 'Colocación, nivelación y sellado de ventanas',
    detalleLargo: 'Instalación precisa de ventanas en aluminio o PVC con sellado perimetral térmico y acústico.',
    incluye: ['Nivelación y fijación', 'Sellado exterior e interior', 'Ajuste de cierre y hojas'],
    imagen: '/img3.jpeg',
    tono: 'azul',
    camposExtra: [
      { id: 'materialVentana', label: 'Materialidad', tipo: 'select', opciones: ['Aluminio', 'Termopanel / PVC', 'Madera', 'Por definir'] },
      { id: 'cantidadVentanas', label: 'Cantidad y medidas aprox.', tipo: 'text', placeholder: 'Ej: 3 ventanas de 1.50 x 1.20 m' },
    ],
  },
  {
    id: 'mantencion-ventanas',
    categoria: 'Ventanas',
    titulo: 'Mantención de ventanas',
    subtitulo: 'Regulación, ajustes, burletes y lubricación',
    detalleLargo: 'Mejora el deslizamiento, cierre hermético y aislación cambiando carros, felpas, burletes y regulando hojas.',
    incluye: ['Limpieza de rieles', 'Regulación de carros y bisagras', 'Revisión de sellos y burletes'],
    imagen: '/img1.jpeg',
    tono: 'azul',
    camposExtra: [
      { id: 'cantidadVentanas', label: 'Cantidad de ventanas a mantener', tipo: 'select', opciones: ['1 a 2 ventanas', '3 a 5 ventanas', 'Casa completa (6 o más)'] },
      { id: 'problemaVentana', label: 'Detalle principal', tipo: 'select', opciones: ['Cuesta deslizar / abrir', 'Entra aire o ruido', 'Mantención preventiva general'] },
    ],
  },
  {
    id: 'reparacion-ventanas',
    categoria: 'Ventanas',
    titulo: 'Reparación de ventanas',
    subtitulo: 'Filtraciones, cierres, vidrios y herrajes',
    detalleLargo: 'Reparación de pestillos, quicios, brazos proyectantes, cambio de vidrios quebrados y sellado contra lluvia.',
    incluye: ['Revisión de herrajes y cierres', 'Sellado contra filtraciones', 'Ajuste final'],
    imagen: '/img4.jpeg',
    tono: 'azul',
    camposExtra: [
      { id: 'fallaVentana', label: '¿Qué falla presenta?', tipo: 'select', opciones: ['Cierre / Pestillo roto', 'Filtración de agua', 'Vidrio trizado o roto', 'Descuadre / No cierra bien'] },
      { id: 'cantidadVentanas', label: 'Cantidad afectada', tipo: 'text', placeholder: 'Ej: 2 ventanas' },
    ],
  },
  {
    id: 'regularizaciones',
    categoria: 'Regularizaciones y Alcantarillado',
    titulo: 'Regularizaciones',
    subtitulo: 'Gestión y apoyo en regularizaciones de obra',
    detalleLargo: 'Levantamiento planimétrico, revisión normativa y gestión de carpetas para regularizar ampliaciones o viviendas.',
    incluye: ['Revisión de antecedentes', 'Levantamiento en terreno', 'Acompañamiento en trámite municipal'],
    imagen: '/img2.jpeg',
    tono: 'naranjo',
    camposExtra: [
      { id: 'tipoPropiedad', label: 'Tipo de propiedad', tipo: 'select', opciones: ['Vivienda urbana', 'Parcela / Sector rural', 'Local comercial / Galpón'] },
      { id: 'tienePlanos', label: '¿Cuenta con planos anteriores?', tipo: 'select', opciones: ['No tengo planos', 'Tengo planos antiguos', 'No estoy seguro'] },
    ],
  },
  {
    id: 'alcantarillado',
    categoria: 'Regularizaciones y Alcantarillado',
    titulo: 'Alcantarillado',
    subtitulo: 'Instalación, reparación y soluciones sanitarias',
    detalleLargo: 'Construcción de redes de alcantarillado, cámaras de inspección, fosas sépticas, drenes y reparación de ductos.',
    incluye: ['Evaluación de pendientes y terreno', 'Trazado y excavación', 'Conexión y pruebas hidráulicas'],
    imagen: '/img3.jpeg',
    tono: 'naranjo',
    camposExtra: [
      { id: 'tipoSanitario', label: 'Tipo de trabajo sanitario', tipo: 'select', opciones: ['Fosa séptica y drenes', 'Red de alcantarillado nueva', 'Reparación / Destape / Cámara', 'Proyecto sanitario'] },
      { id: 'sectorTerreno', label: 'Tipo de sector', tipo: 'select', opciones: ['Urbano (con red pública)', 'Rural / Parcela'] },
    ],
  },
];