import { Fragment } from 'react';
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

const ROWS_BY_SCENARIO: Record<ScenarioId, Array<{ title: string; rows: ControlRowDef[] }>> = {
  'superficie-horizontal': [
    { title: 'Peso y normal', rows: [ROW.P, ROW.N] },
    { title: 'Fuerza aplicada y rozamiento', rows: [ROW.F, ROW.fr] },
    { title: 'Resultante y aceleracion', rows: [ROW.sumF, ROW.a] },
  ],
  'cuerpo-colgado': [
    { title: 'Peso y tension', rows: [ROW.P, ROW.T] },
    { title: 'Resultante y aceleracion', rows: [ROW.sumF, ROW.a] },
  ],
  'plano-inclinado': [
    { title: 'Peso y componentes', rows: [ROW.P, ROW.Px, ROW.Py] },
    { title: 'Normal y rozamiento', rows: [ROW.N, ROW.fr] },
    { title: 'Resultante y aceleracion', rows: [ROW.sumF, ROW.a] },
  ],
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

  const toggleLabel = (value: boolean) => {
    onControlChange(row.id, 'showLabel', value);
    if (!value && control.showValue) onControlChange(row.id, 'showValue', false);
  };

  const toggleValue = (value: boolean) => {
    if (value && !control.showLabel) onControlChange(row.id, 'showLabel', true);
    onControlChange(row.id, 'showValue', value);
  };

  return (
    <div className="controls-row">
      <span className="controls-cell element-label">
        <span className="element-symbol" dangerouslySetInnerHTML={{ __html: richLabel }} />
      </span>
      <span className="controls-cell">
        <ToggleSwitch
          checked={control.showLabel}
          disabled={disabled}
          label={`Mostrar etiqueta de ${row.label}`}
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
            onChange={() => onControlChange(row.id, 'showVector', !showVector)}
          />
        ) : (
          <span className="controls-cell dim" aria-hidden="true">—</span>
        )}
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
      <div className="controls-table controls-table--mruv">
        <div className="controls-row controls-header">
          <span className="controls-cell">Var</span>
          <span className="controls-cell">Etiqueta</span>
          <span className="controls-cell">Valor</span>
          <span className="controls-cell">Vector</span>
        </div>
        {groups.map((group) => (
          <Fragment key={group.title}>
            <span className="controls-group-label">{group.title}</span>
            {group.rows.map((row) => {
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
          </Fragment>
        ))}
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
