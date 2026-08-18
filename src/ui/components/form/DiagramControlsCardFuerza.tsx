import { useRef } from 'react';
import type { FuerzaDiagramControls, FuerzaElementId, ElementControls, ScenarioId } from '../../../modules/fuerza/types.ts';
import { identToHTML } from '../../../core/format.ts';
import { ToggleSwitch } from '../shared/ToggleSwitch.tsx';

type ControlField = keyof ElementControls;

interface PhysicalZeros {
  P: boolean;
  N: boolean;
  F: boolean;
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
  F: { id: 'F', label: 'F', hasVector: true, zeroKey: 'F' },
  fr: { id: 'fr', label: 'fr', hasVector: true, zeroKey: 'fr' },
  T: { id: 'T', label: 'T', hasVector: true },
  sumF: { id: 'sumF', label: 'sumF', hasVector: true, zeroKey: 'sumF' },
  a: { id: 'a', label: 'a', hasVector: true, zeroKey: 'a' },
  Px: { id: 'Px', label: 'Px', hasVector: true },
  Py: { id: 'Py', label: 'Py', hasVector: true },
};

const ROWS_BY_SCENARIO: Record<ScenarioId, ControlRowDef[]> = {
  'superficie-horizontal': [ROW.P, ROW.N, ROW.F, ROW.fr, ROW.sumF],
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
}

function ControlRowFuerza({ row, control, onControlChange, disabled, reason }: ControlRowFuerzaProps) {
  const richLabel = identToHTML(row.label) ?? row.label;
  const showVector = control.showVector ?? false;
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
          checked={control.showLabel}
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
          const disabled = rowZero;
          const reason = rowZero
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
            />
          );
        })}
      </div>
    );

  if (!showTitle) return table;

  return (
    <div className="card">
      <h3>Elementos del diagrama</h3>
      {table}
    </div>
  );
}
