import { useRef } from 'react';
import type { FuerzaElementId, ScenarioControls, ElementControls, ScenarioId, CoefficientElementId } from '../../../modules/fuerza/types.ts';
import { identToHTML } from '../../../core/format.ts';
import { ToggleSwitch } from '../shared/ToggleSwitch.tsx';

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
  'cuerpo-colgado': [ROW.P, ROW.T, ROW.sumF, ROW.muK, ROW.muS],
  'plano-inclinado': [ROW.P, ROW.Px, ROW.Py, ROW.N, ROW.fr, ROW.sumF, ROW.muK, ROW.muS],
  poleas: [],
};

interface ControlRowEscenarioProps {
  row: ControlRowDef;
  control: ElementControls;
  onControlChange: (element: RowId, field: ControlField, value: boolean) => void;
  disabled?: boolean;
  reason?: string;
}

function ControlRowEscenario({ row, control, onControlChange, disabled, reason }: ControlRowEscenarioProps) {
  const richLabel = identToHTML(row.label) ?? row.label;
  const showVector = control.showVector ?? false;
  const savedLabelRef = useRef<boolean>(control.showLabel);

  const toggleVector = (next: boolean) => {
    if (!next) {
      savedLabelRef.current = control.showLabel;
      onControlChange(row.id, 'showVector', false);
      onControlChange(row.id, 'showLabel', false);
    } else {
      onControlChange(row.id, 'showVector', true);
      if (savedLabelRef.current) {
        onControlChange(row.id, 'showLabel', true);
      }
    }
  };

  const toggleLabel = (next: boolean) => {
    onControlChange(row.id, 'showLabel', next);
  };

  const toggleValue = (next: boolean) => {
    onControlChange(row.id, 'showValue', next);
  };

  return (
    <div className="controls-row">
      <span className="controls-cell element-label">
        <span className="element-symbol" dangerouslySetInnerHTML={{ __html: richLabel }} />
      </span>
      <span className="controls-cell">
        <ToggleSwitch
          checked={control.showLabel}
          disabled={disabled || (!row.hasVector && false) || (row.hasVector && !showVector)}
          label={`Mostrar símbolo de ${row.label}`}
          title={reason}
          onChange={() => toggleLabel(!control.showLabel)}
        />
      </span>
      <span className="controls-cell">
        <ToggleSwitch
          checked={control.showValue}
          disabled={disabled}
          label={`Mostrar valor de ${row.label}`}
          title={reason}
          onChange={() => toggleValue(!control.showValue)}
        />
      </span>
      <span className="controls-cell">
        {row.hasVector ? (
          <ToggleSwitch
            checked={showVector}
            disabled={disabled}
            label={`Mostrar vector de ${row.label}`}
            title={reason}
            onChange={() => toggleVector(!showVector)}
          />
        ) : (
          <span className="dim" aria-hidden="true">—</span>
        )}
      </span>
    </div>
  );
}

interface DiagramControlsCardEscenarioProps {
  controls: ScenarioControls;
  onControlChange: (element: RowId, field: ControlField, value: boolean) => void;
  scenario: ScenarioId;
  physicalZeros?: PhysicalZeros;
  showTitle?: boolean;
}

export function DiagramControlsCardEscenario({
  controls,
  onControlChange,
  scenario,
  physicalZeros,
  showTitle = true,
}: DiagramControlsCardEscenarioProps) {
  const groups = ROWS_BY_SCENARIO[scenario];

  const table =
    groups.length === 0 ? (
      <p className="field-hint">
        Este escenario aun no tiene elementos configurables.
      </p>
    ) : (
      <div className="controls-table controls-table--mruv controls-table--escenario">
        <div className="controls-row controls-header">
          <span className="controls-cell">Var</span>
          <span className="controls-cell">Símbolo</span>
          <span className="controls-cell">Valor</span>
          <span className="controls-cell">Vector</span>
        </div>
        {groups.map((row) => {
          const rowZero = row.zeroKey !== undefined && physicalZeros?.[row.zeroKey] === true;
          const disabled = rowZero;
          const reason = rowZero
            ? `${row.label} = 0: este elemento no se dibuja`
            : undefined;
          return (
            <ControlRowEscenario
              key={row.id}
              row={row}
              control={controls[row.id]}
              onControlChange={onControlChange}
              disabled={disabled}
              reason={reason}
            />
          );
        })}
      </div>
    );

  if (!showTitle) return table;

  return (
    <div className="card">
      <h3>Elementos Escenario</h3>
      {table}
    </div>
  );
}
