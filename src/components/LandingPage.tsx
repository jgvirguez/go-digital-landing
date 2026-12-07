import { useEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import {
  ArrowDown,
  ArrowRight,
  Briefcase,
  Camera,
  Check,
  CheckCircle2,
  ChevronDown,
  GraduationCap,
  Menu,
  MessageCircle,
  MessageSquare,
  MousePointerClick,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import {
  COURSES,
  FAQS,
  HERO_STUDIO_IMAGE,
  SERVICES,
  TESTIMONIALS,
  type ServiceItem,
} from '../data/catalog';
import { soundEngine } from '../utils/soundEngine';
import { AmbientCanvas3D } from './AmbientCanvas3D';
import { BeforeAfterReveal } from './BeforeAfterReveal';
import { BrandLogo } from './BrandLogo';
import { Gallery3D } from './Gallery3D';
import { ResilientImage } from './ResilientImage';

gsap.registerPlugin(ScrollTrigger);

interface LandingPageProps {
  onSelectCourse: (courseId: string) => void;
  onSelectServiceQuote: (serviceId?: string) => void;
  onNotify: (message: string) => void;
}

const MARQUEE_ITEMS = [
  'Fotografía Comercial',
  'Meta Ads & Escalado',
  'Dirección de Arte 8K',
  'Community Management',
  'Academia Digital',
  'ROAS Promedio 4.8x',
  '+140 Marcas Escaladas',
];

export function LandingPage({
  onSelectCourse,
  onSelectServiceQuote,
  onNotify,
}: LandingPageProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [activeAudience, setActiveAudience] = useState<'empresas' | 'creadores'>('empresas');
  const [openFaqIds, setOpenFaqIds] = useState<Record<string, boolean>>({ 'faq-1': true });
  const [legalModal, setLegalModal] = useState<'privacidad' | 'terminos' | null>(null);
  const [soundEnabled, setSoundEnabled] = useState(false);
  const [scrollProgress, setScrollProgress] = useState(0);
  const [heroTilt, setHeroTilt] = useState({ rx: 0, ry: 0 });

  const [roasCount, setRoasCount] = useState('4.8');
  const [brandsCount, setBrandsCount] = useState(140);
  const [studentsCount, setStudentsCount] = useState(2400);

  const rootRef = useRef<HTMLDivElement | null>(null);

  // Scroll progress hairline bar
  useEffect(() => {
    const onScroll = () => {
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      if (docHeight <= 0) {
        setScrollProgress(0);
        return;
      }
      setScrollProgress(Math.min(100, Math.max(0, (window.scrollY / docHeight) * 100)));
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // GSAP kinetic entrance & ScrollTrigger reveals + metric counters
  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion) return;

    const ctx = gsap.context(() => {
      // Hero kinetic entrance
      gsap.from('.hero-stagger', {
        y: 28,
        opacity: 0,
        duration: 0.85,
        stagger: 0.1,
        ease: 'power3.out',
        clearProps: 'transform,opacity',
      });

      // Metric counters count-up
      const counterState = { roas: 0, brands: 0, students: 0 };
      gsap.to(counterState, {
        roas: 4.8,
        brands: 140,
        students: 2400,
        duration: 1.6,
        delay: 0.25,
        ease: 'power2.out',
        onUpdate: () => {
          setRoasCount(counterState.roas.toFixed(1));
          setBrandsCount(Math.round(counterState.brands));
          setStudentsCount(Math.round(counterState.students));
        },
      });

      // Scroll-triggered reveal for section cards
      gsap.utils.toArray<HTMLElement>('.reveal-card').forEach((card, i) => {
        gsap.from(card, {
          y: 32,
          opacity: 0,
          duration: 0.75,
          delay: (i % 3) * 0.08,
          ease: 'power3.out',
          clearProps: 'transform,opacity',
          scrollTrigger: {
            trigger: card,
            start: 'top 86%',
            once: true,
          },
        });
      });
    }, root);

    return () => ctx.revert();
  }, []);

  // Clean up ambient audio on unmount
  useEffect(() => {
    return () => {
      soundEngine.disable();
    };
  }, []);

  const handleToggleSound = () => {
    const next = soundEngine.toggle();
    setSoundEnabled(next);
    onNotify(next ? 'Sonido espacial activado.' : 'Sonido desactivado.');
  };

  const handleHeroTiltMove = (e: PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== 'mouse') return;
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width - 0.5;
    const ny = (e.clientY - rect.top) / rect.height - 0.5;
    setHeroTilt({ rx: -ny * 6, ry: nx * 8 });
  };

  const handleAudienceKeyDown = (e: KeyboardEvent<HTMLButtonElement>) => {
    if (e.key === 'ArrowRight' || e.key === 'ArrowLeft' || e.key === 'Home' || e.key === 'End') {
      e.preventDefault();
      if (e.key === 'Home') {
        setActiveAudience('empresas');
      } else if (e.key === 'End') {
        setActiveAudience('creadores');
      } else {
        setActiveAudience((prev) => (prev === 'empresas' ? 'creadores' : 'empresas'));
      }
      soundEngine.playClick(580);
    }
  };

  const toggleFaq = (id: string) => {
    setOpenFaqIds((prev) => ({ ...prev, [id]: !prev[id] }));
    soundEngine.playClick(500);
  };

  const renderServiceIcon = (icon: ServiceItem['icon']) => {
    switch (icon) {
      case 'camera':
        return <Camera className="w-6 h-6" aria-hidden="true" />;
      case 'ads':
        return <MousePointerClick className="w-6 h-6" aria-hidden="true" />;
      case 'community':
        return <MessageSquare className="w-6 h-6" aria-hidden="true" />;
    }
  };

  return (
    <div ref={rootRef} className="relative min-h-screen flex flex-col bg-background text-on-background">
      {/* Ambient 3D Spatial Depth Particles */}
      <AmbientCanvas3D />

      {/* Top Scroll Progress Hairline */}
      <div
        aria-hidden="true"
        className="fixed top-0 left-0 right-0 z-50 h-[2px] bg-transparent pointer-events-none"
      >
        <div
          className="h-full bg-white transition-[width] duration-75 ease-out"
          style={{ width: `${scrollProgress}%` }}
        />
      </div>

      {/* 1. Navigation Bar (Monochrome Editorial HUD) */}
      <header className="sticky top-0 z-40 bg-background/90 backdrop-blur-md border-b border-outline">
        <div className="max-w-7xl mx-auto px-6 md:px-12 h-16 md:h-20 flex items-center justify-between gap-6">
          <a
            href="#"
            onClick={() => soundEngine.playClick(520)}
            className="inline-flex items-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent rounded shrink-0"
          >
            <BrandLogo />
          </a>

          <nav aria-label="Navegación principal" className="hidden lg:flex items-center gap-7">
            <a
              href="#servicios"
              onClick={() => soundEngine.playClick(520)}
              className="font-label text-sm font-semibold text-on-surface-variant hover:text-on-surface hover:underline underline-offset-4 transition-colors duration-150 whitespace-nowrap shrink-0"
            >
              Servicios
            </a>
            <a
              href="#transformacion"
              onClick={() => soundEngine.playClick(520)}
              className="font-label text-sm font-semibold text-on-surface-variant hover:text-on-surface hover:underline underline-offset-4 transition-colors duration-150 whitespace-nowrap shrink-0"
            >
              Antes / Después
            </a>
            <a
              href="#portafolio"
              onClick={() => soundEngine.playClick(520)}
              className="font-label text-sm font-semibold text-on-surface-variant hover:text-on-surface hover:underline underline-offset-4 transition-colors duration-150 whitespace-nowrap shrink-0"
            >
              Galería 3D
            </a>
            <a
              href="#cursos"
              onClick={() => soundEngine.playClick(520)}
              className="font-label text-sm font-semibold text-on-surface-variant hover:text-on-surface hover:underline underline-offset-4 transition-colors duration-150 whitespace-nowrap shrink-0"
            >
              Cursos
            </a>
            <a
              href="#faq"
              onClick={() => soundEngine.playClick(520)}
              className="font-label text-sm font-semibold text-on-surface-variant hover:text-on-surface hover:underline underline-offset-4 transition-colors duration-150 whitespace-nowrap shrink-0"
            >
              FAQ
            </a>
          </nav>

          <div className="flex items-center gap-2.5 shrink-0">
            {/* Opt-in Ambient Sound Toggle (Monet 100 style) */}
            <button
              type="button"
              onClick={handleToggleSound}
              aria-label={soundEnabled ? 'Desactivar sonido ambiental' : 'Activar sonido ambiental'}
              aria-pressed={soundEnabled}
              className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-full border text-xs font-label font-semibold transition-colors duration-150 cursor-pointer whitespace-nowrap shrink-0 ${
                soundEnabled
                  ? 'bg-accent text-on-accent border-accent'
                  : 'bg-surface-container text-on-surface-variant border-outline hover:border-outline-variant hover:text-on-surface'
              }`}
            >
              {soundEnabled ? (
                <Volume2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              ) : (
                <VolumeX className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              )}
              <span className="hidden sm:inline">{soundEnabled ? 'Sonido On' : 'Sonido'}</span>
            </button>

            <button
              type="button"
              onClick={() => {
                soundEngine.playClick(640);
                onSelectServiceQuote();
              }}
              className="inline-flex items-center justify-center px-4 py-2 md:px-6 md:py-2.5 rounded bg-accent text-on-accent font-label text-sm font-semibold hover:bg-accent-hover transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-background whitespace-nowrap shrink-0 cursor-pointer"
            >
              Contactar
            </button>

            <button
              type="button"
              aria-label={mobileMenuOpen ? 'Cerrar menú de navegación' : 'Abrir menú de navegación'}
              aria-expanded={mobileMenuOpen}
              aria-controls="mobile-nav-panel"
              onClick={() => setMobileMenuOpen((open) => !open)}
              className="lg:hidden inline-flex items-center justify-center w-10 h-10 rounded bg-surface-container text-on-surface border border-outline hover:border-outline-variant transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent cursor-pointer"
            >
              {mobileMenuOpen ? (
                <X className="w-5 h-5" aria-hidden="true" />
              ) : (
                <Menu className="w-5 h-5" aria-hidden="true" />
              )}
            </button>
          </div>
        </div>

        {/* Mobile Navigation Drawer */}
        {mobileMenuOpen && (
          <div
            id="mobile-nav-panel"
            className="lg:hidden border-t border-outline bg-surface-container px-6 py-5"
          >
            <nav aria-label="Navegación móvil" className="flex flex-col gap-3">
              <a
                href="#servicios"
                onClick={() => setMobileMenuOpen(false)}
                className="font-label text-sm font-semibold text-on-surface py-2"
              >
                Servicios
              </a>
              <a
                href="#transformacion"
                onClick={() => setMobileMenuOpen(false)}
                className="font-label text-sm font-semibold text-on-surface py-2"
              >
                Antes / Después
              </a>
              <a
                href="#portafolio"
                onClick={() => setMobileMenuOpen(false)}
                className="font-label text-sm font-semibold text-on-surface py-2"
              >
                Galería 3D
              </a>
              <a
                href="#cursos"
                onClick={() => setMobileMenuOpen(false)}
                className="font-label text-sm font-semibold text-on-surface py-2"
              >
                Cursos
              </a>
              <a
                href="#faq"
                onClick={() => setMobileMenuOpen(false)}
                className="font-label text-sm font-semibold text-on-surface py-2"
              >
                FAQ
              </a>
            </nav>
          </div>
        )}
      </header>

      <main className="relative z-10 flex-1 flex flex-col">
        {/* 2. Hero Section — Sala 01 · Exhibición Principal */}
        <section className="py-14 md:py-24 border-b border-outline">
          <div className="max-w-7xl mx-auto px-6 md:px-12 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            <div className="lg:col-span-7 flex flex-col items-start gap-6">
              <div className="hero-stagger flex flex-wrap items-center gap-3 font-label text-xs md:text-sm font-semibold text-on-surface-variant tracking-widest uppercase">
                <span className="text-accent">Sala 01 · Estudio &amp; Academia</span>
                <span aria-hidden="true">·</span>
                <span>CDMX · Madrid · Global</span>
              </div>

              <h1 className="hero-stagger font-display text-[34px] leading-[40px] md:text-[58px] md:leading-[64px] tracking-[-0.75px] md:tracking-[-1.75px] font-extrabold text-on-surface text-balance">
                Hacemos que tu marca destaque y tus ventas escalen
              </h1>

              <p className="hero-stagger font-body text-base md:text-lg leading-relaxed text-on-surface-variant max-w-prose text-pretty">
                Producimos fotografía comercial de alto impacto, gestionamos campañas rentables en
                Meta Ads y formamos a la próxima generación de creadores y estrategas digitales con
                cursos prácticos.
              </p>

              <div className="hero-stagger flex flex-col sm:flex-row w-full sm:w-auto items-stretch sm:items-center gap-3 sm:gap-4 pt-2">
                <a
                  href="#servicios"
                  onClick={() => soundEngine.playClick(640)}
                  className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded bg-accent text-on-accent font-label text-sm font-semibold hover:bg-accent-hover transition-all duration-200 hover:-translate-y-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-background whitespace-nowrap shrink-0"
                >
                  <span>Cotizar Servicios</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </a>

                <a
                  href="#portafolio"
                  onClick={() => soundEngine.playClick(560)}
                  className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded bg-surface-container text-on-surface border border-outline font-label text-sm font-semibold hover:border-accent hover:bg-surface-container-high transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent whitespace-nowrap shrink-0"
                >
                  <span>Entrar a la Galería 3D</span>
                </a>
              </div>

              {/* Animated Metrics */}
              <div className="hero-stagger grid grid-cols-3 gap-4 md:gap-6 pt-6 border-t border-outline w-full max-w-lg">
                <div className="flex flex-col gap-1">
                  <span className="font-headline text-xl md:text-[30px] md:leading-[36px] font-bold text-on-surface tabular-nums">
                    {roasCount}x
                  </span>
                  <span className="font-body text-xs md:text-sm text-on-surface-variant">
                    ROAS promedio
                  </span>
                </div>
                <div className="flex flex-col gap-1">
                  <span className="font-headline text-xl md:text-[30px] md:leading-[36px] font-bold text-on-surface tabular-nums">
                    +{brandsCount}
                  </span>
                  <span className="font-body text-xs md:text-sm text-on-surface-variant">
                    Marcas escaladas
                  </span>
                </div>
                <div className="flex flex-col gap-1">
                  <span className="font-headline text-xl md:text-[30px] md:leading-[36px] font-bold text-on-surface tabular-nums">
                    +{studentsCount.toLocaleString('en-US')}
                  </span>
                  <span className="font-body text-xs md:text-sm text-on-surface-variant">
                    Alumnos activos
                  </span>
                </div>
              </div>
            </div>

            {/* 3D Interactive Tilt Hero Studio Frame */}
            <div
              className="hero-stagger lg:col-span-5"
              style={{ perspective: '1200px' }}
              onPointerMove={handleHeroTiltMove}
              onPointerLeave={() => setHeroTilt({ rx: 0, ry: 0 })}
            >
              <div
                style={{
                  transform: `rotateX(${heroTilt.rx}deg) rotateY(${heroTilt.ry}deg)`,
                  transition:
                    heroTilt.rx === 0 && heroTilt.ry === 0
                      ? 'transform 450ms cubic-bezier(0.22, 1, 0.36, 1)'
                      : 'transform 100ms ease-out',
                }}
                className="rounded-2xl overflow-hidden bg-surface-container border border-outline-variant shadow-[0_25px_70px_rgba(0,0,0,0.75)]"
              >
                <div className="relative overflow-hidden">
                  <ResilientImage
                    src={HERO_STUDIO_IMAGE}
                    alt="Set de fotografía comercial en Go Digital con iluminación editorial"
                    fallbackLabel="Estudio Go Digital · Producción Comercial"
                    className="w-full aspect-[4/3] object-cover block"
                  />
                  <span className="absolute top-4 left-4 px-3 py-1 rounded-full bg-black/75 border border-white/15 font-label text-[11px] font-semibold text-white tracking-wider uppercase">
                    Estudio · Edición 2026
                  </span>
                </div>
                <div className="p-5 md:p-6 border-t border-outline flex items-center justify-between gap-4">
                  <div className="flex flex-col gap-1">
                    <span className="font-label text-xs font-semibold text-accent uppercase tracking-wider">
                      Producción + Performance
                    </span>
                    <span className="font-body text-sm text-on-surface-variant">
                      Dirección creativa enfocada en conversión real
                    </span>
                  </div>
                  <Camera className="w-5 h-5 text-on-surface shrink-0" aria-hidden="true" />
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Infinite Editorial Marquee Strip */}
        <div className="border-b border-outline bg-surface-container/60 py-3.5 overflow-hidden select-none">
          <div className="animate-marquee items-center gap-8">
            {[...MARQUEE_ITEMS, ...MARQUEE_ITEMS].map((item, idx) => (
              <div key={`${item}-${idx}`} className="flex items-center gap-8 shrink-0">
                <span className="font-label text-xs md:text-sm font-semibold uppercase tracking-[0.2em] text-on-surface-variant">
                  {item}
                </span>
                <span className="w-1.5 h-1.5 rounded-full bg-white/40" aria-hidden="true" />
              </div>
            ))}
          </div>
        </div>

        {/* 3. Audience Splitter Tabs */}
        <section className="py-12 md:py-20 bg-surface-container/40 border-b border-outline">
          <div className="max-w-7xl mx-auto px-6 md:px-12 flex flex-col gap-8">
            <div className="flex flex-col gap-2 max-w-2xl">
              <h2 className="font-headline text-[28px] leading-[34px] md:text-[40px] md:leading-[48px] tracking-[-0.5px] md:tracking-[-0.75px] font-bold text-on-surface text-balance">
                Dos caminos, un mismo estándar de excelencia
              </h2>
              <p className="font-body text-sm md:text-base text-on-surface-variant text-pretty">
                Elige tu perfil para explorar cómo podemos ayudarte hoy.
              </p>
            </div>

            <div className="flex flex-col gap-6">
              <div
                role="tablist"
                aria-label="Segmento de audiencia"
                className="grid grid-cols-1 sm:inline-flex sm:flex-wrap items-center gap-1.5 p-1.5 rounded-xl sm:rounded-full bg-surface-container border border-outline sm:w-fit"
              >
                <button
                  role="tab"
                  type="button"
                  id="tab-empresas"
                  aria-selected={activeAudience === 'empresas'}
                  aria-controls="panel-empresas"
                  tabIndex={activeAudience === 'empresas' ? 0 : -1}
                  onClick={() => {
                    setActiveAudience('empresas');
                    soundEngine.playClick(580);
                  }}
                  onKeyDown={handleAudienceKeyDown}
                  className={`inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-lg sm:rounded-full font-label text-sm font-semibold transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent whitespace-nowrap shrink-0 cursor-pointer ${
                    activeAudience === 'empresas'
                      ? 'bg-accent text-on-accent'
                      : 'text-on-surface-variant hover:text-on-surface'
                  }`}
                >
                  <Briefcase className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>Para Empresas y Negocios</span>
                </button>
                <button
                  role="tab"
                  type="button"
                  id="tab-creadores"
                  aria-selected={activeAudience === 'creadores'}
                  aria-controls="panel-creadores"
                  tabIndex={activeAudience === 'creadores' ? 0 : -1}
                  onClick={() => {
                    setActiveAudience('creadores');
                    soundEngine.playClick(580);
                  }}
                  onKeyDown={handleAudienceKeyDown}
                  className={`inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-lg sm:rounded-full font-label text-sm font-semibold transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent whitespace-nowrap shrink-0 cursor-pointer ${
                    activeAudience === 'creadores'
                      ? 'bg-accent text-on-accent'
                      : 'text-on-surface-variant hover:text-on-surface'
                  }`}
                >
                  <GraduationCap className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>Para Estudiantes y Creadores</span>
                </button>
              </div>

              {activeAudience === 'empresas' ? (
                <div
                  role="tabpanel"
                  id="panel-empresas"
                  aria-labelledby="tab-empresas"
                  tabIndex={0}
                  className="grid grid-cols-1 md:grid-cols-12 gap-6 items-center p-6 md:p-8 rounded-2xl bg-surface-container border border-outline"
                >
                  <div className="md:col-span-8 flex flex-col gap-2">
                    <h3 className="font-title text-lg md:text-xl font-semibold text-on-surface">
                      Delegación total de contenido visual, pauta y redes sociales
                    </h3>
                    <p className="font-body text-sm md:text-base text-on-surface-variant text-pretty">
                      Diseñado para marcas de e-commerce, lifestyle y servicios que necesitan
                      creatividades que conviertan, campañas optimizadas en Meta Ads y una comunidad
                      activa sin ampliar su nómina interna.
                    </p>
                  </div>
                  <div className="md:col-span-4 flex md:justify-end">
                    <a
                      href="#servicios"
                      onClick={() => soundEngine.playClick(600)}
                      className="w-full md:w-auto inline-flex items-center justify-center gap-2 px-5 py-3 rounded bg-accent text-on-accent font-label text-sm font-semibold hover:bg-accent-hover transition-colors duration-150 whitespace-nowrap shrink-0"
                    >
                      <span>Explorar Servicios</span>
                      <ArrowDown className="w-4 h-4" aria-hidden="true" />
                    </a>
                  </div>
                </div>
              ) : (
                <div
                  role="tabpanel"
                  id="panel-creadores"
                  aria-labelledby="tab-creadores"
                  tabIndex={0}
                  className="grid grid-cols-1 md:grid-cols-12 gap-6 items-center p-6 md:p-8 rounded-2xl bg-surface-container border border-outline"
                >
                  <div className="md:col-span-8 flex flex-col gap-2">
                    <h3 className="font-title text-lg md:text-xl font-semibold text-on-surface">
                      Aprende los sistemas reales que usamos en nuestra agencia
                    </h3>
                    <p className="font-body text-sm md:text-base text-on-surface-variant text-pretty">
                      Formación 100% práctica en fotografía comercial, tráfico pago y gestión de
                      redes. Sin teoría de relleno: plantillas, flujos de iluminación y estructuras
                      de campaña probadas con clientes reales.
                    </p>
                  </div>
                  <div className="md:col-span-4 flex md:justify-end">
                    <a
                      href="#cursos"
                      onClick={() => soundEngine.playClick(600)}
                      className="w-full md:w-auto inline-flex items-center justify-center gap-2 px-5 py-3 rounded bg-accent text-on-accent font-label text-sm font-semibold hover:bg-accent-hover transition-colors duration-150 whitespace-nowrap shrink-0"
                    >
                      <span>Explorar Cursos</span>
                      <ArrowDown className="w-4 h-4" aria-hidden="true" />
                    </a>
                  </div>
                </div>
              )}
            </div>
          </div>
        </section>

        {/* 4. Services Grid — Sala 02 */}
        <section id="servicios" className="py-12 md:py-24 border-b border-outline">
          <div className="max-w-7xl mx-auto px-6 md:px-12 flex flex-col gap-8 md:gap-10">
            <div className="flex flex-col gap-2 max-w-2xl">
              <span className="font-label text-xs md:text-sm font-medium text-accent uppercase tracking-widest">
                Sala 02 · Servicios de Agencia
              </span>
              <h2 className="font-headline text-[28px] leading-[34px] md:text-[40px] md:leading-[48px] tracking-[-0.5px] md:tracking-[-0.75px] font-bold text-on-surface text-balance">
                Producción y crecimiento diseñados para vender
              </h2>
              <p className="font-body text-sm md:text-base text-on-surface-variant text-pretty">
                Cada servicio opera bajo métricas claras y entregables puntuales. Contrata un área
                o integra el ecosistema completo.
              </p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-stretch">
              {SERVICES.map((service) => (
                <article
                  key={service.id}
                  className="reveal-card h-full flex flex-col justify-between gap-6 p-6 md:p-8 rounded-2xl bg-surface-container border border-outline hover:border-accent hover:-translate-y-1 transition-all duration-300"
                >
                  <div className="flex flex-col gap-5">
                    <div className="w-12 h-12 rounded-xl bg-accent-container text-on-accent-container border border-outline-variant flex items-center justify-center">
                      {renderServiceIcon(service.icon)}
                    </div>
                    <header className="flex flex-col gap-1.5">
                      <h3 className="font-title text-lg font-semibold text-on-surface">
                        {service.title}
                      </h3>
                      <p className="font-body text-sm text-on-surface-variant leading-relaxed">
                        {service.description}
                      </p>
                    </header>
                    <ul className="flex flex-col gap-2.5">
                      {service.features.map((feat) => (
                        <li key={feat} className="flex items-start gap-2.5">
                          <CheckCircle2
                            className="w-4 h-4 text-accent mt-0.5 shrink-0"
                            aria-hidden="true"
                          />
                          <span className="font-body text-sm text-on-surface-variant leading-snug">
                            {feat}
                          </span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <footer className="pt-4 border-t border-outline">
                    <button
                      type="button"
                      onClick={() => {
                        soundEngine.playClick(640);
                        onSelectServiceQuote(service.id);
                      }}
                      className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded bg-accent text-on-accent font-label text-sm font-semibold hover:bg-accent-hover transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent whitespace-nowrap cursor-pointer"
                    >
                      <span>Solicitar propuesta</span>
                    </button>
                  </footer>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* 4.5 Interactive Before / After Proof Section — Sala 03 */}
        <BeforeAfterReveal onSelectServiceQuote={onSelectServiceQuote} />

        {/* 5. Interactive 3D Spatial Gallery — Sala 04 (Monet 100 Inspired) */}
        <Gallery3D onSelectServiceQuote={onSelectServiceQuote} />

        {/* 6. Courses Section — Sala 05 */}
        <section id="cursos" className="py-12 md:py-24 bg-surface-container/40 border-b border-outline">
          <div className="max-w-7xl mx-auto px-6 md:px-12 flex flex-col gap-8 md:gap-10">
            <div className="flex flex-col gap-2 max-w-2xl">
              <span className="font-label text-xs md:text-sm font-medium text-accent uppercase tracking-widest">
                Sala 05 · Academia Digital
              </span>
              <h2 className="font-headline text-[28px] leading-[34px] md:text-[40px] md:leading-[48px] tracking-[-0.5px] md:tracking-[-0.75px] font-bold text-on-surface text-balance">
                Cursos &amp; Masterclasses prácticas
              </h2>
              <p className="font-body text-sm md:text-base text-on-surface-variant text-pretty">
                Domina las habilidades más demandadas de la industria creativa con acceso inmediato,
                proyectos reales y mentoría.
              </p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-stretch">
              {COURSES.map((course) => (
                <article
                  key={course.id}
                  className="reveal-card h-full flex flex-col justify-between rounded-2xl bg-surface-container border border-outline overflow-hidden hover:border-accent hover:-translate-y-1 transition-all duration-300 group"
                >
                  <div className="flex flex-col">
                    <div className="overflow-hidden border-b border-outline">
                      <ResilientImage
                        src={course.image}
                        alt={course.imageAlt}
                        fallbackLabel={course.shortTitle}
                        className="w-full aspect-video object-cover block group-hover:scale-105 transition-transform duration-500"
                      />
                    </div>
                    <div className="p-6 md:p-8 flex flex-col gap-4">
                      <div className="flex items-center gap-2 text-xs font-label font-medium text-on-surface-variant tabular-nums">
                        <span>{course.duration}</span>
                        <span aria-hidden="true">·</span>
                        <span className="text-on-accent-container">{course.level}</span>
                      </div>

                      <h3 className="font-title text-lg md:text-xl font-semibold text-on-surface">
                        {course.title}
                      </h3>

                      <ul className="flex flex-col gap-2">
                        {course.features.map((feat) => (
                          <li key={feat} className="flex items-start gap-2.5">
                            <Check
                              className="w-4 h-4 text-accent mt-0.5 shrink-0"
                              aria-hidden="true"
                            />
                            <span className="font-body text-sm text-on-surface-variant leading-snug">
                              {feat}
                            </span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>

                  <footer className="p-6 md:px-8 md:py-5 border-t border-outline flex items-center justify-between gap-4">
                    <div className="flex flex-col">
                      <span className="font-label text-xs text-on-surface-variant">Pago único</span>
                      <span className="font-headline text-xl md:text-2xl font-bold text-on-surface tabular-nums whitespace-nowrap">
                        ${course.price} USD
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        soundEngine.playClick(640);
                        onSelectCourse(course.id);
                      }}
                      className="inline-flex items-center justify-center px-5 py-2.5 rounded bg-accent text-on-accent font-label text-sm font-semibold hover:bg-accent-hover transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      Inscribirme
                    </button>
                  </footer>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* 7. Testimonials & Social Proof — Sala 06 */}
        <section className="py-12 md:py-24 border-b border-outline">
          <div className="max-w-7xl mx-auto px-6 md:px-12 flex flex-col gap-8 md:gap-10">
            <div className="flex flex-col gap-2 max-w-2xl">
              <span className="font-label text-xs md:text-sm font-medium text-accent uppercase tracking-widest">
                Sala 06 · Testimonios
              </span>
              <h2 className="font-headline text-[28px] leading-[34px] md:text-[40px] md:leading-[48px] tracking-[-0.5px] md:tracking-[-0.75px] font-bold text-on-surface text-balance">
                Lo que dicen marcas y alumnos
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-stretch">
              {TESTIMONIALS.map((item) => (
                <article
                  key={item.id}
                  className="reveal-card h-full flex flex-col justify-between gap-6 p-6 md:p-8 rounded-2xl bg-surface-container border border-outline hover:border-outline-variant transition-colors duration-200"
                >
                  <p className="font-body text-sm md:text-base text-on-surface-variant leading-relaxed text-pretty">
                    {item.quote}
                  </p>
                  <header className="flex flex-col gap-1 pt-4 border-t border-outline">
                    <h3 className="font-title text-base md:text-lg font-semibold text-on-surface">
                      {item.author}
                    </h3>
                    <p className="font-body text-sm text-on-surface-variant">{item.role}</p>
                  </header>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* 8. FAQ Section */}
        <section id="faq" className="py-12 md:py-24 bg-surface-container/30 border-b border-outline">
          <div className="max-w-4xl mx-auto px-6 md:px-12 flex flex-col gap-8">
            <div className="flex flex-col gap-2">
              <span className="font-label text-xs md:text-sm font-medium text-accent uppercase tracking-widest">
                Preguntas Frecuentes
              </span>
              <h2 className="font-headline text-[28px] leading-[34px] md:text-[40px] md:leading-[48px] tracking-[-0.5px] md:tracking-[-0.75px] font-bold text-on-surface text-balance">
                Resolvemos tus dudas antes de empezar
              </h2>
            </div>

            <div className="flex flex-col gap-3">
              {FAQS.map((faq) => {
                const isOpen = !!openFaqIds[faq.id];
                return (
                  <div
                    key={faq.id}
                    className={`rounded-xl bg-surface-container border transition-colors duration-150 ${
                      isOpen ? 'border-outline-variant' : 'border-outline'
                    }`}
                  >
                    <button
                      type="button"
                      aria-expanded={isOpen}
                      aria-controls={`${faq.id}-answer`}
                      onClick={() => toggleFaq(faq.id)}
                      className="w-full flex items-center justify-between gap-4 p-5 md:p-6 text-left cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent rounded-xl"
                    >
                      <span className="font-title text-base md:text-lg font-semibold text-on-surface">
                        {faq.question}
                      </span>
                      <ChevronDown
                        className={`w-5 h-5 text-on-surface-variant shrink-0 transition-transform duration-200 ${
                          isOpen ? 'rotate-180' : ''
                        }`}
                        aria-hidden="true"
                      />
                    </button>
                    {isOpen && (
                      <div
                        id={`${faq.id}-answer`}
                        className="px-5 md:px-6 pb-5 md:pb-6 border-t border-outline/60"
                      >
                        <p className="font-body text-sm md:text-base text-on-surface-variant pt-4 leading-relaxed">
                          {faq.answer}
                        </p>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </section>
      </main>

      {/* 9. Footer */}
      <footer id="contacto" className="relative z-10 bg-surface-container border-t border-outline pt-12 md:pt-16 pb-20">
        <div className="max-w-7xl mx-auto px-6 md:px-12 flex flex-col gap-10">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-8 md:gap-10">
            <div className="md:col-span-5 flex flex-col gap-4">
              <BrandLogo />
              <p className="font-body text-sm text-on-surface-variant max-w-sm leading-relaxed">
                Estudio creativo de producción comercial, performance marketing y academia digital
                para marcas y creadores ambiciosos.
              </p>
              <div className="flex flex-wrap items-center gap-3 pt-2">
                <a
                  href="https://wa.me/525500000000"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded bg-accent text-on-accent font-label text-sm font-semibold hover:bg-accent-hover transition-colors duration-150 whitespace-nowrap shrink-0"
                >
                  <MessageCircle className="w-4 h-4" aria-hidden="true" />
                  <span>Hablar por WhatsApp</span>
                </a>
                <button
                  type="button"
                  onClick={() => {
                    soundEngine.playClick(640);
                    onSelectServiceQuote();
                  }}
                  className="inline-flex items-center justify-center px-5 py-2.5 rounded bg-background text-on-surface border border-outline hover:border-outline-variant font-label text-sm font-semibold transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer"
                >
                  Cotizar Proyecto
                </button>
              </div>
            </div>

            <div className="md:col-span-3 flex flex-col gap-2.5">
              <span className="font-label text-sm font-semibold text-on-surface">Navegación</span>
              <a
                href="#servicios"
                className="font-body text-sm text-on-surface-variant hover:text-on-surface w-fit"
              >
                Servicios
              </a>
              <a
                href="#portafolio"
                className="font-body text-sm text-on-surface-variant hover:text-on-surface w-fit"
              >
                Galería 3D
              </a>
              <a
                href="#cursos"
                className="font-body text-sm text-on-surface-variant hover:text-on-surface w-fit"
              >
                Cursos &amp; Masterclasses
              </a>
              <a
                href="#faq"
                className="font-body text-sm text-on-surface-variant hover:text-on-surface w-fit"
              >
                Preguntas Frecuentes
              </a>
            </div>

            <div className="md:col-span-4 flex flex-col gap-2.5">
              <span className="font-label text-sm font-semibold text-on-surface">
                Contacto &amp; Redes
              </span>
              <a
                href="mailto:hola@godigital.co"
                className="font-body text-sm text-on-surface-variant hover:text-on-surface w-fit"
              >
                hola@godigital.co
              </a>
              <span className="font-body text-sm text-on-surface-variant">
                Ciudad de México · Madrid (Remoto Global)
              </span>
              <div className="flex items-center gap-4 pt-2">
                <button
                  type="button"
                  onClick={() => onNotify('Instagram @godigital.co — Portafolio visual actualizado.')}
                  className="font-label text-xs font-medium text-on-surface-variant hover:text-accent transition-colors duration-150 cursor-pointer"
                >
                  Instagram
                </button>
                <button
                  type="button"
                  onClick={() => onNotify('LinkedIn Go Digital — Casos de éxito y vacantes.')}
                  className="font-label text-xs font-medium text-on-surface-variant hover:text-accent transition-colors duration-150 cursor-pointer"
                >
                  LinkedIn
                </button>
                <button
                  type="button"
                  onClick={() => onNotify('YouTube Go Digital — Tutoriales semanales de producción y Ads.')}
                  className="font-label text-xs font-medium text-on-surface-variant hover:text-accent transition-colors duration-150 cursor-pointer"
                >
                  YouTube
                </button>
              </div>
            </div>
          </div>

          <div className="pt-6 border-t border-outline flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <p className="font-body text-sm text-on-surface-variant">
              © 2026 Go Digital. Todos los derechos reservados.
            </p>
            <div className="flex items-center gap-6">
              <button
                type="button"
                onClick={() => setLegalModal('privacidad')}
                className="font-body text-sm text-on-surface-variant hover:text-on-surface cursor-pointer"
              >
                Aviso de Privacidad
              </button>
              <button
                type="button"
                onClick={() => setLegalModal('terminos')}
                className="font-body text-sm text-on-surface-variant hover:text-on-surface cursor-pointer"
              >
                Términos de Servicio
              </button>
            </div>
          </div>
        </div>
      </footer>

      {/* Legal Info Modal */}
      {legalModal && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="legal-modal-title"
          className="fixed inset-0 z-50 bg-background/80 backdrop-blur-sm flex items-center justify-center p-4"
        >
          <div className="max-w-lg w-full rounded-2xl bg-surface-container border border-outline-variant p-6 md:p-8 flex flex-col gap-4">
            <div className="flex items-center justify-between gap-4">
              <h3 id="legal-modal-title" className="font-title text-lg font-semibold text-on-surface">
                {legalModal === 'privacidad' ? 'Aviso de Privacidad' : 'Términos de Servicio'}
              </h3>
              <button
                type="button"
                onClick={() => setLegalModal(null)}
                aria-label="Cerrar ventana"
                className="text-on-surface-variant hover:text-on-surface p-1 rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent cursor-pointer"
              >
                <X className="w-5 h-5" aria-hidden="true" />
              </button>
            </div>
            <p className="font-body text-sm text-on-surface-variant leading-relaxed">
              {legalModal === 'privacidad'
                ? 'En Go Digital protegemos tus datos personales y la información comercial de tu marca. Los datos proporcionados en formularios de cotización o inscripción se utilizan exclusivamente para entregar acceso a los cursos y elaborar propuestas comerciales a medida.'
                : 'Las inscripciones en la Academia Digital incluyen acceso de por vida y garantía de reembolso de 7 días calendario. Los servicios de agencia operan bajo contrato mensual o por proyecto con entregables definidos previo al inicio.'}
            </p>
            <div className="flex justify-end pt-2">
              <button
                type="button"
                onClick={() => setLegalModal(null)}
                className="px-5 py-2 rounded bg-accent text-on-accent font-label text-sm font-semibold hover:bg-accent-hover transition-colors cursor-pointer"
              >
                Entendido
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
