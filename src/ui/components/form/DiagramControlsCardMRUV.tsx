import { Fragment } from 'react';
import type { DiagramControls, ElementControls } from '../../../modules/mruv/types.ts';
import { identToHTML } from '../../../core/format.ts';
import { ToggleSwitch } from '../shared/ToggleSwitch.tsx';
import { CARD } from '../shared/styles.ts';

interface PhysicalZeros {
  vi: boolean;
  vf: boolean;
  a: boolean;
  dx: boolean;
}

type ControlField = keyof ElementControls | 'showCharacter';

interface ControlRowDef {
  id: keyof DiagramControls;
  label: string;
  hasVector: boolean;
  hasCharacter: boolean;
  zeroKey?: keyof PhysicalZeros;
}

interface ControlRowMRUVProps {
  row: ControlRowDef;
  control: ElementControls & { showCharacter?: boolean };
  onControlChange: (element: keyof DiagramControls, field: ControlField, value: boolean) => void;
  disabled?: boolean;
  reason?: string;
}

const CELL = 'border-b border-slate-100 py-1.5 text-center';
const HEADER_CELL = 'whitespace-nowrap py-2 text-center';

function ControlRowMRUV({ row, control, onControlChange, disabled, reason }: ControlRowMRUVProps) {
  const richLabel = identToHTML(row.label) ?? row.label;
  const showVector = 'showVector' in control ? (control as ElementControls & { showVector: boolean }).showVector : false;

  const toggleLabel = (value: boolean) => {
    onControlChange(row.id, 'showLabel', value);
  };

  const toggleValue = (value: boolean) => {
    onControlChange(row.id, 'showValue', value);
  };

  return (
    <div className="col-span-full grid grid-cols-subgrid transition-colors hover:bg-slate-50">
      <span className={`${CELL} text-sm font-medium text-slate-700`}>
        <span dangerouslySetInnerHTML={{ __html: richLabel }} />
      </span>
      <span className={CELL}>
        <ToggleSwitch
          checked={control.showLabel}
          disabled={disabled}
          label={`Mostrar símbolo de ${row.label}`}
          title={reason}
          onChange={() => toggleLabel(!control.showLabel)}
        />
      </span>
      <span className={CELL}>
        <ToggleSwitch
          checked={control.showValue}
          disabled={disabled}
          label={`Mostrar valor de ${row.label}`}
          title={reason}
          onChange={() => toggleValue(!control.showValue)}
        />
      </span>
      <span className={CELL}>
        {row.hasVector ? (
          <ToggleSwitch
            checked={showVector}
            disabled={disabled}
            label={`Mostrar vector de ${row.label}`}
            title={reason}
            onChange={() => onControlChange(row.id, 'showVector', !showVector)}
          />
        ) : (
          <span className="text-slate-300" aria-hidden="true">—</span>
        )}
      </span>
      <span className={CELL}>
        {row.hasCharacter ? (
          <ToggleSwitch
            checked={control.showCharacter ?? false}
            disabled={disabled}
            label={`Mostrar móvil en ${row.label}`}
            title={reason}
            onChange={() => onControlChange(row.id, 'showCharacter', !(control.showCharacter ?? false))}
          />
        ) : (
          <span className="text-slate-300" aria-hidden="true">—</span>
        )}
      </span>
    </div>
  );
}

interface DiagramControlsCardMRUVProps {
  controls: DiagramControls;
  onControlChange: (element: keyof DiagramControls, field: ControlField, value: boolean) => void;
  physicalZeros?: PhysicalZeros;
  showTitle?: boolean;
}

const CONTROL_GROUPS: Array<{ rows: ControlRowDef[] }> = [
  {
    rows: [
      { id: 'xi', label: 'xi', hasVector: false, hasCharacter: true },
      { id: 'xf', label: 'xf', hasVector: false, hasCharacter: true },
      { id: 'dx', label: '\u0394x', hasVector: true, hasCharacter: false, zeroKey: 'dx' },
    ],
  },
  {
    rows: [
      { id: 'vi', label: 'vi', hasVector: true, hasCharacter: false, zeroKey: 'vi' },
      { id: 'vf', label: 'vf', hasVector: true, hasCharacter: false, zeroKey: 'vf' },
    ],
  },
  {
    rows: [
      { id: 'a', label: 'a', hasVector: true, hasCharacter: false, zeroKey: 'a' },
      { id: 't', label: 't', hasVector: false, hasCharacter: false },
    ],
  },
];

const CONTROL_HEADER = (
  <div className="col-span-full grid grid-cols-subgrid border-b border-slate-200 font-semibold text-slate-500">
    <span className={HEADER_CELL}>Var</span>
    <span className={HEADER_CELL}>Símbolo</span>
    <span className={HEADER_CELL}>Valor</span>
    <span className={HEADER_CELL}>Vector</span>
    <span className={HEADER_CELL}>Móvil</span>
  </div>
);

export function DiagramControlsCardMRUV({ controls, onControlChange, physicalZeros, showTitle = true }: DiagramControlsCardMRUVProps) {
  const table = (
    <div className="grid grid-cols-[60px_repeat(4,1fr)] text-xs">
      {CONTROL_GROUPS.map((group, index) => (
        <Fragment key={index}>
          {index > 0 && <span className="col-span-full mt-1 pt-2" aria-hidden="true" />}
          {CONTROL_HEADER}
          {group.rows.map((row) => {
            const rowZero = row.zeroKey !== undefined && physicalZeros?.[row.zeroKey] === true;
            const disabled = rowZero;
            const reason = rowZero ? `${row.label} = 0: este elemento no se dibuja` : undefined;
            return (
              <ControlRowMRUV
                key={row.id}
                row={row}
                control={controls[row.id]}
                onControlChange={onControlChange}
                disabled={disabled}
                reason={reason}
              />
            );
          })}
        </Fragment>
      ))}
    </div>
  );

  if (!showTitle) return table;

  return (
    <div className={`${CARD} flex w-full flex-col gap-2 p-6`}>
      <h3 className="mb-2 text-base font-semibold text-slate-800">Elementos del diagrama</h3>
      {table}
    </div>
  );
}
