import { useRef } from 'react';
import type {
  FuerzaDiagramControls,
  FuerzaElementId,
  ElementControls,
  ScenarioId,
  VerticalDclControlsState,
  VerticalDclGroup,
  VerticalDclZeros,
} from '../../../modules/fuerza/types.ts';
import { identToHTML } from '../../../core/format.ts';
import { ToggleSwitch } from '../shared/ToggleSwitch.tsx';
import { CARD, FIELD_HINT } from '../shared/styles.ts';

type ControlField = keyof ElementControls;

interface PhysicalZeros {
  P: boolean;
  N: boolean;
  F: boolean;
  F2: boolean;
  fr: boolean;
  T: boolean;
  sumF: boolean;
  a: boolean;
  Px: boolean;
  Py: boolean;
}

interface ControlRowDef {
  id: FuerzaElementId;
  label: string;
  hasVector: boolean;
  zeroKey?: keyof PhysicalZeros;
}

const ROW: Record<FuerzaElementId, ControlRowDef> = {
  P: { id: 'P', label: 'P', hasVector: true },
  N: { id: 'N', label: 'N', hasVector: true },
  F: { id: 'F', label: 'F1', hasVector: true, zeroKey: 'F' },
  F2: { id: 'F2', label: 'F2', hasVector: true, zeroKey: 'F2' },
  fr: { id: 'fr', label: 'Fr', hasVector: true, zeroKey: 'fr' },
  T: { id: 'T', label: 'T', hasVector: true },
  sumF: { id: 'sumF', label: '\u03A3F', hasVector: true },
  a: { id: 'a', label: 'a', hasVector: true, zeroKey: 'a' },
  Px: { id: 'Px', label: 'P\u2225', hasVector: true },
  Py: { id: 'Py', label: 'P\u22A5', hasVector: true },
};

const ROWS_BY_SCENARIO: Record<ScenarioId, ControlRowDef[]> = {
  'superficie-horizontal': [ROW.P, ROW.N, ROW.F, ROW.F2, ROW.fr, ROW.sumF],
  'cuerpo-colgado': [],
  'plano-inclinado': [ROW.P, ROW.Px, ROW.Py, ROW.N, ROW.fr, ROW.sumF],
  poleas: [],
};

const CELL = 'border-b border-slate-100 py-1.5 text-center';
const HEADER_CELL = 'whitespace-nowrap py-2 text-center';

interface DclControlRowProps {
  label: string;
  hasVector: boolean;
  control: ElementControls;
  onFieldChange: (field: ControlField, value: boolean) => void;
  disabled?: boolean;
  reason?: string;
  overrideShowVector?: boolean;
  overrideShowLabel?: boolean;
}

function DclControlRow({
  label,
  hasVector,
  control,
  onFieldChange,
  disabled,
  reason,
  overrideShowVector,
  overrideShowLabel,
}: DclControlRowProps) {
  const richLabel = identToHTML(label) ?? label;
  const showVector = overrideShowVector ?? (control.showVector ?? false);
  const showLabel = overrideShowLabel ?? control.showLabel;
  const savedLabelRef = useRef<boolean>(true);

  const toggleVector = (next: boolean) => {
    if (!next && showLabel) {
      savedLabelRef.current = true;
    }
    onFieldChange('showVector', next);
    if (!next) {
      onFieldChange('showLabel', false);
    } else if (savedLabelRef.current) {
      onFieldChange('showLabel', true);
      savedLabelRef.current = false;
    }
  };

  return (
    <div className="col-span-full grid grid-cols-subgrid transition-colors hover:bg-slate-50">
      <span className={`${CELL} text-sm font-medium text-slate-700`}>
        <span dangerouslySetInnerHTML={{ __html: richLabel }} />
      </span>
      <span className={CELL}>
        {hasVector ? (
          <ToggleSwitch
            checked={showVector}
            disabled={disabled}
            label={`Mostrar vector de ${label}`}
            title={reason}
            onChange={() => toggleVector(!showVector)}
          />
        ) : (
          <span className="text-slate-300" aria-hidden="true">—</span>
        )}
      </span>
      <span className={CELL}>
        <ToggleSwitch
          checked={showLabel}
          disabled={disabled || !showVector}
          label={`Mostrar símbolo de ${label}`}
          title={reason}
          onChange={() => onFieldChange('showLabel', !showLabel)}
        />
      </span>
    </div>
  );
}

interface VerticalDclRowDef {
  key: string;
  label: string;
  control: ElementControls;
  group: VerticalDclGroup;
  index: number;
  zero: boolean;
}

interface DiagramControlsCardFuerzaProps {
  controls: FuerzaDiagramControls;
  onControlChange: (element: FuerzaElementId, field: ControlField, value: boolean) => void;
  scenario: ScenarioId;
  physicalZeros?: PhysicalZeros;
  verticalControls?: VerticalDclControlsState;
  verticalZeros?: VerticalDclZeros;
  onVerticalControlChange?: (group: VerticalDclGroup, index: number, field: ControlField, value: boolean) => void;
  showTitle?: boolean;
}

export function DiagramControlsCardFuerza({
  controls,
  onControlChange,
  scenario,
  physicalZeros,
  verticalControls,
  verticalZeros,
  onVerticalControlChange,
  showTitle = true,
}: DiagramControlsCardFuerzaProps) {
  const isVertical = scenario === 'cuerpo-colgado';
  const groups = ROWS_BY_SCENARIO[scenario];

  const verticalRows: VerticalDclRowDef[] = [];
  if (isVertical && verticalControls) {
    verticalControls.P.forEach((control, i) => {
      verticalRows.push({
        key: `P${i}`,
        label: `P${i + 1}`,
        control,
        group: 'P',
        index: i,
        zero: verticalZeros?.P[i] === true,
      });
    });
    verticalControls.T.forEach((control, i) => {
      verticalRows.push({
        key: `T${i}`,
        label: `T${i + 1}`,
        control,
        group: 'T',
        index: i,
        zero: verticalZeros?.T[i] === true,
      });
    });
    verticalRows.push({
      key: 'sumF',
      label: '\u03A3F',
      control: verticalControls.sumF,
      group: 'sumF',
      index: 0,
      zero: verticalZeros?.sumF === true,
    });
  }

  const verticalSumFActive = verticalControls?.sumF.showVector === true;

  const table =
    isVertical && verticalControls && onVerticalControlChange ? (
      <div className="grid grid-cols-[60px_repeat(2,1fr)] text-xs">
        <div className="col-span-full grid grid-cols-subgrid border-b border-slate-200 font-semibold text-slate-500">
          <span className={HEADER_CELL}>Var</span>
          <span className={HEADER_CELL}>Vector</span>
          <span className={HEADER_CELL}>Símbolo</span>
        </div>
        {verticalRows.map((row) => {
          const isForceRow = row.group === 'P' || row.group === 'T';
          const sumFBlocked = isForceRow && verticalSumFActive;
          const disabled = row.zero || sumFBlocked;
          const reason = sumFBlocked
            ? 'ΣF activo: solo se muestra el vector resultante'
            : row.zero
              ? `${row.label} = 0: este elemento no se dibuja`
              : undefined;
          return (
            <DclControlRow
              key={row.key}
              label={row.label}
              hasVector
              control={row.control}
              onFieldChange={(field, value) => onVerticalControlChange(row.group, row.index, field, value)}
              disabled={disabled}
              reason={reason}
              overrideShowVector={sumFBlocked ? false : undefined}
              overrideShowLabel={sumFBlocked ? false : undefined}
            />
          );
        })}
      </div>
    ) : groups.length === 0 ? (
      <p className={FIELD_HINT}>
        Este escenario aun no tiene elementos configurables.
      </p>
    ) : (
      <div className="grid grid-cols-[60px_repeat(2,1fr)] text-xs">
        <div className="col-span-full grid grid-cols-subgrid border-b border-slate-200 font-semibold text-slate-500">
          <span className={HEADER_CELL}>Var</span>
          <span className={HEADER_CELL}>Vector</span>
          <span className={HEADER_CELL}>Símbolo</span>
        </div>
        {groups.map((row) => {
          const rowZero = row.zeroKey !== undefined && physicalZeros?.[row.zeroKey] === true;
          const sumFActive = controls.sumF.showVector && row.id !== 'sumF';
          const disabled = rowZero || sumFActive;
          const reason = sumFActive
            ? 'ΣF activo: solo se muestra el vector resultante'
            : rowZero
              ? `${row.label} = 0: este elemento no se dibuja`
              : undefined;
          return (
            <DclControlRow
              key={row.id}
              label={row.label}
              hasVector={row.hasVector}
              control={controls[row.id]}
              onFieldChange={(field, value) => onControlChange(row.id, field, value)}
              disabled={disabled}
              reason={reason}
              overrideShowVector={sumFActive ? false : undefined}
              overrideShowLabel={sumFActive ? false : undefined}
            />
          );
        })}
      </div>
    );

  if (!showTitle) return table;

  return (
    <div className={`${CARD} flex w-full flex-col gap-2 p-6`}>
      <h3 className="mb-2 text-base font-semibold text-slate-800">Elementos DCL</h3>
      {table}
    </div>
  );
}
