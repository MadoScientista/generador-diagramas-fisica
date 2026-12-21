import { useExportSVG } from '../../../hooks/useExportSVG.ts';
import { CollapsibleCard } from '../shared/CollapsibleCard.tsx';
import { EXPORT_BUTTON } from '../shared/styles.ts';

interface GraphCardProps {
  title: string;
  svg: string;
  filename: string;
  defaultOpen?: boolean;
}

export function GraphCard({ title, svg, filename, defaultOpen = false }: GraphCardProps) {
  const { exportSVG } = useExportSVG(svg, filename);

  return (
    <CollapsibleCard title={title} defaultOpen={defaultOpen}>
      <div className="flex flex-col gap-3">
        <div className="flex w-full justify-center [&_svg]:h-[400px] [&_svg]:w-[400px]" dangerouslySetInnerHTML={{ __html: svg }} />
        <button onClick={exportSVG} className={`${EXPORT_BUTTON} self-start`}>
          Exportar
        </button>
      </div>
    </CollapsibleCard>
  );
}
