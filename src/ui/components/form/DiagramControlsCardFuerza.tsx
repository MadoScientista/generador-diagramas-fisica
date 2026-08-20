import { useRef } from 'react';
import type { FuerzaDiagramControls, FuerzaElementId, ElementControls, ScenarioId } from '../../../modules/fuerza/types.ts';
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
  'cuerpo-colgado': [ROW.P, ROW.T, ROW.sumF],
  'plano-inclinado': [ROW.P, ROW.Px, ROW.Py, ROW.N, ROW.fr, ROW.sumF],
  poleas: [],
};

interface ControlRowFuerzaProps {
  row: ControlRowDef;
  control: ElementControls;
  onControlChange: (element: FuerzaElementId, field: ControlField, value: boolean) => void;
  disabled?: boolean;
  reason?: string;
  overrideShowVector?: boolean;
  overrideShowLabel?: boolean;
}

function ControlRowFuerza({ row, control, onControlChange, disabled, reason, overrideShowVector, overrideShowLabel }: ControlRowFuerzaProps) {
  const richLabel = identToHTML(row.label) ?? row.label;
  const showVector = overrideShowVector ?? (control.showVector ?? false);
  const showLabel = overrideShowLabel ?? control.showLabel;
  const savedLabelRef = useRef<boolean>(true);

  const toggleVector = (next: boolean) => {
    if (!next && control.showLabel) savedLabelRef.current = true;
    onControlChange(row.id, 'showVector', next);
    if (!next) {
      onControlChange(row.id, 'showLabel', false);
    } else if (savedLabelRef.current) {
      onControlChange(row.id, 'showLabel', true);
      savedLabelRef.current = false;
    }
  };

  return (
    <div className="controls-row">
      <span className="controls-cell element-label">
        <span className="element-symbol" dangerouslySetInnerHTML={{ __html: richLabel }} />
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
          <span className="controls-cell dim" aria-hidden="true">—</span>
        )}
      </span>
      <span className="controls-cell">
        <ToggleSwitch
          checked={showLabel}
          disabled={disabled || !showVector}
          label={`Mostrar símbolo de ${row.label}`}
          title={reason}
          onChange={() => onControlChange(row.id, 'showLabel', !control.showLabel)}
        />
      </span>
    </div>
  );
}

interface DiagramControlsCardFuerzaProps {
  controls: FuerzaDiagramControls;
  onControlChange: (element: FuerzaElementId, field: ControlField, value: boolean) => void;
  scenario: ScenarioId;
  physicalZeros?: PhysicalZeros;
  showTitle?: boolean;
}

export function DiagramControlsCardFuerza({
  controls,
  onControlChange,
  scenario,
  physicalZeros,
  showTitle = true,
}: DiagramControlsCardFuerzaProps) {
  const groups = ROWS_BY_SCENARIO[scenario];

  const table =
    groups.length === 0 ? (
      <p className="field-hint">
        Este escenario aun no tiene elementos configurables.
      </p>
    ) : (
      <div className="controls-table controls-table--mruv controls-table--fuerza">
        <div className="controls-row controls-header">
          <span className="controls-cell">Var</span>
          <span className="controls-cell">Vector</span>
          <span className="controls-cell">Símbolo</span>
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
            <ControlRowFuerza
              key={row.id}
              row={row}
              control={controls[row.id]}
              onControlChange={onControlChange}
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
    <div className="card">
      <h3>Elementos DCL</h3>
      {table}
    </div>
  );
}
