import { useExportSVG } from '../../../hooks/useExportSVG.ts';
import { useExportPNG } from '../../../hooks/useExportPNG.ts';
import { EXPORT_BUTTON } from '../shared/styles.ts';

interface PlanoCartesianoCardProps {
  svg: string | null;
  error: string | null;
}

export function PlanoCartesianoCard({ svg, error }: PlanoCartesianoCardProps) {
  const { exportSVG } = useExportSVG(svg, 'plano-cartesiano.svg');
  const { exportPNG } = useExportPNG(svg, 'plano-cartesiano.png');

  return (
    <div className="flex w-full flex-col overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
      <div className="flex items-center gap-3 border-b border-dashed border-slate-200 px-5 py-4">
        <h3 className="text-base font-semibold text-slate-800">Plano Cartesiano</h3>
        <div className="ml-auto flex items-center gap-2">
          <button onClick={exportSVG} disabled={!svg} className={EXPORT_BUTTON}>
            Exportar SVG
          </button>
          <button onClick={exportPNG} disabled={!svg} className={EXPORT_BUTTON}>
            Exportar PNG
          </button>
        </div>
      </div>
      <div className="flex flex-1 flex-col">
        {error ? (
          <div
            className="m-4 flex min-h-[320px] flex-col items-center justify-center gap-3 rounded-xl border border-dashed border-rose-200 bg-white p-8 text-center text-sm text-rose-600"
            role="alert"
          >
            <span
              className="flex h-[26px] w-[26px] items-center justify-center rounded-full bg-rose-50 font-mono font-bold text-rose-600"
              aria-hidden="true"
            >
              !
            </span>
            <p>{error}</p>
          </div>
        ) : svg ? (
          <div className="m-4 flex justify-center rounded-xl border border-slate-200 bg-white p-5 [&_svg]:h-auto [&_svg]:max-h-[460px] [&_svg]:w-full [&_svg]:max-w-[460px]">
            <div dangerouslySetInnerHTML={{ __html: svg }} />
          </div>
        ) : null}
      </div>
    </div>
  );
}
