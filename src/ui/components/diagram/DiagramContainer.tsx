import { useExportSVG } from '../../../hooks/useExportSVG.ts';
import { EXPORT_BUTTON } from '../shared/styles.ts';

interface DiagramContainerProps {
  svg: string | null;
  error: string | null;
  errorDetail?: string | null;
  filename?: string;
}

export function DiagramContainer({ svg, error, errorDetail, filename }: DiagramContainerProps) {
  const { exportSVG } = useExportSVG(svg, filename);

  if (error) {
    return (
      <div className="flex h-[474px] flex-col items-center justify-center rounded-xl border border-dashed border-rose-200 italic text-rose-600">
        <div className="flex w-full items-center justify-between gap-3 px-8 pb-6 pt-6">
          <h3 className="text-base font-semibold not-italic text-slate-800">Vista previa</h3>
        </div>
        <p>{error}</p>
        {errorDetail && <p className="mt-2 text-sm text-rose-500">{errorDetail}</p>}
      </div>
    );
  }

  if (!svg) {
    return (
      <div className="flex h-[474px] flex-col items-center justify-center rounded-xl border border-dashed border-slate-300 italic text-slate-500">
        <div className="flex w-full items-center justify-between gap-3 px-8 pb-6 pt-6">
          <h3 className="text-base font-semibold not-italic text-slate-800">Vista previa</h3>
        </div>
        <p>Ingresa los valores y presiona "Generar Diagrama"</p>
      </div>
    );
  }

  return (
    <div className="flex max-h-[474px] flex-col items-center rounded-xl border border-slate-200 bg-white p-4 [&_svg]:h-auto [&_svg]:max-h-[359px] [&_svg]:w-full">
      <div className="flex w-full items-center justify-between gap-3 pb-4">
        <h3 className="text-base font-semibold text-slate-800">Vista previa</h3>
        <button onClick={exportSVG} disabled={!svg} className={EXPORT_BUTTON}>
          Exportar
        </button>
      </div>
      <div dangerouslySetInnerHTML={{ __html: svg }} />
    </div>
  );
}
