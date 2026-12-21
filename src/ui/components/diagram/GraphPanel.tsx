import { useState } from 'react';
import { useExportSVG } from '../../../hooks/useExportSVG.ts';
import { CollapsibleCard } from '../shared/CollapsibleCard.tsx';
import { EXPORT_BUTTON } from '../shared/styles.ts';

interface GraphPanelProps {
  graphs: { id: string; title: string; svg: string; filename: string }[];
  disabled?: boolean;
}

const TAB = 'cursor-pointer border-b-2 border-transparent px-4 py-2 text-xs transition-colors hover:text-slate-700';
const TAB_ACTIVE = 'border-sky-600 font-medium text-sky-700';
const TAB_IDLE = 'text-slate-400';

export function GraphPanel({ graphs, disabled = false }: GraphPanelProps) {
  const [activeTab, setActiveTab] = useState(graphs[0]?.id ?? '');
  const active = graphs.find((g) => g.id === activeTab);
  const { exportSVG, isReady } = useExportSVG(active?.svg ?? null, active?.filename);

  return (
    <CollapsibleCard title="Gráficos" defaultOpen={false}>
      {disabled ? (
        <p className="p-8 text-center italic text-slate-400">Ingrese datos del diagrama</p>
      ) : (
        <div className="flex flex-col">
          <div className="flex gap-1 border-b border-slate-200">
            {graphs.map((g) => (
              <button
                key={g.id}
                type="button"
                className={`${TAB} ${g.id === activeTab ? TAB_ACTIVE : TAB_IDLE}`}
                onClick={() => setActiveTab(g.id)}
              >
                {g.title}
              </button>
            ))}
          </div>
          <div className="flex flex-col items-center gap-3 p-6">
            {active && (
              <>
                <div className="flex w-full justify-center [&_svg]:h-[400px] [&_svg]:w-[400px]" dangerouslySetInnerHTML={{ __html: active.svg }} />
                <button onClick={exportSVG} disabled={!isReady} className={EXPORT_BUTTON}>
                  Exportar
                </button>
              </>
            )}
          </div>
        </div>
      )}
    </CollapsibleCard>
  );
}
