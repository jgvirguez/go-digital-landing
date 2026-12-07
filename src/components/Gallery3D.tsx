import { useState, type PointerEvent } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Grid2x2,
  Layers,
  Sparkles,
} from 'lucide-react';
import { PORTFOLIO } from '../data/catalog';
import { soundEngine } from '../utils/soundEngine';
import { ResilientImage } from './ResilientImage';

interface Gallery3DProps {
  onSelectServiceQuote: (serviceId?: string) => void;
}

const DISCIPLINES = [
  'Fotografía Editorial · Meta Ads',
  'Dirección Creativa · Reels & Comunidad',
  'Catálogo Comercial · Performance A/B',
];

export function Gallery3D({ onSelectServiceQuote }: Gallery3DProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [viewMode, setViewMode] = useState<'3d' | 'grid'>('3d');
  const [tilt, setTilt] = useState({ rx: 0, ry: 0 });
  const [dragStartX, setDragStartX] = useState<number | null>(null);

  const total = PORTFOLIO.length;

  const goTo = (index: number) => {
    const wrapped = (index + total) % total;
    setActiveIndex(wrapped);
    soundEngine.playClick(540 + wrapped * 60);
  };

  const handlePointerMove = (e: PointerEvent<HTMLDivElement>) => {
    if (viewMode !== '3d' || e.pointerType !== 'mouse') return;
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width - 0.5;
    const ny = (e.clientY - rect.top) / rect.height - 0.5;
    setTilt({ rx: -ny * 7, ry: nx * 9 });
  };

  const handlePointerLeave = () => {
    setTilt({ rx: 0, ry: 0 });
  };

  const handlePointerDown = (e: PointerEvent<HTMLDivElement>) => {
    setDragStartX(e.clientX);
  };

  const handlePointerUp = (e: PointerEvent<HTMLDivElement>) => {
    if (dragStartX === null) return;
    const delta = e.clientX - dragStartX;
    if (Math.abs(delta) > 45) {
      if (delta < 0) goTo(activeIndex + 1);
      else goTo(activeIndex - 1);
    }
    setDragStartX(null);
  };

  const activeItem = PORTFOLIO[activeIndex];

  return (
    <section
      id="portafolio"
      className="relative py-16 md:py-28 border-b border-outline overflow-hidden"
    >
      <div className="max-w-7xl mx-auto px-6 md:px-12 flex flex-col gap-10">
        {/* Exhibition Header + View Mode Switcher */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div className="flex flex-col gap-2 max-w-2xl">
            <span className="font-label text-xs md:text-sm font-medium text-accent tracking-widest uppercase">
              Sala 04 · Galería 3D de Resultados
            </span>
            <h2 className="font-headline text-[28px] leading-[34px] md:text-[42px] md:leading-[48px] tracking-[-0.5px] md:tracking-[-1px] font-bold text-on-surface text-balance">
              Obras visuales diseñadas para convertir
            </h2>
            <p className="font-body text-sm md:text-base text-on-surface-variant text-pretty">
              Recorre nuestra galería espacial de casos reales. Cada pieza combina dirección de arte
              en estudio con embudos de conversión medibles.
            </p>
          </div>

          <div
            role="tablist"
            aria-label="Modo de visualización de portafolio"
            className="inline-flex items-center gap-1.5 p-1.5 rounded-xl bg-surface-container border border-outline w-fit shrink-0"
          >
            <button
              role="tab"
              type="button"
              aria-selected={viewMode === '3d'}
              onClick={() => {
                setViewMode('3d');
                soundEngine.playClick(600);
              }}
              className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg font-label text-xs sm:text-sm font-semibold transition-colors cursor-pointer ${
                viewMode === '3d'
                  ? 'bg-accent text-on-accent'
                  : 'text-on-surface-variant hover:text-on-surface'
              }`}
            >
              <Layers className="w-4 h-4" aria-hidden="true" />
              <span>Galería 3D</span>
            </button>
            <button
              role="tab"
              type="button"
              aria-selected={viewMode === 'grid'}
              onClick={() => {
                setViewMode('grid');
                soundEngine.playClick(600);
              }}
              className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg font-label text-xs sm:text-sm font-semibold transition-colors cursor-pointer ${
                viewMode === 'grid'
                  ? 'bg-accent text-on-accent'
                  : 'text-on-surface-variant hover:text-on-surface'
              }`}
            >
              <Grid2x2 className="w-4 h-4" aria-hidden="true" />
              <span>Todas las obras</span>
            </button>
          </div>
        </div>

        {viewMode === '3d' ? (
          <div className="flex flex-col gap-8">
            {/* 3D Perspective Stage */}
            <div
              onPointerMove={handlePointerMove}
              onPointerLeave={handlePointerLeave}
              onPointerDown={handlePointerDown}
              onPointerUp={handlePointerUp}
              style={{ perspective: '1400px' }}
              className="relative h-[380px] sm:h-[460px] md:h-[520px] w-full flex items-center justify-center select-none cursor-grab active:cursor-grabbing"
            >
              {/* Subtle Floor Horizon Reflection */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-white/[0.04] to-transparent rounded-b-3xl"
              />

              {PORTFOLIO.map((item, idx) => {
                let offset = idx - activeIndex;
                if (offset > total / 2) offset -= total;
                if (offset < -total / 2) offset += total;

                const isCenter = offset === 0;
                const translateX = offset * 58;
                const translateZ = isCenter ? 40 : -220;
                const rotateY = isCenter ? tilt.ry : offset * -26;
                const rotateX = isCenter ? tilt.rx : 0;
                const scale = isCenter ? 1 : 0.78;
                const opacity = isCenter ? 1 : 0.42;

                return (
                  <div
                    key={item.id}
                    onClick={() => !isCenter && goTo(idx)}
                    style={{
                      transform: `translate3d(${translateX}%, 0, ${translateZ}px) rotateY(${rotateY}deg) rotateX(${rotateX}deg) scale(${scale})`,
                      opacity,
                      zIndex: isCenter ? 30 : 10,
                      transition:
                        isCenter && (tilt.rx !== 0 || tilt.ry !== 0)
                          ? 'transform 120ms ease-out, opacity 400ms ease'
                          : 'transform 650ms cubic-bezier(0.22, 1, 0.36, 1), opacity 500ms ease',
                    }}
                    className={`absolute w-[84%] sm:w-[68%] md:w-[56%] max-w-2xl aspect-[4/3] rounded-2xl overflow-hidden border bg-surface-container shadow-[0_30px_90px_rgba(0,0,0,0.85)] ${
                      isCenter
                        ? 'border-white/40 ring-1 ring-white/15'
                        : 'border-outline hover:border-outline-variant cursor-pointer grayscale'
                    }`}
                  >
                    <ResilientImage
                      src={item.image}
                      alt={item.imageAlt}
                      fallbackLabel={item.client}
                      className="w-full h-full object-cover block"
                    />
                    <div
                      aria-hidden="true"
                      className="absolute inset-x-0 bottom-0 h-32 bg-gradient-to-t from-black/90 via-black/45 to-transparent pointer-events-none"
                    />
                    <div className="absolute top-4 left-4 right-4 flex items-center justify-between gap-2 pointer-events-none">
                      <span className="px-2.5 py-1 rounded-full bg-black/75 border border-white/15 font-label text-[11px] font-semibold text-white tracking-wider uppercase tabular-nums">
                        Obra 0{idx + 1} / 0{total}
                      </span>
                      <span className="px-3 py-1 rounded-full bg-white text-black font-label text-xs font-bold tabular-nums">
                        {item.metric}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Museum Placard & 3D Controls */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center p-6 md:p-8 rounded-2xl bg-surface-container/90 backdrop-blur-sm border border-outline">
              <div className="lg:col-span-7 flex flex-col gap-2">
                <div className="flex flex-wrap items-center gap-3 text-xs font-label text-on-surface-variant">
                  <span className="text-accent font-semibold uppercase tracking-wider">
                    {DISCIPLINES[activeIndex]}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span className="tabular-nums">Resultado: {activeItem.metric}</span>
                </div>
                <h3 className="font-headline text-2xl md:text-3xl font-bold text-on-surface">
                  {activeItem.client}
                </h3>
                <p className="font-body text-sm md:text-base text-on-surface-variant leading-relaxed">
                  {activeItem.description}
                </p>
              </div>

              <div className="lg:col-span-5 flex flex-col sm:flex-row lg:flex-col xl:flex-row items-stretch sm:items-center lg:items-end xl:items-center justify-between lg:justify-end gap-4">
                {/* Frame Navigation */}
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    aria-label="Obra anterior"
                    onClick={() => goTo(activeIndex - 1)}
                    className="w-10 h-10 rounded-full bg-background border border-outline hover:border-accent text-on-surface flex items-center justify-center transition-colors cursor-pointer"
                  >
                    <ArrowLeft className="w-4 h-4" aria-hidden="true" />
                  </button>

                  <div className="flex items-center gap-1.5 px-2">
                    {PORTFOLIO.map((item, idx) => (
                      <button
                        key={item.id}
                        type="button"
                        aria-label={`Ver obra ${idx + 1}: ${item.client}`}
                        onClick={() => goTo(idx)}
                        className={`h-2 rounded-full transition-all duration-300 cursor-pointer ${
                          idx === activeIndex
                            ? 'w-7 bg-accent'
                            : 'w-2 bg-outline-variant hover:bg-on-surface-variant'
                        }`}
                      />
                    ))}
                  </div>

                  <button
                    type="button"
                    aria-label="Siguiente obra"
                    onClick={() => goTo(activeIndex + 1)}
                    className="w-10 h-10 rounded-full bg-background border border-outline hover:border-accent text-on-surface flex items-center justify-center transition-colors cursor-pointer"
                  >
                    <ArrowRight className="w-4 h-4" aria-hidden="true" />
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    soundEngine.playClick(680);
                    onSelectServiceQuote();
                  }}
                  className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded bg-accent text-on-accent font-label text-sm font-semibold hover:bg-accent-hover transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <Sparkles className="w-4 h-4" aria-hidden="true" />
                  <span>Quiero resultados así</span>
                </button>
              </div>
            </div>
          </div>
        ) : (
          /* Grid Overview Mode */
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-stretch">
            {PORTFOLIO.map((item) => (
              <article
                key={item.id}
                className="h-full flex flex-col justify-between rounded-2xl bg-surface-container border border-outline overflow-hidden hover:border-accent transition-all duration-300 group"
              >
                <div className="overflow-hidden border-b border-outline">
                  <ResilientImage
                    src={item.image}
                    alt={item.imageAlt}
                    fallbackLabel={item.client}
                    className="w-full aspect-[4/3] object-cover block group-hover:scale-105 transition-transform duration-500"
                  />
                </div>
                <div className="p-6 flex flex-col gap-3 flex-1">
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <h3 className="font-title text-lg font-semibold text-on-surface">
                      {item.client}
                    </h3>
                    <span className="font-label text-xs font-semibold text-accent tabular-nums whitespace-nowrap">
                      {item.metric}
                    </span>
                  </div>
                  <p className="font-body text-sm text-on-surface-variant leading-relaxed">
                    {item.description}
                  </p>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
