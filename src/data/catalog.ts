export interface ServiceItem {
  id: string;
  title: string;
  shortTitle: string;
  description: string;
  features: string[];
  icon: 'camera' | 'ads' | 'community';
}

export interface CourseItem {
  id: string;
  title: string;
  shortTitle: string;
  duration: string;
  level: string;
  price: number;
  image: string;
  imageAlt: string;
  features: string[];
}

export interface PortfolioItem {
  id: string;
  client: string;
  metric: string;
  description: string;
  image: string;
  imageAlt: string;
}

export interface TestimonialItem {
  id: string;
  quote: string;
  author: string;
  role: string;
}

export interface FaqItem {
  id: string;
  question: string;
  answer: string;
}

export const BRAND_LOGO_URL =
  `${import.meta.env.BASE_URL}src/assets/images/go-digital-logo.jpeg`;

export const HERO_STUDIO_IMAGE =
  'https://lh3.googleusercontent.com/aida/ALJJyrAYOMGr5GRe_rDlmb0BCQUdB84qPHZkcISJ2LUgZDAI2CxMla_KmCbqZPUZbeHkhIJj8_Vkjkg8NPOvevnB75YeQg-sAW1BKBokaq-0sMASPd_i8wxDCQ_xMh89b9NohrKRGNTyUfeGRAf69ACykmOaHuiKrlUY9braSaU0CYbf_awlBDB26RaUk8w2UShjfmGm14BHps8wXt1Skj4QGHiOZUktm_cEaPmQt9tVieOBzJYHMiE';

export const BEFORE_PRODUCT_IMAGE =
  `${import.meta.env.BASE_URL}src/assets/images/before_product_amateur_1796658018869.jpg`;

export const AFTER_PRODUCT_IMAGE =
  `${import.meta.env.BASE_URL}src/assets/images/after_product_editorial_1796658019713.jpg`;

export const SERVICES: ServiceItem[] = [
  {
    id: 'fotografia',
    title: 'Fotografía Comercial y de Producto',
    shortTitle: 'Fotografía Comercial',
    description: 'Imágenes editoriales pensadas para e-commerce y anuncios de alta conversión.',
    features: [
      'Dirección de arte y moodboard a medida',
      'Producción en estudio con modelos y props',
      'Retoque high-end y formatos para web y Meta',
    ],
    icon: 'camera',
  },
  {
    id: 'meta-ads',
    title: 'Meta Ads & Tráfico Pago (Facebook/Instagram)',
    shortTitle: 'Meta Ads & Tráfico Pago',
    description: 'Estrategia de adquisición, testing creativo y escalado rentable semanal.',
    features: [
      'Arquitectura de embudos y pixel / API de conversiones',
      'Testing continuo de ángulos y creatividades UGC',
      'Reportes ejecutivos semanales enfocados en ROAS',
    ],
    icon: 'ads',
  },
  {
    id: 'community',
    title: 'Community Management y Estrategia Social',
    shortTitle: 'Community Management',
    description: 'Construcción de marca orgánica, guiones de Reels y gestión de comunidad.',
    features: [
      'Calendario editorial mensual y pilares de contenido',
      'Guionización y edición de video corto vertical',
      'Moderación activa de DMs y conversión orgánica',
    ],
    icon: 'community',
  },
];

export const COURSES: CourseItem[] = [
  {
    id: 'course-photo',
    title: 'Fotografía Comercial & Iluminación de Producto',
    shortTitle: 'Fotografía Comercial & Iluminación',
    duration: '6 semanas',
    level: 'Intermedio',
    price: 189,
    image:
      'https://lh3.googleusercontent.com/aida/ALJJyrD8Fs3LqqRntZ9FE44J7dRi7lbjvikHzQPAez-YUR3sTboSjXFbC2AR24eCPEvCUTIHceM2Brywe0sDPGqDcY6HommHEPVHeP7odSMntVh4vf8y9KMZFAOaIs9SuqpFgdimPGHKRTsi22wsqKCDp9-YpkEgYSwimBhw_VHkb6_w1SfKyBwrokJ7_Tojio7M0hkhaElx8S1fVLm5cHWRktru8ER22c6Az1IppdA5t410_lQK8bdo',
    imageAlt: 'Taller práctico de fotografía comercial en estudio',
    features: [
      'Esquemas de luz con 1 y 2 flashes en estudio',
      'Dirección de arte y presupuestos para clientes',
      'Retoque comercial en Photoshop y Capture One',
    ],
  },
  {
    id: 'course-ads',
    title: 'Meta Ads & Escalado Rentable para E-commerce',
    shortTitle: 'Meta Ads & Escalado Rentable',
    duration: '8 semanas',
    level: 'Avanzado',
    price: 249,
    image:
      'https://lh3.googleusercontent.com/aida/ALJJyrDTOQa133gYF3RC8lyJrwkp8i-k4m2dQzvecpGq-XI2_H1zt8XVCL2_EtbMmVbtsKb2bS_AvM1h552gg_UpzDCNakgE1gvE4POxOwBPkZmlpDp_pnlNJwm6BvysQ1B7tJtg-_uOhq9-xBv1iL81wCxsQ2t2k7bVP3XdUKSbeeXCqYVeFHC_p1QqZC4tz8u1N-31nQWJu4dXvtRiYpKF12TpPvXFk03BleZGkIk2Dm8s0OWgKA',
    imageAlt: 'Dashboard de campañas de Meta Ads y análisis de métricas',
    features: [
      'Estructuras CBO/ABO y testing creativo sistemático',
      'Lectura de métricas, CPA objetivo y atribución',
      'Plantillas de reportes y calculadora de ROAS',
    ],
  },
  {
    id: 'course-social',
    title: 'Social Media & Community Management Pro',
    shortTitle: 'Social Media & Community Pro',
    duration: '4 semanas',
    level: 'Inicial',
    price: 159,
    image:
      'https://lh3.googleusercontent.com/aida/ALJJyrAryg3VYm1gqxQGAo9mgRT04em4O54RqiBxKhPvWyrLNDWklp3zKx1uDerLNbpQfkHN1XsTAd99QKiSwMMzyzZEl60vHi5vzVGPHIFw4XuggWZZyI695R35D0SYGcYvxe4iDW4IeUACozbfr6yOeEKyKhTwuzqmQZkXr1NHqvoXtwWhtappGYKmmoTI4DZWemTKCnSuNecJ24FPoHFT_GWTHPc94I0WMhrMv8ZuQ_1RB-bZ7Db5__-cxG2i',
    imageAlt: 'Dirección creativa para contenido editorial en redes sociales',
    features: [
      'Estrategia de contenido vertical y hooks virales',
      'Sistemas de Notion para gestionar múltiples cuentas',
      'Cómo cotizar y cerrar retainers mensuales',
    ],
  },
];

export const PORTFOLIO: PortfolioItem[] = [
  {
    id: 'lumina',
    client: 'Lumina Skincare',
    metric: 'ROAS 4.8x',
    description:
      'Producción fotográfica de lanzamiento + estructura de campañas dinámicas en Meta Ads durante 90 días.',
    image:
      'https://lh3.googleusercontent.com/aida/ALJJyrB0zavyWSmCqDvDMP1DhyWRgffLHF8OUgyP7ZhTzvSKf5Y7omkKsVG0f23M6ws7z-MCYiySwBB0FTmN2mepJs9cUJs7arhVBJI3aYZg_UmLkkVNK64sh4qDChhlyh11Dn0GsTCsHSFGtVQMzco3qcaAIPX69X0P84Zu2kB-cX3SHzKVtzun6b9bo2SCJwukhkyX0eJK6bTDg3RcxL5-T-DUDcyAdAspdnINNlWbN-aSbuEl5NMswkXybxkU1Q',
    imageAlt: 'Campaña de producto para Lumina Skincare',
  },
  {
    id: 'atelier',
    client: 'Atelier Nómada',
    metric: '+100k seguidores',
    description:
      'Dirección editorial, Reels semanales y gestión de comunidad orgánica que multiplicó por 4 las ventas directas.',
    image:
      'https://lh3.googleusercontent.com/aida/ALJJyrAryg3VYm1gqxQGAo9mgRT04em4O54RqiBxKhPvWyrLNDWklp3zKx1uDerLNbpQfkHN1XsTAd99QKiSwMMzyzZEl60vHi5vzVGPHIFw4XuggWZZyI695R35D0SYGcYvxe4iDW4IeUACozbfr6yOeEKyKhTwuzqmQZkXr1NHqvoXtwWhtappGYKmmoTI4DZWemTKCnSuNecJ24FPoHFT_GWTHPc94I0WMhrMv8ZuQ_1RB-bZ7Db5__-cxG2i',
    imageAlt: 'Estrategia social y editorial para Atelier Nómada',
  },
  {
    id: 'bruma',
    client: 'Bruma Cold Brew',
    metric: '+240% conversión',
    description:
      'Renovación completa del catálogo visual e integración de anuncios de catálogo con test A/B creativo.',
    image:
      'https://lh3.googleusercontent.com/aida/ALJJyrDkYhJWd0CWGBdnLPg13_wOr4YLc2OOtluJ6Jtk2kADJ5rBAmPF1zdIUrV6TtRnG2uUzy3cTxZz3At2uaeF-ewcnh7ur0pNbIJ3URiqr3nQnd55oVTywNICtKQpuL5SFQXFe-NdW5wjzMLS8s7FRwCfIboEMzlPEEDI3-rBax_9l5XhhYEgG4xCELuHenoCaO8gr6c-tJBXfkJb0uJHZki6xHHB9vDpUvGy-4aLQAQcw-1wqoh8hYFiNX9-',
    imageAlt: 'Fotografía comercial de bebida artesanal Bruma Cold Brew',
  },
];

export const TESTIMONIALS: TestimonialItem[] = [
  {
    id: 'valeria',
    quote:
      '“Pasamos de depender del boca a boca a escalar nuestra tienda online con un ROAS constante por encima de 4.5x. Las fotos de producto marcaron un antes y un después.”',
    author: 'Valeria Mendoza',
    role: 'Fundadora, Lumina Skincare',
  },
  {
    id: 'sebastian',
    quote:
      '“El curso de Meta Ads es directo al grano. Apliqué la estructura de testing en mi primera cuenta freelance y en dos meses recuperé diez veces el valor de la inscripción.”',
    author: 'Sebastián Rojas',
    role: 'Media Buyer & Egresado',
  },
  {
    id: 'camila',
    quote:
      '“Su equipo entendió nuestra estética desde el primer día. Hoy nuestra comunidad en Instagram crece de forma orgánica y cada lanzamiento se agota en 48 horas.”',
    author: 'Camila Herrera',
    role: 'Directora Creativa, Atelier Nómada',
  },
];

export const FAQS: FaqItem[] = [
  {
    id: 'faq-1',
    question: '¿Cómo funcionan las sesiones de fotografía comercial si mi marca está en otra ciudad?',
    answer:
      'Trabajamos con marcas de toda Latinoamérica, España y EE. UU. Nos envías tus productos al estudio, aprobamos el moodboard por videollamada, transmitimos el shooting en vivo si lo deseas y entregamos la galería final en 7 días hábiles.',
  },
  {
    id: 'faq-2',
    question: '¿Cuál es la inversión mínima recomendada para contratar Meta Ads?',
    answer:
      'Recomendamos contar con al menos $500 USD mensuales destinados a pauta publicitaria (además del fee de agencia) para poder ejecutar pruebas creativas con suficiente volumen estadístico.',
  },
  {
    id: 'faq-3',
    question: '¿Los cursos tienen acceso de por vida y certificado?',
    answer:
      'Sí. Todas las formaciones incluyen acceso ilimitado a las lecciones grabadas en 4K, actualizaciones futuras de plataforma, plantillas descargables y certificado digital al completar el proyecto final.',
  },
  {
    id: 'faq-4',
    question: '¿Puedo contratar solo un servicio o combinar fotografía y pauta?',
    answer:
      'Puedes contratar cada servicio de forma independiente o elegir nuestro paquete Growth 360°, que integra producción visual mensual, gestión de Meta Ads y Community Management con tarifa preferencial.',
  },
];
