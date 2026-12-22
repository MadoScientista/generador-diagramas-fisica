import { useRef } from 'react';
import type {
  FuerzaElementId,
  ScenarioControls,
  ElementControls,
  ScenarioId,
  CoefficientElementId,
  VerticalControlsState,
  VerticalSceneGroup,
  VerticalSceneZeros,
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

type RowId = FuerzaElementId | CoefficientElementId;

interface ControlRowDef {
  id: RowId;
  label: string;
  hasVector: boolean;
  zeroKey?: keyof PhysicalZeros;
}

const ROW: Record<RowId, ControlRowDef> = {
  P: { id: 'P', label: 'P', hasVector: true },
  N: { id: 'N', label: 'N', hasVector: true },
  F: { id: 'F', label: 'F1', hasVector: true, zeroKey: 'F' },
  F2: { id: 'F2', label: 'F2', hasVector: true, zeroKey: 'F2' },
  fr: { id: 'fr', label: 'Fr', hasVector: true, zeroKey: 'fr' },
  T: { id: 'T', label: 'T', hasVector: true },
  sumF: { id: 'sumF', label: '\u03A3F', hasVector: true, zeroKey: 'sumF' },
  a: { id: 'a', label: 'a', hasVector: true, zeroKey: 'a' },
  Px: { id: 'Px', label: 'P\u2225', hasVector: true },
  Py: { id: 'Py', label: 'P\u22A5', hasVector: true },
  muK: { id: 'muK', label: '\u03BCK', hasVector: false },
  muS: { id: 'muS', label: '\u03BCS', hasVector: false },
};

const ROWS_BY_SCENARIO: Record<ScenarioId, ControlRowDef[]> = {
  'superficie-horizontal': [ROW.P, ROW.N, ROW.F, ROW.F2, ROW.fr, ROW.sumF, ROW.muK, ROW.muS],
  'cuerpo-colgado': [],
  'plano-inclinado': [ROW.P, ROW.Px, ROW.Py, ROW.N, ROW.fr, ROW.sumF, ROW.muK, ROW.muS],
  poleas: [],
};

const CELL = 'border-b border-slate-100 py-1.5 text-center';
const HEADER_CELL = 'whitespace-nowrap py-2 text-center';

interface SceneControlRowProps {
  label: string;
  hasVector: boolean;
  control: ElementControls;
  onFieldChange: (field: ControlField, value: boolean) => void;
  disabled?: boolean;
  reason?: string;
  overrideShowVector?: boolean;
  overrideShowLabel?: boolean;
  overrideShowValue?: boolean;
}

function SceneControlRow({
  label,
  hasVector,
  control,
  onFieldChange,
  disabled,
  reason,
  overrideShowVector,
  overrideShowLabel,
  overrideShowValue,
}: SceneControlRowProps) {
  const richLabel = identToHTML(label) ?? label;
  const showVector = overrideShowVector ?? (control.showVector ?? false);
  const showLabel = overrideShowLabel ?? control.showLabel;
  const showValue = overrideShowValue ?? control.showValue;
  const savedLabelRef = useRef<boolean>(showLabel);

  const toggleVector = (next: boolean) => {
    if (!next) {
      savedLabelRef.current = showLabel;
      onFieldChange('showVector', false);
      onFieldChange('showLabel', false);
    } else {
      onFieldChange('showVector', true);
      if (savedLabelRef.current) {
        onFieldChange('showLabel', true);
      }
    }
  };

  return (
    <div className="col-span-full grid grid-cols-subgrid transition-colors hover:bg-slate-50">
      <span className={`${CELL} text-sm font-medium text-slate-700`}>
        <span dangerouslySetInnerHTML={{ __html: richLabel }} />
      </span>
      <span className={CELL}>
        <ToggleSwitch
          checked={showLabel}
          disabled={disabled || (hasVector && !showVector)}
          label={`Mostrar símbolo de ${label}`}
          title={reason}
          onChange={() => onFieldChange('showLabel', !showLabel)}
        />
      </span>
      <span className={CELL}>
        <ToggleSwitch
          checked={showValue}
          disabled={disabled}
          label={`Mostrar valor de ${label}`}
          title={reason}
          onChange={() => onFieldChange('showValue', !showValue)}
        />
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
    </div>
  );
}

interface VerticalSceneRowDef {
  key: string;
  label: string;
  hasVector: boolean;
  control: ElementControls;
  group: VerticalSceneGroup;
  index: number;
  zero: boolean;
}

interface DiagramControlsCardEscenarioProps {
  controls: ScenarioControls;
  onControlChange: (element: RowId, field: ControlField, value: boolean) => void;
  scenario: ScenarioId;
  physicalZeros?: PhysicalZeros;
  verticalControls?: VerticalControlsState;
  verticalZeros?: VerticalSceneZeros;
  onVerticalControlChange?: (group: VerticalSceneGroup, index: number, field: ControlField, value: boolean) => void;
  showTitle?: boolean;
}

export function DiagramControlsCardEscenario({
  controls,
  onControlChange,
  scenario,
  physicalZeros,
  verticalControls,
  verticalZeros,
  onVerticalControlChange,
  showTitle = true,
}: DiagramControlsCardEscenarioProps) {
  const isVertical = scenario === 'cuerpo-colgado';
  const groups = ROWS_BY_SCENARIO[scenario];

  const verticalRows: VerticalSceneRowDef[] = [];
  if (isVertical && verticalControls) {
    verticalControls.P.forEach((control, i) => {
      verticalRows.push({
        key: `P${i}`,
        label: `P${i + 1}`,
        hasVector: true,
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
        hasVector: true,
        control,
        group: 'T',
        index: i,
        zero: verticalZeros?.T[i] === true,
      });
    });
    verticalControls.m.forEach((control, i) => {
      verticalRows.push({
        key: `m${i}`,
        label: `m${i + 1}`,
        hasVector: false,
        control,
        group: 'm',
        index: i,
        zero: verticalZeros?.m[i] === true,
      });
    });
    verticalRows.push({
      key: 'g',
      label: 'g',
      hasVector: false,
      control: verticalControls.g,
      group: 'g',
      index: 0,
      zero: verticalZeros?.g === true,
    });
    verticalRows.push({
      key: 'sumF',
      label: '\u03A3F',
      hasVector: true,
      control: verticalControls.sumF,
      group: 'sumF',
      index: 0,
      zero: verticalZeros?.sumF === true,
    });
  }

  const sumFVectorActive = verticalControls?.sumF.showVector === true;

  const table =
    isVertical && verticalControls && onVerticalControlChange ? (
      <div className="grid grid-cols-[60px_repeat(3,1fr)] text-xs">
        <div className="col-span-full grid grid-cols-subgrid border-b border-slate-200 font-semibold text-slate-500">
          <span className={HEADER_CELL}>Var</span>
          <span className={HEADER_CELL}>Símbolo</span>
          <span className={HEADER_CELL}>Valor</span>
          <span className={HEADER_CELL}>Vector</span>
        </div>
        {verticalRows.map((row) => {
          const isForceRow = row.group === 'P' || row.group === 'T';
          const sumFBlocked = isForceRow && sumFVectorActive;
          const rowZero = row.group === 'g' ? false : row.zero;
          const disabled = rowZero || sumFBlocked;
          const reason = sumFBlocked
            ? 'ΣF activo: solo se muestra el vector resultante'
            : rowZero
              ? `${row.label} = 0: este elemento no se dibuja`
              : undefined;
          return (
            <SceneControlRow
              key={row.key}
              label={row.label}
              hasVector={row.hasVector}
              control={row.control}
              onFieldChange={(field, value) => onVerticalControlChange(row.group, row.index, field, value)}
              disabled={disabled}
              reason={reason}
              overrideShowVector={sumFBlocked ? false : undefined}
              overrideShowLabel={sumFBlocked ? false : undefined}
              overrideShowValue={sumFBlocked ? false : undefined}
            />
          );
        })}
      </div>
    ) : groups.length === 0 ? (
      <p className={FIELD_HINT}>
        Este escenario aun no tiene elementos configurables.
      </p>
    ) : (
      <div className="grid grid-cols-[60px_repeat(3,1fr)] text-xs">
        <div className="col-span-full grid grid-cols-subgrid border-b border-slate-200 font-semibold text-slate-500">
          <span className={HEADER_CELL}>Var</span>
          <span className={HEADER_CELL}>Símbolo</span>
          <span className={HEADER_CELL}>Valor</span>
          <span className={HEADER_CELL}>Vector</span>
        </div>
        {groups.map((row) => {
          const rowZero = row.zeroKey !== undefined && physicalZeros?.[row.zeroKey] === true;
          const disabled = rowZero;
          const reason = rowZero
            ? `${row.label} = 0: este elemento no se dibuja`
            : undefined;
          return (
            <SceneControlRow
              key={row.id}
              label={row.label}
              hasVector={row.hasVector}
              control={controls[row.id]}
              onFieldChange={(field, value) => onControlChange(row.id, field, value)}
              disabled={disabled}
              reason={reason}
            />
          );
        })}
      </div>
    );

  if (!showTitle) return table;

  return (
    <div className={`${CARD} flex w-full flex-col gap-2 p-6`}>
      <h3 className="mb-2 text-base font-semibold text-slate-800">Elementos Escenario</h3>
      {table}
    </div>
  );
}
