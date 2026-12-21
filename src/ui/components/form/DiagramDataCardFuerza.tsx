import { ANGLE_UNITS } from '../../../core/units.ts';
import type { MassUnit, ForceUnit, AccelerationUnit } from '../../../core/units.ts';
import type { ScenarioId, FuerzaFieldKey } from '../../../modules/fuerza/types.ts';
import { FUERZA_SCENARIOS } from '../../../modules/fuerza/types.ts';
import { identToHTML } from '../../../core/format.ts';
import { InputWithUnit } from '../form/InputWithUnit.tsx';
import { CARD, CLEAR_BUTTON, FIELD_HINT, FIELD_LABEL, TEXT_INPUT } from '../shared/styles.ts';

interface DiagramDataCardFuerzaProps {
  scenario: ScenarioId;
  values: { m: string; F: string; F2: string; alpha2: string; muK: string; muS: string; theta: string; a: string; g: string };
  units: { mUnit: MassUnit; FUnit: ForceUnit; aUnit: AccelerationUnit };
  onValueChange: (field: FuerzaFieldKey, value: string) => void;
  onGChange: (value: string) => void;
  onUnitChange: (unitKind: 'mUnit' | 'FUnit' | 'aUnit', value: string) => void;
  onClear: () => void;
  showTitle?: boolean;
}

function PlainInput({
  id,
  label,
  value,
  placeholder,
  onChange,
}: {
  id: string;
  label: string;
  value: string;
  placeholder: string;
  onChange: (value: string) => void;
}) {
  const richPlaceholder = identToHTML(placeholder);
  return (
    <div className="flex flex-col gap-2">
      <label htmlFor={id} className={FIELD_LABEL}>
        {label}
      </label>
      <div className="relative">
        <input
          id={id}
          type="text"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={richPlaceholder ? '' : placeholder}
          autoComplete="off"
          className={TEXT_INPUT}
        />
        {richPlaceholder && !value && (
          <span
            className="pointer-events-none absolute inset-0 truncate px-3 py-2 text-base text-slate-400"
            aria-hidden="true"
            dangerouslySetInnerHTML={{ __html: richPlaceholder }}
          />
        )}
      </div>
    </div>
  );
}

export function DiagramDataCardFuerza({
  scenario,
  values,
  units,
  onValueChange,
  onGChange,
  onUnitChange,
  onClear,
  showTitle = true,
}: DiagramDataCardFuerzaProps) {
  const scenarioInfo = FUERZA_SCENARIOS[scenario];

  if (scenarioInfo.placeholder) {
    const placeholder = (
      <p className={FIELD_HINT}>
        El escenario {scenarioInfo.label} esta en construccion y aparecera pronto.
      </p>
    );
    if (!showTitle) return placeholder;
    return (
      <div className={`${CARD} flex w-full flex-col gap-2 p-6`}>
        <h3 className="mb-2 text-base font-semibold text-slate-800">Datos del diagrama</h3>
        {placeholder}
      </div>
    );
  }

  const requiredFields = scenarioInfo.requiredFields;

  const inputs = (
    <>
      {requiredFields.includes('m') && (
        <InputWithUnit
          id="fuerza-m"
          label="Masa"
          value={values.m}
          placeholder="m"
          unit={units.mUnit}
          units={['kg']}
          onChange={(val) => onValueChange('m', val)}
          onUnitChange={(unit) => onUnitChange('mUnit', unit)}
        />
      )}

      {requiredFields.includes('F') && (
        <>
          <InputWithUnit
            id="fuerza-F"
            label="Fuerza 1"
            value={values.F}
            placeholder="F1"
            unit={units.FUnit}
            units={['N']}
            onChange={(val) => onValueChange('F', val)}
            onUnitChange={(unit) => onUnitChange('FUnit', unit)}
          />
          <InputWithUnit
            id="fuerza-F2"
            label="Fuerza 2"
            value={values.F2}
            placeholder="F2"
            unit={units.FUnit}
            units={['N']}
            onChange={(val) => onValueChange('F2', val)}
            onUnitChange={(unit) => onUnitChange('FUnit', unit)}
          />
        </>
      )}

      <PlainInput
        id="fuerza-muS"
        label="Roce estatico"
        value={values.muS}
        placeholder="muS"
        onChange={(val) => onValueChange('muS', val)}
      />

      <PlainInput
        id="fuerza-muK"
        label="Roce cinetico"
        value={values.muK}
        placeholder="muK"
        onChange={(val) => onValueChange('muK', val)}
      />

      {requiredFields.includes('theta') && (
        <InputWithUnit
          id="fuerza-theta"
          label="Angulo de inclinacion"
          value={values.theta}
          placeholder="theta"
          unit="deg"
          units={ANGLE_UNITS}
          onChange={(val) => onValueChange('theta', val)}
          onUnitChange={() => {}}
        />
      )}

      {requiredFields.includes('a') && (
        <InputWithUnit
          id="fuerza-a"
          label="Aceleracion vertical"
          value={values.a}
          placeholder="a"
          unit={units.aUnit}
          units={['m/s^2']}
          onChange={(val) => onValueChange('a', val)}
          onUnitChange={(unit) => onUnitChange('aUnit', unit)}
        />
      )}

      <InputWithUnit
        id="fuerza-g"
        label="Gravedad"
        value={values.g}
        placeholder="g"
        unit="m/s^2"
        units={['m/s^2']}
        onChange={onGChange}
        onUnitChange={() => {}}
      />

      <button type="button" className={CLEAR_BUTTON} onClick={onClear}>
        Borrar datos
      </button>
    </>
  );

  if (!showTitle) return inputs;

  return (
    <div className={`${CARD} flex w-full flex-col gap-2 p-6`}>
      <h3 className="mb-2 text-base font-semibold text-slate-800">Datos del diagrama</h3>
      {inputs}
    </div>
  );
}
