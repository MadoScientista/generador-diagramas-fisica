import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { getHomePreviews } from '../ui/components/home/generatorPreviews.ts';
import { HeroShowcase } from '../ui/components/home/HeroShowcase.tsx';

interface GeneratorMeta {
  id: 'mruv' | 'fuerza' | 'plano';
  to: string;
  category: string;
  title: string;
  description: string;
  features: string[];
  cta: string;
}

const GENERATORS: GeneratorMeta[] = [
  {
    id: 'mruv',
    to: '/generador/mruv',
    category: 'Cinemática',
    title: 'MRUV',
    description:
      'Movimiento Rectilíneo Uniformemente Variado con cálculo automático de incógnitas y gráficos sincronizados.',
    features: ['x(t), v(t), a(t)', 'Vectores y móvil', 'Unidades SI'],
    cta: 'Abrir MRUV',
  },
  {
    id: 'fuerza',
    to: '/generador/fuerza',
    category: 'Dinámica',
    title: 'Fuerza',
    description:
      'Escenarios de fuerzas y diagramas de cuerpo libre (DCL) basados en las Leyes de Newton.',
    features: ['Escenario + DCL', 'Suelo y vertical', 'Fricción vs F'],
    cta: 'Abrir Fuerza',
  },
  {
    id: 'plano',
    to: '/generador/plano-cartesiano',
    category: 'Geometría',
    title: 'Plano Cartesiano',
    description:
      'Planos configurables con rangos, pasos, estilos de cuadrícula, colores y plantillas listas para usar.',
    features: ['Plantillas rápidas', 'Ejes configurables', 'SVG y PNG 2×'],
    cta: 'Abrir Plano',
  },
];

const WORKFLOW_STEPS = [
  {
    number: '01',
    title: 'Ingresa tus datos',
    description:
      'Escribe las magnitudes en la unidad que prefieras. La aplicación convierte todo al Sistema Internacional y resuelve los campos faltantes.',
  },
  {
    number: '02',
    title: 'Personaliza la vista',
    description:
      'Activa o desactiva vectores, etiquetas, valores, superficies, colores y cuadrícula viendo cada cambio al instante.',
  },
  {
    number: '03',
    title: 'Exporta en alta calidad',
    description:
      'Descarga tus diagramas y gráficos en SVG vectorial o PNG nítido, listos para guías, clases y evaluaciones.',
  },
];

const GENERATOR_CARD =
  'group flex h-full flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs transition duration-200 hover:-translate-y-1 hover:border-sky-400 hover:shadow-lg hover:shadow-sky-500/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-600';

export function HomePage() {
  const previews = useMemo(() => getHomePreviews(), []);

  return (
    <div className="space-y-12 py-8 sm:space-y-14 sm:py-10">
      {/* Hero */}
      <section className="relative overflow-hidden rounded-3xl border border-slate-200 bg-white px-6 py-8 shadow-xs sm:px-10 sm:py-12">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[linear-gradient(to_right,#e2e8f0_1px,transparent_1px),linear-gradient(to_bottom,#e2e8f0_1px,transparent_1px)] bg-[size:28px_28px] opacity-40 [mask-image:radial-gradient(ellipse_at_top_right,black_35%,transparent_80%)]"
        />

        <div className="relative grid items-center gap-8 lg:grid-cols-[1.05fr_0.95fr] lg:gap-10">
          <div className="stagger-children space-y-6">
            <div className="inline-flex items-center gap-2 rounded-full border border-sky-200 bg-sky-50 px-3 py-1 font-mono text-[11px] font-medium uppercase tracking-wider text-sky-800">
              <span className="h-1.5 w-1.5 rounded-full bg-sky-600" aria-hidden="true" />
              Exporta en · SVG y PNG
            </div>

            <div className="space-y-4">
              <h1 className="text-3xl font-bold leading-[1.15] tracking-tight text-slate-900 sm:text-4xl lg:text-[2.65rem]">
                Genera tus diagramas de física{' '}
                <span className="text-sky-700">rápido y fácil</span>
              </h1>
              <p className="max-w-xl text-base leading-relaxed text-slate-600">
                Introduce los datos en la unidad que necesites. La aplicación resuelve incógnitas en
                el Sistema Internacional, construye vectores y gráficos en tiempo real y exporta
                diagramas vectoriales listos para tus materiales.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <Link
                to="/generador/mruv"
                className="inline-flex items-center gap-2 rounded-xl bg-sky-700 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-sky-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-600 active:translate-y-px"
              >
                Abrir MRUV
                <span aria-hidden="true">→</span>
              </Link>
              <Link
                to="/generador/fuerza"
                className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-5 py-2.5 text-sm font-semibold text-slate-700 transition hover:border-sky-400 hover:text-sky-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-600 active:translate-y-px"
              >
                Explorar Fuerza
              </Link>
            </div>

            <ul className="flex flex-wrap gap-x-6 gap-y-2 border-t border-slate-200/80 pt-5 text-xs font-medium text-slate-600">
              <li className="inline-flex items-center gap-2">
                <svg
                  className="h-4 w-4 text-sky-600"
                  viewBox="0 0 20 20"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d="M4 10.5l3.5 3.5L16 5.5" />
                </svg>
                Cálculo automático en SI
              </li>
              <li className="inline-flex items-center gap-2">
                <svg
                  className="h-4 w-4 text-sky-600"
                  viewBox="0 0 20 20"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d="M3.5 14.5l4-4 3 3 6-7" />
                </svg>
                Gráficos sincronizados
              </li>
              <li className="inline-flex items-center gap-2">
                <svg
                  className="h-4 w-4 text-sky-600"
                  viewBox="0 0 20 20"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <rect x="3" y="4" width="14" height="12" rx="2" />
                  <path d="M7 9h6M7 12h4" />
                </svg>
                100% en tu navegador
              </li>
            </ul>
          </div>

          <div className="min-w-0">
            <HeroShowcase previews={previews} />
          </div>
        </div>
      </section>

      {/* Catálogo de generadores */}
      <section aria-labelledby="generadores-heading" className="space-y-6">
        <div className="flex flex-wrap items-end justify-between gap-2">
          <div>
            <p className="font-mono text-xs font-medium uppercase tracking-wider text-sky-700">
              Herramientas
            </p>
            <h2
              id="generadores-heading"
              className="mt-1 text-2xl font-bold tracking-tight text-slate-900"
            >
              Generadores disponibles
            </h2>
          </div>
          <p className="text-sm text-slate-500">Elige un módulo para crear tu diagrama</p>
        </div>

        <div className="grid grid-cols-1 gap-5 md:grid-cols-3 stagger-children">
          {GENERATORS.map((gen) => (
            <Link key={gen.id} to={gen.to} className={GENERATOR_CARD}>
              {/* Vista previa SVG */}
              <div className="flex h-48 items-center justify-center overflow-hidden border-b border-slate-200 bg-slate-50/70 p-3">
                <div className="flex h-full w-full items-center justify-center overflow-hidden rounded-xl border border-slate-200/80 bg-white p-2 transition-transform duration-300 group-hover:scale-[1.03]">
                  {gen.id === 'mruv' && previews.mruvSvg && (
                    <div
                      role="img"
                      aria-label="Vista previa del generador MRUV"
                      className="flex h-full w-full items-center justify-center [&_svg]:h-full [&_svg]:w-full"
                      dangerouslySetInnerHTML={{ __html: previews.mruvSvg }}
                    />
                  )}

                  {gen.id === 'fuerza' && (
                    <div className="grid h-full w-full grid-cols-[1.45fr_0.55fr] items-center gap-2">
                      {previews.fuerzaSvg && (
                        <div
                          role="img"
                          aria-label="Vista previa del generador de Fuerza"
                          className="flex h-full w-full items-center justify-center [&_svg]:h-full [&_svg]:w-full"
                          dangerouslySetInnerHTML={{ __html: previews.fuerzaSvg }}
                        />
                      )}
                      {previews.fuerzaDclSvg && (
                        <div
                          aria-hidden="true"
                          className="flex h-full flex-col justify-center rounded-lg border border-slate-200 bg-slate-50/70 p-1.5"
                        >
                          <span className="mb-0.5 text-center font-mono text-[9px] font-medium uppercase tracking-wider text-slate-500">
                            DCL
                          </span>
                          <div
                            className="flex min-h-0 flex-1 items-center justify-center [&_svg]:h-full [&_svg]:w-full"
                            dangerouslySetInnerHTML={{ __html: previews.fuerzaDclSvg }}
                          />
                        </div>
                      )}
                    </div>
                  )}

                  {gen.id === 'plano' && previews.planoSvg && (
                    <div
                      role="img"
                      aria-label="Vista previa del generador de Plano Cartesiano"
                      className="flex h-full w-full items-center justify-center [&_svg]:h-full [&_svg]:w-auto [&_svg]:max-w-full"
                      dangerouslySetInnerHTML={{ __html: previews.planoSvg }}
                    />
                  )}
                </div>
              </div>

              {/* Contenido */}
              <div className="flex flex-1 flex-col p-5">
                <span className="mb-2.5 w-fit rounded-full border border-sky-200/80 bg-sky-50 px-2.5 py-0.5 font-mono text-[10px] font-medium uppercase tracking-wider text-sky-700">
                  {gen.category}
                </span>
                <h3 className="text-lg font-semibold text-slate-900 transition-colors group-hover:text-sky-700">
                  {gen.title}
                </h3>
                <p className="mt-1.5 text-sm leading-relaxed text-slate-600">{gen.description}</p>

                <ul className="mt-4 flex flex-wrap gap-1.5">
                  {gen.features.map((feature) => (
                    <li
                      key={feature}
                      className="rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-600"
                    >
                      {feature}
                    </li>
                  ))}
                </ul>

                <div className="mt-auto pt-5">
                  <div className="flex items-center justify-between border-t border-slate-100 pt-4 text-sm font-semibold text-sky-700">
                    <span>{gen.cta}</span>
                    <span
                      aria-hidden="true"
                      className="transition-transform duration-200 group-hover:translate-x-1"
                    >
                      →
                    </span>
                  </div>
                </div>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Flujo de trabajo */}
      <section
        aria-labelledby="flujo-heading"
        className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs sm:p-8"
      >
        <div className="mb-6 flex flex-wrap items-end justify-between gap-2">
          <div>
            <p className="font-mono text-xs font-medium uppercase tracking-wider text-sky-700">
              Cómo funciona
            </p>
            <h2
              id="flujo-heading"
              className="mt-1 text-xl font-bold tracking-tight text-slate-900"
            >
              De los datos al diagrama en tres pasos
            </h2>
          </div>
        </div>

        <ol className="grid grid-cols-1 gap-6 md:grid-cols-3 md:gap-0 md:divide-x md:divide-slate-200">
          {WORKFLOW_STEPS.map((step, index) => (
            <li
              key={step.number}
              className={`space-y-2 ${index > 0 ? 'md:pl-7' : ''} ${index < WORKFLOW_STEPS.length - 1 ? 'md:pr-7' : ''
                }`}
            >
              <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-sky-200 bg-sky-50 font-mono text-xs font-semibold text-sky-700">
                {step.number}
              </span>
              <h3 className="text-base font-semibold text-slate-900">{step.title}</h3>
              <p className="text-sm leading-relaxed text-slate-600">{step.description}</p>
            </li>
          ))}
        </ol>
      </section>
    </div>
  );
}
