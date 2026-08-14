import { useState, useCallback } from 'react';
import { useExportSVG } from '../../../hooks/useExportSVG.ts';
import { useExportPNG } from '../../../hooks/useExportPNG.ts';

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
  sceneSvg?: string | null;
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

function pngName(name: string): string {
  return name.replace(/\.svg$/i, '.png');
}

function DiagramExportButton({ label, svg, filename }: ExportAction) {
  const { exportPNG, isReady } = useExportPNG(svg, filename);
  return (
    <button onClick={exportPNG} disabled={!isReady} className="export-button">
      {label}
    </button>
  );
}

export function DiagramSection({
  svg,
  sceneSvg,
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
    <div className="diagram-section-card">
      <div className="card-header">
        <div className="view-switcher-inner" role="tablist" aria-label="Modo de visualización">
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'diagram'}
            className={`view-tab${activeTab === 'diagram' ? ' active' : ''}`}
            onClick={() => setActiveTab('diagram')}
            onKeyDown={handleViewTabKeyDown}
          >
            {diagramTabLabel}
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'graphs'}
            className={`view-tab${activeTab === 'graphs' ? ' active' : ''}`}
            onClick={() => setActiveTab('graphs')}
            onKeyDown={handleViewTabKeyDown}
          >
            {graphsTabLabel}
          </button>
        </div>
        <div className="export-actions">
          {activeTab === 'diagram' && exportButtons && exportButtons.length > 0 ? (
            exportButtons.map((action) => (
              <DiagramExportButton key={action.label} {...action} />
            ))
          ) : (
            <>
              <button onClick={handleExportSVG} disabled={isExportDisabled} className="export-button">
                Exportar SVG
              </button>
              <button onClick={handleExportPNG} disabled={isExportDisabled} className="export-button">
                Exportar PNG
              </button>
            </>
          )}
        </div>
      </div>

      <div className="card-body">
        {activeTab === 'diagram' ? (
          <>
            <div className="sub-tabs" role={scenarioTabs ? 'tablist' : undefined} aria-label={scenarioTabs ? 'Escenario' : undefined}>
              {scenarioTabs ? (
                scenarioTabs.map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={tab.id === activeScenario}
                    className={`sub-tab${tab.id === activeScenario ? ' active' : ''}`}
                    onClick={() => onScenarioChange?.(tab.id)}
                    onKeyDown={(e) => handleScenarioTabKeyDown(e, tab.id)}
                  >
                    {tab.label}
                  </button>
                ))
              ) : (
                <span className="sub-tab active sub-tab--label">Vista previa</span>
              )}
            </div>
            {error ? (
              <div className="diagram-section-placeholder placeholder-error">
                <p>{error}</p>
                {errorDetail && <p className="diagram-error-detail">{errorDetail}</p>}
              </div>
            ) : placeholder ? (
              <div className="diagram-section-placeholder">
                <p>{placeholder}</p>
              </div>
            ) : !svg ? (
              <div className="diagram-section-placeholder">
                <p>Ajusta los valores para generar el diagrama</p>
              </div>
            ) : sceneSvg && dclSvg ? (
              <div className="diagram-section-body">
                <div className="diagram-section-split">
                  <div className="diagram-section-svg">
                    <div dangerouslySetInnerHTML={{ __html: sceneSvg }} />
                  </div>
                  <div className="diagram-section-svg">
                    <div dangerouslySetInnerHTML={{ __html: dclSvg }} />
                  </div>
                </div>
              </div>
            ) : (
              <div className="diagram-section-body">
                <div className="diagram-section-svg">
                  <div dangerouslySetInnerHTML={{ __html: svg }} />
                </div>
              </div>
            )}
          </>
        ) : graphs.length === 0 ? (
          <div className="diagram-section-placeholder">
            <p>{noGraphsMessage}</p>
          </div>
        ) : (
          <>
            <div className="sub-tabs" role="tablist" aria-label="Tipo de gráfico">
              {graphs.map((g) => (
                <button
                  key={g.id}
                  type="button"
                  role="tab"
                  aria-selected={g.id === activeGraphTab}
                  className={`sub-tab${g.id === activeGraphTab ? ' active' : ''}`}
                  onClick={() => setActiveGraphTab(g.id)}
                  onKeyDown={(e) => handleSubTabKeyDown(e, g.id)}
                >
                  {g.title}
                </button>
              ))}
            </div>
            {activeGraph && (
              <div className="graph-panel-body">
                <div className="graph-svg-container" dangerouslySetInnerHTML={{ __html: activeGraph.svg }} />
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
