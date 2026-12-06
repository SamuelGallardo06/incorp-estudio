export type CategoriaServicio =
  | 'Construcción'
  | 'Servicios de Hogar'
  | 'Ventanas'
  | 'Regularizaciones'
  | 'Jardinería'
  | 'Asesorías e Inspecciones';

export interface InfoCategoria {
  id: CategoriaServicio;
  etiquetaCorta: string;
  descripcion: string;
  normativa: string[];
}

export interface ServicioCatalogo {
  id: string;
  categoria: CategoriaServicio;
  titulo: string;
  subtitulo: string;
  descripcion: string;
  normativa: string[];
  imagen?: string;
}

export const CATEGORIAS_INFO: InfoCategoria[] = [
  {
    id: 'Construcción',
    etiquetaCorta: 'Construcción',
    descripcion:
      'Realizamos obras de construcción y remodelación de viviendas y locales comerciales, desde ampliaciones y mejoras estructurales hasta obras nuevas menores, siempre bajo normativa vigente y con responsabilidad técnica.',
    normativa: [
      'Ley General de Urbanismo y Construcciones (LGUC – DFL 458) y Ordenanza General de Urbanismo y Construcciones (OGUC – DS 47): marco general que regula permisos de edificación, habitabilidad, seguridad estructural, accesibilidad y recepción de obras ante la Dirección de Obras Municipales (DOM).',
      'NCh 433: Diseño sísmico de edificios (obligatoria para cálculo estructural).',
      'Cualquier obra que modifique estructura o aumente la superficie construida requiere permiso de edificación y recepción definitiva de la DOM.',
    ],
  },
  {
    id: 'Servicios de Hogar',
    etiquetaCorta: 'Servicios de Hogar',
    descripcion:
      'Soluciones prácticas y seguras para el día a día de tu hogar: armado de muebles, instalación y mantención de artefactos, y trabajos menores de gasfitería y electricidad, ejecutados por personal calificado.',
    normativa: [
      'Instalaciones de gas (calefont y artefactos): Decreto Supremo N° 66 (Reglamento de Instalaciones Interiores y Medidores de Gas), fiscalizado por la SEC. Solo puede ejecutarlo un instalador autorizado con licencia SEC vigente. Está prohibida la instalación en baños y dormitorios.',
      'Instalaciones eléctricas: Reglamento de Instalaciones de Consumo (RIC) de la SEC. Se exige circuito exclusivo, protección diferencial de 30 mA y puesta a tierra cuando corresponda.',
      'NCh 930: Instalaciones interiores de gas.',
    ],
  },
  {
    id: 'Ventanas',
    etiquetaCorta: 'Ventanas',
    descripcion:
      'Fabricación, instalación y mantención de ventanas de alta eficiencia energética (termopanel, PVC y aluminio con ruptura de puente térmico), orientadas a mejorar el confort térmico y reducir el consumo de energía en tu vivienda.',
    normativa: [
      'Artículo 4.1.10 de la OGUC (Reglamentación Térmica actualizada por DS 15/2024, vigente desde noviembre 2025): establece exigencias de transmitancia térmica (valor U), resistencia térmica, control de condensación, infiltraciones y porcentaje máximo de ventanas según orientación y zona térmica (9 zonas).',
      'NCh 853: Cálculo de transmitancia térmica de la envolvente.',
      'NCh 523: Ventanas de aluminio y PVC.',
      'NCh 135 y NCh 132: Vidrios de seguridad (cuando corresponda). También se relaciona con la Ley 21.305 de Eficiencia Energética y la Calificación Energética de Viviendas (CEV).',
    ],
  },
  {
    id: 'Regularizaciones',
    etiquetaCorta: 'Regularizaciones',
    descripcion:
      'Gestionamos la regularización de viviendas, ampliaciones y redes sanitarias y de gas que se encuentran sin recepción definitiva, para que tu propiedad quede legalmente en regla ante la municipalidad y otros organismos.',
    normativa: [
      'Ley 20.898 (Ley del Mono) y sus modificaciones (incluyendo Ley 21.725): procedimiento simplificado para regularizar viviendas y ampliaciones construidas antes de fechas establecidas. Permite obtener permiso y recepción en un solo trámite ante la DOM, sujeto a requisitos de habitabilidad y no afectación de terceros.',
      'LGUC y OGUC para regularizaciones por vía ordinaria cuando no aplica la Ley del Mono.',
      'Redes de gas: DS N° 66 (SEC) y NCh 930.',
      'Alcantarillado y aguas servidas: DS N° 50 (RIDAA) y normas del MINSAL / SISS. En proyectos sanitarios se requiere inscripción como proyectista cuando corresponda (Seremi de Salud).',
    ],
  },
  {
    id: 'Jardinería',
    etiquetaCorta: 'Jardinería',
    descripcion:
      'Diseño, ejecución y mantención de jardines y áreas verdes, con enfoque en especies adecuadas al clima local, riego eficiente y soluciones prácticas para el hogar o conjuntos habitacionales.',
    normativa: [
      'En proyectos asociados a obras de construcción o loteos: artículos de la OGUC relacionados con áreas verdes y cesiones.',
      'Manual de Áreas Verdes del MINVU y ordenanzas municipales locales (con énfasis en eficiencia hídrica y especies adecuadas).',
      'Sistemas de riego tecnificado: NCh 3293, NCh 3319 y NCh 3320 (cuando aplique). En zonas con vegetación nativa se consideran criterios de CONAF y protección de bosque nativo.',
    ],
  },
  {
    id: 'Asesorías e Inspecciones',
    etiquetaCorta: 'Asesorías e Insp.',
    descripcion:
      'Servicios técnicos especializados de asesoría, inspección y control de calidad para obras de construcción, entrega de viviendas y eficiencia energética. Contamos con respaldo profesional de Ingeniero Constructor para entregar informes técnicos confiables y orientados a la toma de decisiones.',
    normativa: [
      'Revisiones pre-entrega: Protocolo de Inspección de la Vivienda Terminada y Manual de Tolerancias de la Cámara Chilena de la Construcción (CChC), OGUC y LGUC. El Artículo 18 de la LGUC establece los plazos de responsabilidad del primer vendedor (10 años estructura, 5 años instalaciones, 3 años terminaciones).',
      'Inspección Técnica de Obras (ITO): Ley 20.703 y Registro Nacional de Inspectores Técnicos de Obras del MINVU. Requiere título profesional habilitante (Ingeniero Constructor, Arquitecto, Ingeniero Civil o Constructor Civil) e independencia respecto del constructor.',
      'Control de calidad: Normas Chilenas oficiales (NCh 170 hormigón, NCh 430 hormigón armado, NCh 1928 albañilería, NCh 163 áridos, entre otras) y Manual de Control de Calidad de Obra del MINVU.',
      'Eficiencia energética: Art. 4.1.10 OGUC (Reglamentación Térmica vigente desde noviembre 2025), Ley 21.305 sobre Eficiencia Energética y Calificación Energética de Viviendas (CEV – Decreto N° 5 de 2024, obligatoria para viviendas nuevas desde octubre 2025). NCh 853 y NCh 1079.',
    ],
  },
];

function crearServiciosPorCategoria(
  categoria: CategoriaServicio,
  items: { id: string; titulo: string; subtitulo: string; imagen?: string }[]
): ServicioCatalogo[] {
  const info = CATEGORIAS_INFO.find((c) => c.id === categoria)!;
  return items.map((item) => ({
    ...item,
    categoria,
    descripcion: info.descripcion,
    normativa: info.normativa,
  }));
}

export const CATALOGO_SERVICIOS: ServicioCatalogo[] = [
  ...crearServiciosPorCategoria('Construcción', [
    {
      id: 'const-ampliaciones',
      titulo: 'Construcción de ampliaciones y segundos pisos',
      subtitulo: 'Obra gruesa y terminaciones bajo normativa',
      imagen: '/obras/img-const-ampliaciones.webp', // #img-const-ampliaciones
    },
    {
      id: 'const-viviendas',
      titulo: 'Construcción de viviendas',
      subtitulo: 'Proyectos habitacionales con respaldo técnico',
      imagen: '/obras/img-const-vivienda.webp', // #img-const-vivienda
    },
    {
      id: 'const-remodelaciones',
      titulo: 'Remodelaciones interiores y exteriores',
      subtitulo: 'Renovación estructural y estética de espacios',
      imagen: '/obras/img-const-remodelaciones.webp', // #img-const-remodelaciones
    },
    {
      id: 'const-alcantarillado',
      titulo: 'Construcción de red de alcantarillado particular y planta de aguas grises',
      subtitulo: 'Soluciones sanitarias domiciliarias y tratamiento',
      imagen: '/obras/img-const-alcantarillado.webp', // #img-const-alcantarillado
    },
    {
      id: 'const-agua',
      titulo: 'Construcción de red de agua',
      subtitulo: 'Desde pozo hasta las distintas líneas del hogar',
      imagen: '/obras/img-const-agua.webp', // #img-const-agua
    },
    {
      id: 'const-gas',
      titulo: 'Construcción de red de gas',
      subtitulo: 'Trazado y ejecución bajo normativa SEC',
      imagen: '/obras/img-const-gas.webp', // #img-const-gas
    },
    {
      id: 'const-deck-terrazas',
      titulo: 'Construcción de deck y terrazas',
      subtitulo: 'Estructuras exteriores en madera y otros materiales',
      imagen: '/obras/img-const-deck-terrazas.webp', // #img-const-deck-terrazas
    },
    {
      id: 'const-piscinas',
      titulo: 'Construcción de piscinas',
      subtitulo: 'Ejecución integral y obras complementarias',
      imagen: '/obras/img-const-piscinas.webp', // #img-const-piscinas
    },
    {
      id: 'const-paisajismo',
      titulo: 'Construcción de paisajismo',
      subtitulo: 'Obras exteriores y habilitación de entornos',
      imagen: '/obras/img-const-paisajismo.webp', // #img-const-paisajismo
    },
  ]),

  ...crearServiciosPorCategoria('Servicios de Hogar', [
    {
      id: 'hogar-muebles',
      titulo: 'Armado e instalación de muebles',
      subtitulo: 'Closets, cocinas, estantes y mobiliario',
      imagen: '/obras/img-hogar-muebles.webp', // #img-hogar-muebles
    },
    {
      id: 'hogar-calefont',
      titulo: 'Instalación y cambio de calefont',
      subtitulo: 'Ejecutado por instalador autorizado SEC',
      imagen: '/obras/img-hogar-calefont.webp', // #img-hogar-calefont
    },
    {
      id: 'hogar-artefactos',
      titulo: 'Instalación de lavadoras, secadoras, lavavajillas y otros artefactos',
      subtitulo: 'Conexión segura y puesta en marcha',
      imagen: '/obras/img-hogar-artefactos.webp', // #img-hogar-artefactos
    },
    {
      id: 'hogar-gas-agua',
      titulo: 'Instalaciones menores de gas y agua',
      subtitulo: 'Ajustes, llaves, conexiones y puntos domiciliarios',
      imagen: '/obras/img-hogar-gas-agua.webp', // #img-hogar-gas-agua
    }
  ]),

  ...crearServiciosPorCategoria('Ventanas', [
    {
      id: 'vent-termopanel',
      titulo: 'Fabricación e instalación de ventanas termopanel (DVH)',
      subtitulo: 'Doble vidriado hermético para aislación térmica y acústica',
      imagen: '/obras/img-vent-termopanel.webp', // #img-vent-termopanel
    },
    {
      id: 'vent-pvc-rpt',
      titulo: 'Ventanas de PVC y aluminio con RPT',
      subtitulo: 'Perfilería de alta eficiencia con Ruptura de Puente Térmico',
      imagen: '/obras/img-vent-pvc-rpt.webp', // #img-vent-pvc-rpt
    },
    {
      id: 'vent-cambio',
      titulo: 'Cambio de ventanas existentes',
      subtitulo: 'Recambio limpio y sellado perimetral técnico',
      imagen: '/obras/img-vent-cambio.webp', // #img-vent-cambio
    },
    {
      id: 'vent-mantencion',
      titulo: 'Mantenciones, ajustes y reparación de herrajes y sellos',
      subtitulo: 'Recuperación de hermeticidad y cierre suave',
      imagen: '/obras/img-vent-mantencion.webp', // #img-vent-mantencion
    },
    {
      id: 'vent-asesoria',
      titulo: 'Asesoría en eficiencia energética y selección según zona térmica',
      subtitulo: 'Cumplimiento Art. 4.1.10 OGUC y valor U',
      imagen: '/obras/img-vent-asesoria.webp', // #img-vent-asesoria
    },
  ]),

  ...crearServiciosPorCategoria('Regularizaciones', [
    {
      id: 'reg-ley-mono',
      titulo: 'Regularización de viviendas y ampliaciones (Ley del Mono)',
      subtitulo: 'Permiso y recepción simplificada ante la DOM',
      imagen: '/obras/img-reg-ley-mono.webp', // #img-reg-ley-mono
    },
    {
      id: 'reg-sin-permiso',
      titulo: 'Regularización de casas construidas sin permiso',
      subtitulo: 'Tramitación ordinaria o simplificada según caso',
      imagen: '/obras/img-reg-sin-permiso.webp', // #img-reg-sin-permiso
    },
    {
      id: 'reg-gas',
      titulo: 'Proyectos y regularización de redes de gas',
      subtitulo: 'Declaración y certificación bajo DS N° 66 (SEC)',
      imagen: '/obras/img-reg-gas.webp', // #img-reg-gas
    },
    {
      id: 'reg-alcantarillado',
      titulo: 'Proyectos y regularización de alcantarillado y fosa séptica + drenes',
      subtitulo: 'Aprobación sanitaria Seremi de Salud / RIDAA',
      imagen: '/obras/img-reg-alcantarillado.webp', // #img-reg-alcantarillado
    },
    {
      id: 'reg-planos',
      titulo: 'Levantamiento y planos para regularización',
      subtitulo: 'Planimetría técnica y expedientes municipales',
      imagen: '/obras/img-reg-planos.webp', // #img-reg-planos
    },
  ]),

  ...crearServiciosPorCategoria('Jardinería', [
    {
      id: 'jard-diseno',
      titulo: 'Diseño y construcción de jardines',
      subtitulo: 'Áreas verdes adaptadas al clima local',
      imagen: '/obras/img-jard-diseno.webp', // #img-jard-diseno
    },
    {
      id: 'jard-riego',
      titulo: 'Instalación de sistemas de riego',
      subtitulo: 'Riego tecnificado y eficiencia hídrica',
      imagen: '/obras/img-jard-riego.webp', // #img-jard-riego
    },
    {
      id: 'jard-plantacion',
      titulo: 'Plantación de árboles, arbustos y césped',
      subtitulo: 'Selección de especies y establecimiento vegetal',
      imagen: '/obras/img-jard-plantacion.webp', // #img-jard-plantacion
    },
    {
      id: 'jard-mantencion',
      titulo: 'Mantención de áreas verdes',
      subtitulo: 'Poda, corte, fertilización y cuidado periódico',
      imagen: '/obras/img-jard-mantencion.webp', // #img-jard-mantencion
    },
    {
      id: 'jard-suelos',
      titulo: 'Mejoras de suelos y preparación de terreno',
      subtitulo: 'Nivelación, sustratos y acondicionamiento',
      imagen: '/obras/img-jard-suelos.webp', // #img-jard-suelos
    },
  ]),

  ...crearServiciosPorCategoria('Asesorías e Inspecciones', [
    {
      id: 'insp-pre-entrega',
      titulo: 'Revisiones pre-entrega de viviendas nuevas',
      subtitulo: 'Casas y departamentos bajo Manual de Tolerancias CChC',
      imagen: '/obras/img-insp-pre-entrega.jpg', // #img-insp-pre-entrega
    },
    {
      id: 'insp-asesorias',
      titulo: 'Asesorías en construcción y regularizaciones',
      subtitulo: 'Orientación técnica y normativa para tu proyecto',
      imagen: '/obras/img-insp-asesorias.jpg', // #img-insp-asesorias
    },
    {
      id: 'insp-ito',
      titulo: 'Inspecciones técnicas de obras (ITO)',
      subtitulo: 'Supervisión durante la ejecución o al término de obra',
      imagen: '/obras/img-insp-ito.jpg', // #img-insp-ito
    },
    {
      id: 'insp-calidad',
      titulo: 'Control de calidad de materiales y procesos constructivos',
      subtitulo: 'Verificación según Normas Chilenas oficiales',
      imagen: '/obras/img-insp-calidad.jpg', // #img-insp-calidad
    },
    {
      id: 'insp-eficiencia',
      titulo: 'Asesoría y evaluación en eficiencia energética de viviendas',
      subtitulo: 'Evaluación térmica Art. 4.1.10 OGUC y CEV',
      imagen: '/obras/img-insp-eficiencia.jpg', // #img-insp-eficiencia
    },
    {
      id: 'insp-informes',
      titulo: 'Informes técnicos con respaldo fotográfico y observaciones priorizadas',
      subtitulo: 'Documentación clara para toma de decisiones o postventa',
      imagen: '/obras/img-insp-informes.jpg', // #img-insp-informes
    },
  ]),
];

export const ALIAS_SERVICIOS: Record<
  string,
  { titulo: string; subtitulo: string; categoria: CategoriaServicio; imagen?: string }
> = {
  'construccion-general': {
    titulo: 'Construcción general',
    subtitulo: 'Obras, ampliaciones, remodelaciones y proyectos bajo normativa',
    categoria: 'Construcción',
    imagen: '/img1.jpeg', // #img-alias-construccion-general
  },
  'servicios-hogar-general': {
    titulo: 'Servicios de hogar general',
    subtitulo: 'Instalaciones, reparaciones, muebles, gasfitería y electricidad',
    categoria: 'Servicios de Hogar',
    imagen: '/img2.jpeg', // #img-alias-servicios-hogar-general
  },
  'ventanas-general': {
    titulo: 'Ventanas y eficiencia térmica',
    subtitulo: 'Termopanel, PVC, aluminio RPT, mantención y asesoría',
    categoria: 'Ventanas',
    imagen: '/img3.jpeg', // #img-alias-ventanas-general
  },
  'regularizaciones-general': {
    titulo: 'Regularizaciones y proyectos',
    subtitulo: 'Trámites DOM, Ley del Mono, redes de gas y alcantarillado',
    categoria: 'Regularizaciones',
    imagen: '/img4.jpeg', // #img-alias-regularizaciones-general
  },
  'jardineria-general': {
    titulo: 'Jardinería y áreas verdes',
    subtitulo: 'Diseño, riego tecnificado, plantación y mantención',
    categoria: 'Jardinería',
    imagen: '/img1.jpeg', // #img-alias-jardineria-general
  },
  'inspecciones-general': {
    titulo: 'Asesorías e inspecciones técnicas',
    subtitulo: 'Pre-entrega, ITO, control de calidad e informes técnicos',
    categoria: 'Asesorías e Inspecciones',
    imagen: '/img2.jpeg', // #img-alias-inspecciones-general
  },
};