import { useCallback, useEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import {
  ArrowRight,
  BadgeCheck,
  Camera,
  Instagram,
  MoveHorizontal,
  Sparkles,
  TrendingUp,
} from 'lucide-react';
import {
  AFTER_PRODUCT_IMAGE,
  BEFORE_PRODUCT_IMAGE,
  HERO_STUDIO_IMAGE,
  PORTFOLIO,
} from '../data/catalog';
import { ResilientImage } from './ResilientImage';

gsap.registerPlugin(ScrollTrigger);

type ShowcaseMode = 'photo' | 'instagram';

interface BeforeAfterRevealProps {
  onSelectServiceQuote: (serviceId?: string) => void;
}

const PHOTO_METRICS = [
  { label: 'CTR en Meta Ads', before: '0.7%', after: '3.9%' },
  { label: 'Conversión en ficha', before: '1.2%', after: '4.6%' },
  { label: 'ROAS promedio', before: '1.4x', after: '4.8x' },
];

const INSTAGRAM_METRICS = [
  { label: 'Tasa de interacción', before: '0.8%', after: '6.4%' },
  { label: 'Seguidores orgánicos', before: '1,240', after: '18.4k' },
  { label: 'ROAS campañas', before: '1.1x', after: '4.8x' },
];

export function BeforeAfterReveal({ onSelectServiceQuote }: BeforeAfterRevealProps) {
  const [mode, setMode] = useState<ShowcaseMode>('photo');
  const [sliderValue, setSliderValue] = useState<number>(50);
  const [isMobileViewport, setIsMobileViewport] = useState<boolean>(false);

  const sectionRef = useRef<HTMLElement | null>(null);
  const stageRef = useRef<HTMLDivElement | null>(null);
  const beforeLayerRef = useRef<HTMLDivElement | null>(null);
  const dividerRef = useRef<HTMLDivElement | null>(null);

  const proxyRef = useRef<{ pos: number }>({ pos: 50 });
  const quickToRef = useRef<gsap.QuickToFunc | null>(null);
  const isPointerDraggingRef = useRef<boolean>(false);

  // Apply GPU-composited clip-path + transform directly to DOM without React re-renders per frame
  const applyVisualPosition = useCallback((pos: number) => {
    const clamped = Math.max(0, Math.min(100, pos));
    if (beforeLayerRef.current) {
      beforeLayerRef.current.style.clipPath = `inset(0 ${100 - clamped}% 0 0)`;
    }
    if (dividerRef.current) {
      dividerRef.current.style.transform = `translate3d(${clamped}%, 0, 0)`;
    }
  }, []);

  const animateToPosition = useCallback(
    (target: number, immediate = false) => {
      const clamped = Math.max(2, Math.min(98, target));
      setSliderValue(Math.round(clamped));

      if (immediate || !quickToRef.current) {
        proxyRef.current.pos = clamped;
        applyVisualPosition(clamped);
        return;
      }

      quickToRef.current(clamped);
    },
    [applyVisualPosition],
  );

  // Initialize GSAP quickTo for desktop cursor tracking and ScrollTrigger for mobile curtain reveal
  useEffect(() => {
    const stageEl = stageRef.current;
    const sectionEl = sectionRef.current;
    if (!stageEl || !sectionEl) return;

    applyVisualPosition(proxyRef.current.pos);

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    quickToRef.current = gsap.quickTo(proxyRef.current, 'pos', {
      duration: prefersReducedMotion ? 0.01 : 0.28,
      ease: 'power3.out',
      onUpdate: () => {
        applyVisualPosition(proxyRef.current.pos);
      },
    });

    const mm = gsap.matchMedia();

    // Mobile / Tablet vertical scroll curtain transition via ScrollTrigger
    mm.add('(max-width: 767px)', () => {
      setIsMobileViewport(true);
      if (prefersReducedMotion) {
        proxyRef.current.pos = 50;
        applyVisualPosition(50);
        return;
      }

      // Start showing mostly "Antes" (82%) and wipe across to reveal "Después" (14%) as user scrolls
      proxyRef.current.pos = 82;
      applyVisualPosition(82);

      const tween = gsap.to(proxyRef.current, {
        pos: 14,
        ease: 'none',
        onUpdate: () => {
          if (!isPointerDraggingRef.current) {
            applyVisualPosition(proxyRef.current.pos);
          }
        },
        scrollTrigger: {
          trigger: stageEl,
          start: 'top 78%',
          end: 'bottom 26%',
          scrub: 0.45,
          invalidateOnRefresh: true,
        },
      });

      return () => {
        tween.kill();
      };
    });

    // Desktop viewport detection
    mm.add('(min-width: 768px)', () => {
      setIsMobileViewport(false);
      proxyRef.current.pos = 50;
      applyVisualPosition(50);
      setSliderValue(50);
    });

    return () => {
      mm.revert();
    };
  }, [applyVisualPosition]);

  // Keep newly mounted mode layer synced with divider position & refresh ScrollTrigger
  useEffect(() => {
    applyVisualPosition(proxyRef.current.pos);
    const id = window.requestAnimationFrame(() => {
      ScrollTrigger.refresh();
    });
    return () => window.cancelAnimationFrame(id);
  }, [mode, applyVisualPosition]);

  const computePercentFromClientX = (clientX: number): number => {
    const stageEl = stageRef.current;
    if (!stageEl) return 50;
    const rect = stageEl.getBoundingClientRect();
    if (rect.width === 0) return 50;
    return ((clientX - rect.left) / rect.width) * 100;
  };

  // Desktop: slider automatically follows horizontal cursor position without clicking
  const handlePointerMove = (e: PointerEvent<HTMLDivElement>) => {
    if (e.pointerType === 'mouse' && !isMobileViewport) {
      const pct = computePercentFromClientX(e.clientX);
      animateToPosition(pct);
      return;
    }

    if (isPointerDraggingRef.current) {
      const pct = computePercentFromClientX(e.clientX);
      animateToPosition(pct, true);
    }
  };

  const handlePointerDown = (e: PointerEvent<HTMLDivElement>) => {
    if (e.pointerType === 'touch' || e.pointerType === 'pen') {
      isPointerDraggingRef.current = true;
      e.currentTarget.setPointerCapture(e.pointerId);
      const pct = computePercentFromClientX(e.clientX);
      animateToPosition(pct, true);
    }
  };

  const handlePointerUp = (e: PointerEvent<HTMLDivElement>) => {
    if (isPointerDraggingRef.current) {
      isPointerDraggingRef.current = false;
      if (e.currentTarget.hasPointerCapture(e.pointerId)) {
        e.currentTarget.releasePointerCapture(e.pointerId);
      }
    }
  };

  const handleSliderKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'ArrowLeft') {
      e.preventDefault();
      animateToPosition(proxyRef.current.pos - 8);
    } else if (e.key === 'ArrowRight') {
      e.preventDefault();
      animateToPosition(proxyRef.current.pos + 8);
    } else if (e.key === 'Home') {
      e.preventDefault();
      animateToPosition(5);
    } else if (e.key === 'End') {
      e.preventDefault();
      animateToPosition(95);
    }
  };

  const activeMetrics = mode === 'photo' ? PHOTO_METRICS : INSTAGRAM_METRICS;

  return (
    <section
      id="transformacion"
      ref={sectionRef}
      className="py-12 md:py-24 bg-surface-container/30 border-b border-outline"
    >
      <div className="max-w-7xl mx-auto px-6 md:px-12 flex flex-col gap-8">
        {/* Section Header + Interactive Mode Switcher */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div className="flex flex-col gap-2 max-w-2xl">
            <span className="font-label text-xs md:text-sm font-medium text-accent">
              Antes y Después · Prueba Visual
            </span>
            <h2 className="font-headline text-[28px] leading-[34px] md:text-[40px] md:leading-[48px] tracking-[-0.5px] md:tracking-[-0.75px] font-bold text-on-surface text-balance">
              La diferencia entre publicar y convertir
            </h2>
            <p className="font-body text-sm md:text-base text-on-surface-variant text-pretty">
              {isMobileViewport
                ? 'Haz scroll vertical para activar la cortinilla automática o arrastra horizontalmente para inspeccionar cada detalle.'
                : 'Desliza el cursor horizontalmente sobre la imagen para revelar en tiempo real la transformación de producción y estrategia.'}
            </p>
          </div>

          {/* Segmented Mode Control */}
          <div
            role="tablist"
            aria-label="Tipo de comparación antes y después"
            className="grid grid-cols-2 sm:inline-flex items-center gap-1.5 p-1.5 rounded-xl bg-surface-container border border-outline w-full sm:w-fit shrink-0"
          >
            <button
              role="tab"
              type="button"
              aria-selected={mode === 'photo'}
              onClick={() => setMode('photo')}
              className={`inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg font-label text-xs sm:text-sm font-semibold transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent whitespace-nowrap shrink-0 cursor-pointer ${
                mode === 'photo'
                  ? 'bg-accent text-on-accent'
                  : 'text-on-surface-variant hover:text-on-surface'
              }`}
            >
              <Camera className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>Fotografía Comercial</span>
            </button>
            <button
              role="tab"
              type="button"
              aria-selected={mode === 'instagram'}
              onClick={() => setMode('instagram')}
              className={`inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg font-label text-xs sm:text-sm font-semibold transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent whitespace-nowrap shrink-0 cursor-pointer ${
                mode === 'instagram'
                  ? 'bg-accent text-on-accent'
                  : 'text-on-surface-variant hover:text-on-surface'
              }`}
            >
              <Instagram className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>Instagram &amp; Ads</span>
            </button>
          </div>
        </div>

        {/* Interactive Split Comparison Viewport */}
        <div className="flex flex-col gap-4">
          <div
            ref={stageRef}
            onPointerMove={handlePointerMove}
            onPointerDown={handlePointerDown}
            onPointerUp={handlePointerUp}
            onPointerCancel={handlePointerUp}
            className="relative w-full overflow-hidden rounded-2xl border border-outline bg-background select-none touch-pan-y cursor-ew-resize"
          >
            {mode === 'photo' ? (
              <div className="relative w-full aspect-[4/3] md:aspect-[16/9]">
                {/* BASE LAYER (RIGHT SIDE): DESPUÉS — Studio Editorial Photography */}
                <div className="absolute inset-0">
                  <ResilientImage
                    src={AFTER_PRODUCT_IMAGE}
                    alt="Fotografía comercial profesional producida por Go Digital con iluminación editorial"
                    fallbackLabel="Después · Fotografía Comercial Go Digital"
                    className="w-full h-full object-cover block"
                  />
                  <div
                    aria-hidden="true"
                    className="absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-black/85 via-black/45 to-transparent pointer-events-none"
                  />
                  <div className="absolute bottom-4 right-4 md:bottom-6 md:right-6 text-right pointer-events-none">
                    <span className="block font-label text-xs font-semibold text-accent">
                      Después · Go Digital
                    </span>
                    <span className="block font-body text-xs md:text-sm text-on-surface">
                      Dirección de arte, luz editorial y retoque 8K
                    </span>
                  </div>
                </div>

                {/* TOP CLIPPED LAYER (LEFT SIDE): ANTES — Raw Amateur Photo */}
                <div
                  ref={beforeLayerRef}
                  style={{ clipPath: 'inset(0 50% 0 0)', willChange: 'clip-path' }}
                  className="absolute inset-0 z-10"
                >
                  <ResilientImage
                    src={BEFORE_PRODUCT_IMAGE}
                    alt="Fotografía amateur oscura y mal encuadrada sin dirección creativa"
                    fallbackLabel="Antes · Foto amateur sin iluminación"
                    className="w-full h-full object-cover block"
                  />
                  <div
                    aria-hidden="true"
                    className="absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-black/85 via-black/45 to-transparent pointer-events-none"
                  />
                  <div className="absolute bottom-4 left-4 md:bottom-6 md:left-6 text-left pointer-events-none">
                    <span className="block font-label text-xs font-semibold text-on-surface-variant">
                      Antes · Sin estrategia
                    </span>
                    <span className="block font-body text-xs md:text-sm text-on-surface/90">
                      Luz fría, encuadre torcido y fondo distractor
                    </span>
                  </div>
                </div>
              </div>
            ) : (
              /* MODE 2: INSTAGRAM PROFILE & META ADS BEFORE / AFTER */
              <div className="relative w-full min-h-[480px] sm:min-h-[520px] md:min-h-[540px]">
                {/* BASE LAYER (RIGHT SIDE): DESPUÉS — Optimized Instagram & Meta Ads Account */}
                <div className="w-full h-full min-h-[480px] sm:min-h-[520px] md:min-h-[540px] bg-[#0D0D10] p-5 sm:p-8 md:p-10 flex flex-col justify-between gap-6">
                  <div className="max-w-3xl mx-auto w-full flex flex-col gap-5">
                    {/* Profile Header Row */}
                    <div className="flex flex-col sm:flex-row sm:items-center gap-4 sm:gap-6">
                      <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-full p-0.5 bg-gradient-to-tr from-white via-zinc-300 to-zinc-500 shrink-0">
                        <img
                          src={AFTER_PRODUCT_IMAGE}
                          alt="Perfil optimizado Lumina Skincare"
                          referrerPolicy="no-referrer"
                          className="w-full h-full rounded-full object-cover border-2 border-[#0D0D10]"
                        />
                      </div>

                      <div className="flex-1 min-w-0 flex flex-col gap-2">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div className="flex items-center gap-1.5">
                            <span className="font-headline text-base sm:text-lg font-bold text-on-surface">
                              @luminaskincare
                            </span>
                            <BadgeCheck className="w-4 h-4 text-accent shrink-0" aria-hidden="true" />
                          </div>
                          <span className="font-label text-xs font-semibold text-accent">
                            Después · Community Manager + Meta Ads
                          </span>
                        </div>

                        <div className="grid grid-cols-3 gap-4 max-w-sm">
                          <div>
                            <span className="block font-headline text-sm sm:text-base font-bold text-on-surface tabular-nums">
                              128
                            </span>
                            <span className="block font-body text-xs text-on-surface-variant">
                              publicaciones
                            </span>
                          </div>
                          <div>
                            <span className="block font-headline text-sm sm:text-base font-bold text-on-surface tabular-nums">
                              18.4k
                            </span>
                            <span className="block font-body text-xs text-on-surface-variant">
                              seguidores
                            </span>
                          </div>
                          <div>
                            <span className="block font-headline text-sm sm:text-base font-bold text-accent tabular-nums">
                              6.4%
                            </span>
                            <span className="block font-body text-xs text-on-surface-variant">
                              engagement
                            </span>
                          </div>
                        </div>

                        <p className="font-body text-xs sm:text-sm text-on-surface/90 leading-snug">
                          Cuidado facial clínico · Resultados visibles en 14 días · Envío 24h ·{' '}
                          <span className="text-accent font-medium">luminaskincare.co/rutina</span>
                        </p>
                      </div>
                    </div>

                    {/* Cohesive Story Highlights */}
                    <div className="flex items-center gap-4 sm:gap-6 overflow-hidden py-1">
                      {['Resultados', 'Rutinas', 'Reseñas', 'Envíos'].map((label) => (
                        <div key={label} className="flex flex-col items-center gap-1.5 shrink-0">
                          <div className="w-11 h-11 sm:w-12 sm:h-12 rounded-full bg-accent-container/70 border border-accent/60 flex items-center justify-center">
                            <Sparkles className="w-4 h-4 text-accent" aria-hidden="true" />
                          </div>
                          <span className="font-label text-[11px] text-on-surface-variant">
                            {label}
                          </span>
                        </div>
                      ))}
                    </div>

                    {/* Cohesive High-Converting Editorial Grid */}
                    <div className="grid grid-cols-3 gap-2 sm:gap-3">
                      <div className="relative aspect-[4/3] rounded-lg overflow-hidden border border-accent/40 bg-surface-container">
                        <ResilientImage
                          src={AFTER_PRODUCT_IMAGE}
                          alt="Creatividad editorial principal de producto"
                          className="w-full h-full object-cover block"
                        />
                        <span className="absolute bottom-1.5 left-1.5 px-1.5 py-0.5 rounded bg-black/75 font-label text-[10px] font-semibold text-accent tabular-nums">
                          ROAS 5.1x
                        </span>
                      </div>
                      <div className="relative aspect-[4/3] rounded-lg overflow-hidden border border-outline-variant bg-surface-container">
                        <ResilientImage
                          src={PORTFOLIO[0].image}
                          alt="Campaña Lumina Skincare en feed"
                          className="w-full h-full object-cover block"
                        />
                        <span className="absolute bottom-1.5 left-1.5 px-1.5 py-0.5 rounded bg-black/75 font-label text-[10px] font-semibold text-on-surface tabular-nums">
                          Reel · 84k
                        </span>
                      </div>
                      <div className="relative aspect-[4/3] rounded-lg overflow-hidden border border-outline-variant bg-surface-container">
                        <ResilientImage
                          src={HERO_STUDIO_IMAGE}
                          alt="Behind the scenes de producción en estudio"
                          className="w-full h-full object-cover block"
                        />
                        <span className="absolute bottom-1.5 left-1.5 px-1.5 py-0.5 rounded bg-black/75 font-label text-[10px] font-semibold text-on-surface tabular-nums">
                          CTR 3.9%
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Bottom Performance Strip */}
                  <div className="max-w-3xl mx-auto w-full pt-3 border-t border-outline flex flex-wrap items-center justify-between gap-2 text-xs font-label">
                    <span className="text-on-surface-variant">
                      Feed coherente · Bio orientada a ventas · Embudos Meta Ads activos
                    </span>
                    <span className="inline-flex items-center gap-1.5 text-accent font-semibold tabular-nums">
                      <TrendingUp className="w-3.5 h-3.5" aria-hidden="true" />
                      ROAS 4.8x sostenido
                    </span>
                  </div>
                </div>

                {/* TOP CLIPPED LAYER (LEFT SIDE): ANTES — Unoptimized Instagram Account */}
                <div
                  ref={beforeLayerRef}
                  style={{ clipPath: 'inset(0 50% 0 0)', willChange: 'clip-path' }}
                  className="absolute inset-0 z-10 bg-[#121316] p-5 sm:p-8 md:p-10 flex flex-col justify-between gap-6"
                >
                  <div className="max-w-3xl mx-auto w-full flex flex-col gap-5">
                    {/* Profile Header Row (Unoptimized) */}
                    <div className="flex flex-col sm:flex-row sm:items-center gap-4 sm:gap-6">
                      <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-full p-0.5 bg-outline shrink-0">
                        <img
                          src={BEFORE_PRODUCT_IMAGE}
                          alt="Perfil sin estrategia"
                          referrerPolicy="no-referrer"
                          className="w-full h-full rounded-full object-cover grayscale-[45%] brightness-75 border-2 border-[#121316]"
                        />
                      </div>

                      <div className="flex-1 min-w-0 flex flex-col gap-2">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span className="font-headline text-base sm:text-lg font-bold text-on-surface/75">
                            @lumina.cremas_2024
                          </span>
                          <span className="font-label text-xs font-semibold text-on-surface-variant">
                            Antes · Cuenta sin estrategia
                          </span>
                        </div>

                        <div className="grid grid-cols-3 gap-4 max-w-sm">
                          <div>
                            <span className="block font-headline text-sm sm:text-base font-bold text-on-surface/75 tabular-nums">
                              42
                            </span>
                            <span className="block font-body text-xs text-on-surface-variant/75">
                              publicaciones
                            </span>
                          </div>
                          <div>
                            <span className="block font-headline text-sm sm:text-base font-bold text-on-surface/75 tabular-nums">
                              1,240
                            </span>
                            <span className="block font-body text-xs text-on-surface-variant/75">
                              seguidores
                            </span>
                          </div>
                          <div>
                            <span className="block font-headline text-sm sm:text-base font-bold text-on-surface-variant tabular-nums">
                              0.8%
                            </span>
                            <span className="block font-body text-xs text-on-surface-variant/75">
                              engagement
                            </span>
                          </div>
                        </div>

                        <p className="font-body text-xs sm:text-sm text-on-surface-variant/80 leading-snug">
                          Vendemos cremas y serums naturales. Info y precios solo por DM. Sin enlace
                          de compra.
                        </p>
                      </div>
                    </div>

                    {/* Missing Highlights Placeholder Row */}
                    <div className="flex items-center gap-4 sm:gap-6 overflow-hidden py-1 opacity-55">
                      {['Sin guía', 'Sin FAQ', 'Sin catálogo', 'Sin reseñas'].map((label) => (
                        <div key={label} className="flex flex-col items-center gap-1.5 shrink-0">
                          <div className="w-11 h-11 sm:w-12 sm:h-12 rounded-full border border-dashed border-outline-variant bg-background/50 flex items-center justify-center">
                            <span className="font-label text-xs text-on-surface-variant">—</span>
                          </div>
                          <span className="font-label text-[11px] text-on-surface-variant/75">
                            {label}
                          </span>
                        </div>
                      ))}
                    </div>

                    {/* Chaotic Low-Contrast Unaligned Grid */}
                    <div className="grid grid-cols-3 gap-2 sm:gap-3">
                      <div className="relative aspect-[4/3] rounded-lg overflow-hidden border border-outline bg-background">
                        <ResilientImage
                          src={BEFORE_PRODUCT_IMAGE}
                          alt="Foto amateur oscura en feed"
                          className="w-full h-full object-cover brightness-75 saturate-50 block"
                        />
                        <span className="absolute bottom-1.5 left-1.5 px-1.5 py-0.5 rounded bg-black/80 font-label text-[10px] text-on-surface-variant tabular-nums">
                          19 likes
                        </span>
                      </div>
                      <div className="relative aspect-[4/3] rounded-lg overflow-hidden border border-outline bg-[#1b1c20] flex flex-col items-center justify-center p-2 text-center">
                        <span className="font-body text-[11px] sm:text-xs text-on-surface-variant/75 leading-tight">
                          PROMO 10% HOY!! ESCRÍBENOS AL INBOX
                        </span>
                        <span className="absolute bottom-1.5 left-1.5 px-1.5 py-0.5 rounded bg-black/80 font-label text-[10px] text-on-surface-variant tabular-nums">
                          11 likes
                        </span>
                      </div>
                      <div className="relative aspect-[4/3] rounded-lg overflow-hidden border border-outline bg-background">
                        <ResilientImage
                          src={BEFORE_PRODUCT_IMAGE}
                          alt="Foto desenfocada sin edición"
                          className="w-full h-full object-cover scale-125 -rotate-6 brightness-65 contrast-75 saturate-50 block"
                        />
                        <span className="absolute bottom-1.5 left-1.5 px-1.5 py-0.5 rounded bg-black/80 font-label text-[10px] text-on-surface-variant tabular-nums">
                          CTR 0.6%
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Bottom Unoptimized Strip */}
                  <div className="max-w-3xl mx-auto w-full pt-3 border-t border-outline flex flex-wrap items-center justify-between gap-2 text-xs font-label">
                    <span className="text-on-surface-variant/80">
                      Publicaciones esporádicas · Sin pauta estructurada · Baja confianza visual
                    </span>
                    <span className="text-on-surface-variant font-semibold tabular-nums">
                      ROAS 1.1x (sin retorno)
                    </span>
                  </div>
                </div>
              </div>
            )}

            {/* GPU-COMPOSITED VERTICAL DIVIDER & INTERACTIVE HANDLE */}
            <div
              ref={dividerRef}
              style={{ transform: 'translate3d(50%, 0, 0)', willChange: 'transform' }}
              className="absolute inset-0 z-20 pointer-events-none"
            >
              <div className="absolute top-0 bottom-0 left-0 -ml-px w-0.5 bg-accent shadow-[0_0_16px_rgba(255,255,255,0.45)]" />
              <div
                role="slider"
                tabIndex={0}
                aria-label="Deslizador comparador antes y después"
                aria-valuemin={0}
                aria-valuemax={100}
                aria-valuenow={sliderValue}
                onKeyDown={handleSliderKeyDown}
                className="pointer-events-auto absolute top-1/2 left-0 -translate-x-1/2 -translate-y-1/2 w-11 h-11 rounded-full bg-background/95 border-2 border-accent text-accent shadow-lg flex items-center justify-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-background"
              >
                <MoveHorizontal className="w-5 h-5" aria-hidden="true" />
              </div>
            </div>
          </div>

          {/* Quick-Snap Controls & Interactive Hint Bar */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs font-label text-on-surface-variant">
            <span>
              {isMobileViewport
                ? 'Revelado automático sincronizado al scroll vertical · También puedes arrastrar con el dedo'
                : 'Seguimiento automático del cursor activo · Mueve el puntero de izquierda a derecha'}
            </span>
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => animateToPosition(92)}
                className="px-3 py-1.5 rounded bg-surface-container border border-outline hover:border-outline-variant text-on-surface-variant hover:text-on-surface transition-colors cursor-pointer whitespace-nowrap"
              >
                Ver Antes
              </button>
              <button
                type="button"
                onClick={() => animateToPosition(50)}
                className="px-3 py-1.5 rounded bg-surface-container border border-outline hover:border-outline-variant text-on-surface-variant hover:text-on-surface transition-colors cursor-pointer tabular-nums whitespace-nowrap"
              >
                50 / 50
              </button>
              <button
                type="button"
                onClick={() => animateToPosition(8)}
                className="px-3 py-1.5 rounded bg-surface-container border border-outline hover:border-accent text-on-surface hover:text-accent transition-colors cursor-pointer whitespace-nowrap"
              >
                Ver Después
              </button>
            </div>
          </div>
        </div>

        {/* Quantified Before -> After Impact Strip + Direct CTA */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center p-6 md:p-8 rounded-2xl bg-surface-container border border-outline">
          <div className="lg:col-span-8 grid grid-cols-1 sm:grid-cols-3 gap-6">
            {activeMetrics.map((metric) => (
              <div key={metric.label} className="flex flex-col gap-1">
                <span className="font-label text-xs text-on-surface-variant">{metric.label}</span>
                <div className="flex items-baseline gap-2 tabular-nums">
                  <span className="font-body text-sm text-on-surface-variant line-through">
                    {metric.before}
                  </span>
                  <ArrowRight className="w-3.5 h-3.5 text-accent shrink-0" aria-hidden="true" />
                  <span className="font-headline text-xl md:text-2xl font-bold text-on-surface">
                    {metric.after}
                  </span>
                </div>
              </div>
            ))}
          </div>

          <div className="lg:col-span-4 flex lg:justify-end">
            <button
              type="button"
              onClick={() =>
                onSelectServiceQuote(mode === 'photo' ? 'fotografia' : 'community')
              }
              className="w-full lg:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 rounded bg-accent text-on-accent font-label text-sm font-semibold hover:bg-accent-hover transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent whitespace-nowrap shrink-0 cursor-pointer"
            >
              <span>Transformar mi marca</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
