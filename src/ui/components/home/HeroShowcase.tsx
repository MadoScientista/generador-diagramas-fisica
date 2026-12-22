import { useState } from 'react';
import { Link } from 'react-router-dom';
import type { HomePreviews } from './generatorPreviews.ts';

type PreviewTabId = 'mruv' | 'fuerza' | 'plano';

interface ShowcaseTab {
  id: PreviewTabId;
  label: string;
  to: string;
  caption: string;
  formula: string;
}

const TABS: ShowcaseTab[] = [
  {
    id: 'mruv',
    label: 'MRUV',
    to: '/generador/mruv',
    caption: 'xi = 10 m · vi = 10 m/s · a = 1 m/s² · t = 10 s',
    formula: 'Cinemática',
  },
  {
    id: 'fuerza',
    label: 'Fuerza',
    to: '/generador/fuerza',
    caption: 'm = 2 kg · F = 12 N · μs = 0,2 · μk = 0,15',
    formula: 'Escenario + DCL',
  },
  {
    id: 'plano',
    label: 'Plano',
    to: '/generador/plano-cartesiano',
    caption: 'Ejes x(m), y(m) · rango [-6, 6] · paso 2',
    formula: 'Geometría',
  },
];

interface HeroShowcaseProps {
  previews: HomePreviews;
}

export function HeroShowcase({ previews }: HeroShowcaseProps) {
  const [activeId, setActiveId] = useState<PreviewTabId>('mruv');
  const activeTab = TABS.find((t) => t.id === activeId) ?? TABS[0];

  return (
    <div className="flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xl shadow-slate-900/5">
      {/* Cabecera de la vista previa */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 bg-slate-50/90 px-4 py-3">
        <div
          role="tablist"
          aria-label="Vista previa de generadores"
          className="inline-flex rounded-lg border border-slate-200 bg-white p-0.5 shadow-xs"
        >
          {TABS.map((tab) => {
            const isActive = tab.id === activeId;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => setActiveId(tab.id)}
                className={`cursor-pointer rounded-md px-3 py-1 text-xs font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-600 ${
                  isActive
                    ? 'bg-sky-700 text-white shadow-xs'
                    : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        <span className="font-mono text-[11px] font-medium uppercase tracking-wider text-slate-500">
          {activeTab.formula}
        </span>
      </div>

      {/* Lienzo del diagrama real */}
      <div
        key={activeId}
        role="tabpanel"
        aria-label={`Vista previa de ${activeTab.label}`}
        className="flex h-[260px] items-center justify-center bg-white p-4 sm:h-[290px]"
        style={{ animation: 'rise 0.25s ease both' }}
      >
        {activeId === 'mruv' && previews.mruvSvg && (
          <div
            role="img"
            aria-label="Ejemplo de diagrama MRUV generado"
            className="flex h-full w-full items-center justify-center [&_svg]:h-full [&_svg]:w-full"
            dangerouslySetInnerHTML={{ __html: previews.mruvSvg }}
          />
        )}

        {activeId === 'fuerza' && (
          <div className="grid h-full w-full grid-cols-1 items-center gap-3 sm:grid-cols-[1.35fr_0.65fr]">
            {previews.fuerzaSvg && (
              <div
                role="img"
                aria-label="Ejemplo de escenario de fuerza generado"
                className="flex h-full w-full items-center justify-center [&_svg]:h-full [&_svg]:w-full"
                dangerouslySetInnerHTML={{ __html: previews.fuerzaSvg }}
              />
            )}
            {previews.fuerzaDclSvg && (
              <div className="hidden h-full flex-col justify-center rounded-xl border border-slate-200 bg-slate-50/70 p-2 sm:flex">
                <span className="mb-1 text-center font-mono text-[10px] font-medium uppercase tracking-wider text-slate-500">
                  DCL
                </span>
                <div
                  role="img"
                  aria-label="Ejemplo de diagrama de cuerpo libre generado"
                  className="flex min-h-0 flex-1 items-center justify-center [&_svg]:h-full [&_svg]:w-full"
                  dangerouslySetInnerHTML={{ __html: previews.fuerzaDclSvg }}
                />
              </div>
            )}
          </div>
        )}

        {activeId === 'plano' && previews.planoSvg && (
          <div
            role="img"
            aria-label="Ejemplo de plano cartesiano generado"
            className="flex h-full w-full items-center justify-center [&_svg]:h-full [&_svg]:w-auto [&_svg]:max-w-full"
            dangerouslySetInnerHTML={{ __html: previews.planoSvg }}
          />
        )}
      </div>

      {/* Pie con parámetros y enlace directo */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-200 bg-slate-50/70 px-4 py-2.5">
        <p className="font-mono text-[11px] text-slate-600">{activeTab.caption}</p>
        <Link
          to={activeTab.to}
          className="inline-flex items-center gap-1 text-xs font-semibold text-sky-700 transition-colors hover:text-sky-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-600"
        >
          Abrir
          <span aria-hidden="true">→</span>
        </Link>
      </div>
    </div>
  );
}
