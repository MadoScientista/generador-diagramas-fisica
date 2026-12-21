import { useState, useCallback } from 'react';
import { useExportSVG } from '../../../hooks/useExportSVG.ts';
import { useExportPNG } from '../../../hooks/useExportPNG.ts';
import { EXPORT_BUTTON } from '../shared/styles.ts';

interface GraphTab {
  id: string;
  title: string;
  svg: string;
  filename: string;
}

export interface ScenarioTab {
  id: string;
  label: string;
}

interface ExportAction {
  label: string;
  svg: string | null;
  filename: string;
}

interface DiagramSectionProps {
  svg: string | null;
  dclSvg?: string | null;
  error: string | null;
  errorDetail?: string | null;
  diagramFilename?: string;
  graphs: GraphTab[];
  scenarioTabs?: ScenarioTab[];
  activeScenario?: string;
  onScenarioChange?: (id: string) => void;
  placeholder?: string;
  noGraphsMessage?: string;
  diagramTabLabel?: string;
  graphsTabLabel?: string;
  exportButtons?: ExportAction[];
}

const VIEW_TAB =
  'cursor-pointer rounded-full px-5 py-1.5 text-[13px] font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-600';
const VIEW_TAB_ACTIVE = 'bg-white text-slate-900 shadow-sm';
const VIEW_TAB_IDLE = 'text-slate-500 hover:text-slate-800';

const SUB_TAB =
  'cursor-pointer -mb-px border-b-2 px-4 py-2 text-xs font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-600';
const SUB_TAB_ACTIVE = 'border-sky-600 font-semibold text-sky-700';
const SUB_TAB_IDLE =
  'border-transparent text-slate-600 hover:border-slate-300 hover:text-slate-900';

const PLACEHOLDER = 'flex min-h-[440px] flex-1 flex-col items-center justify-center gap-1 p-8 text-center text-sm text-slate-500';
const SVG_PANE = 'flex flex-1 [&>div]:h-full [&>div]:w-full [&_svg]:h-full [&_svg]:w-full';

function pngName(name: string): string {
  return name.replace(/\.svg$/i, '.png');
}

function DiagramExportButton({ label, svg, filename }: ExportAction) {
  const { exportPNG, isReady } = useExportPNG(svg, filename);
  return (
    <button onClick={exportPNG} disabled={!isReady} className={EXPORT_BUTTON}>
      {label}
    </button>
  );
}

export function DiagramSection({
  svg,
  dclSvg,
  error,
  errorDetail,
  diagramFilename = 'diagrama.svg',
  graphs,
  scenarioTabs,
  activeScenario,
  onScenarioChange,
  placeholder,
  noGraphsMessage = 'No hay graficos disponibles para este generador',
  diagramTabLabel = 'Diagrama',
  graphsTabLabel = 'Gráficos',
  exportButtons,
}: DiagramSectionProps) {
  const [activeTab, setActiveTab] = useState<'diagram' | 'graphs'>('diagram');
  const [activeGraphTab, setActiveGraphTab] = useState(graphs[0]?.id ?? '');

  const { exportSVG: exportDiagram } = useExportSVG(svg, diagramFilename);
  const { exportPNG: exportDiagramPNG } = useExportPNG(svg, pngName(diagramFilename));
  const activeGraph = graphs.find((g) => g.id === activeGraphTab);
  const { exportSVG: exportGraph, isReady: graphReady } = useExportSVG(
    activeGraph?.svg ?? null,
    activeGraph?.filename,
  );
  const { exportPNG: exportGraphPNG } = useExportPNG(
    activeGraph?.svg ?? null,
    activeGraph?.filename ? pngName(activeGraph.filename) : 'grafico.png',
  );

  const handleExportSVG = useCallback(() => {
    if (activeTab === 'diagram') {
      exportDiagram();
    } else {
      exportGraph();
    }
  }, [activeTab, exportDiagram, exportGraph]);

  const handleExportPNG = useCallback(() => {
    if (activeTab === 'diagram') {
      exportDiagramPNG();
    } else {
      exportGraphPNG();
    }
  }, [activeTab, exportDiagramPNG, exportGraphPNG]);

  const isExportDisabled = activeTab === 'diagram' ? !svg : !graphReady;

  const handleViewTabKeyDown = useCallback((e: React.KeyboardEvent) => {
    if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
      e.preventDefault();
      setActiveTab((prev) => (prev === 'diagram' ? 'graphs' : 'diagram'));
    }
  }, []);

  const handleSubTabKeyDown = useCallback(
    (e: React.KeyboardEvent, id: string) => {
      if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
        e.preventDefault();
        const ids = graphs.map((g) => g.id);
        const idx = ids.indexOf(id);
        const next =
          e.key === 'ArrowLeft'
            ? (idx - 1 + ids.length) % ids.length
            : (idx + 1) % ids.length;
        setActiveGraphTab(ids[next]);
      }
    },
    [graphs],
  );

  const handleScenarioTabKeyDown = useCallback(
    (e: React.KeyboardEvent, id: string) => {
      if (!scenarioTabs || !onScenarioChange) return;
      if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
        e.preventDefault();
        const ids = scenarioTabs.map((t) => t.id);
        const idx = ids.indexOf(id);
        const next =
          e.key === 'ArrowLeft'
            ? (idx - 1 + ids.length) % ids.length
            : (idx + 1) % ids.length;
        onScenarioChange(ids[next]);
      }
    },
    [scenarioTabs, onScenarioChange],
  );

  return (
    <div className="flex w-full flex-1 animate-rise flex-col overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm motion-reduce:animate-none">
      <div className="flex flex-wrap items-center gap-3 px-5 py-4">
        <div className="flex rounded-full border border-slate-200 bg-slate-100 p-1" role="tablist" aria-label="Modo de visualización">
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'diagram'}
            className={`${VIEW_TAB} ${activeTab === 'diagram' ? VIEW_TAB_ACTIVE : VIEW_TAB_IDLE}`}
            onClick={() => setActiveTab('diagram')}
            onKeyDown={handleViewTabKeyDown}
          >
            {diagramTabLabel}
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'graphs'}
            className={`${VIEW_TAB} ${activeTab === 'graphs' ? VIEW_TAB_ACTIVE : VIEW_TAB_IDLE}`}
            onClick={() => setActiveTab('graphs')}
            onKeyDown={handleViewTabKeyDown}
          >
            {graphsTabLabel}
          </button>
        </div>
        <div className="ml-auto flex flex-wrap items-center gap-2">
          {activeTab === 'diagram' && exportButtons && exportButtons.length > 0 ? (
            exportButtons.map((action) => (
              <DiagramExportButton key={action.label} {...action} />
            ))
          ) : (
            <>
              <button onClick={handleExportSVG} disabled={isExportDisabled} className={EXPORT_BUTTON}>
                Exportar SVG
              </button>
              <button onClick={handleExportPNG} disabled={isExportDisabled} className={EXPORT_BUTTON}>
                Exportar PNG
              </button>
            </>
          )}
        </div>
      </div>

      <div className="flex flex-1 flex-col">
        {activeTab === 'diagram' ? (
          <>
            <div
              className="flex flex-wrap gap-1 border-b border-slate-200 px-5"
              role={scenarioTabs ? 'tablist' : undefined}
              aria-label={scenarioTabs ? 'Escenario' : undefined}
            >
              {scenarioTabs ? (
                scenarioTabs.map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={tab.id === activeScenario}
                    className={`${SUB_TAB} ${tab.id === activeScenario ? SUB_TAB_ACTIVE : SUB_TAB_IDLE}`}
                    onClick={() => onScenarioChange?.(tab.id)}
                    onKeyDown={(e) => handleScenarioTabKeyDown(e, tab.id)}
                  >
                    {tab.label}
                  </button>
                ))
              ) : (
                <span className={`${SUB_TAB} ${SUB_TAB_ACTIVE} cursor-default`}>Vista previa</span>
              )}
            </div>
            {error ? (
              <div className={`${PLACEHOLDER} text-rose-600`}>
                <p>{error}</p>
                {errorDetail && <p className="mt-2 text-xs text-rose-500">{errorDetail}</p>}
              </div>
            ) : placeholder ? (
              <div className={PLACEHOLDER}>
                <p>{placeholder}</p>
              </div>
            ) : !svg ? (
              <div className={PLACEHOLDER}>
                <p>Ajusta los valores para generar el diagrama</p>
              </div>
            ) : dclSvg ? (
              <div className="flex min-h-[440px] flex-1 flex-col p-4">
                <div className="flex flex-1 flex-col gap-4 md:flex-row">
                  <div className={`${SVG_PANE} overflow-hidden rounded-xl border border-slate-200 p-1`}>
                    <div dangerouslySetInnerHTML={{ __html: svg! }} />
                  </div>
                  <div className={`${SVG_PANE} overflow-hidden rounded-xl border border-slate-200 p-1`}>
                    <div dangerouslySetInnerHTML={{ __html: dclSvg }} />
                  </div>
                </div>
              </div>
            ) : (
              <div className="flex min-h-[440px] flex-1 flex-col p-4">
                <div className={SVG_PANE}>
                  <div dangerouslySetInnerHTML={{ __html: svg }} />
                </div>
              </div>
            )}
          </>
        ) : graphs.length === 0 ? (
          <div className={PLACEHOLDER}>
            <p>{noGraphsMessage}</p>
          </div>
        ) : (
          <>
            <div className="flex flex-wrap gap-1 border-b border-slate-200 px-5" role="tablist" aria-label="Tipo de gráfico">
              {graphs.map((g) => (
                <button
                  key={g.id}
                  type="button"
                  role="tab"
                  aria-selected={g.id === activeGraphTab}
                  className={`${SUB_TAB} ${g.id === activeGraphTab ? SUB_TAB_ACTIVE : SUB_TAB_IDLE}`}
                  onClick={() => setActiveGraphTab(g.id)}
                  onKeyDown={(e) => handleSubTabKeyDown(e, g.id)}
                >
                  {g.title}
                </button>
              ))}
            </div>
            {activeGraph && (
              <div className="flex justify-center p-4">
                <div
                  className="flex w-full justify-center [&_svg]:h-[400px] [&_svg]:w-[400px]"
                  dangerouslySetInnerHTML={{ __html: activeGraph.svg }}
                />
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
