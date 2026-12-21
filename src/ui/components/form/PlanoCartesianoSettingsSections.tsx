import type { ReactNode } from 'react';
import { ToggleSwitch } from '../shared/ToggleSwitch.tsx';
import { SELECT_INPUT } from '../shared/styles.ts';
import { PLANO_COLOR_OPTIONS } from '../../../modules/plano-cartesiano/defaults.ts';
import type {
  PlanoCartesianoSettings,
  PlanoCartesianoSection,
  GridSettings,
  AxesSettings,
  AxisSettings,
  AppearanceSettings,
  GridStyle,
  PlaneBackground,
} from '../../../modules/plano-cartesiano/types.ts';

type ChangeHandler = (
  section: PlanoCartesianoSection,
  patch: Partial<PlanoCartesianoSettings[PlanoCartesianoSection]>,
) => void;

const GRID_STYLES: { value: GridStyle; label: string; ariaLabel: string }[] = [
  { value: 'line', label: '—', ariaLabel: 'Línea' },
  { value: 'dots', label: '···', ariaLabel: 'Puntos' },
  { value: 'dashed', label: '- -', ariaLabel: 'Segmentada' },
];

const BACKGROUND_OPTIONS: { value: PlaneBackground; label: string }[] = [
  { value: 'white', label: 'Blanco' },
  { value: 'transparent', label: 'Transparente' },
];

const SUBTITLE = 'text-xs font-semibold uppercase tracking-wider text-slate-500';
const SUBTITLE_BLOCK = `${SUBTITLE} mt-4 border-t border-slate-200 pt-3 first:mt-0`;

function SettingRow({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="flex items-center justify-between gap-2">
      <span className="text-sm text-slate-700">{label}</span>
      <div className="flex items-center">{children}</div>
    </div>
  );
}

function ColorField({
  label,
  value,
  onChange,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
}) {
  return (
    <SettingRow label={label}>
      <div className="flex gap-1.5" role="radiogroup" aria-label={label}>
        {PLANO_COLOR_OPTIONS.map((c) => {
          const selected = value === c.value;
          return (
            <button
              key={c.id}
              type="button"
              role="radio"
              aria-checked={selected}
              aria-label={c.label}
              title={c.label}
              className="relative h-[22px] w-[22px] cursor-pointer rounded-full p-0 transition duration-150 hover:scale-105 hover:ring-2 hover:ring-slate-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-600 active:scale-90 motion-reduce:transition-none"
              style={{ backgroundColor: c.value }}
              onClick={() => onChange(c.value)}
            >
              <span
                aria-hidden="true"
                className={`pointer-events-none absolute inset-0 flex items-center justify-center text-xs leading-none text-white transition duration-150 motion-reduce:transition-none ${
                  selected ? 'scale-100 opacity-100' : 'scale-50 opacity-0'
                }`}
              >
                ✓
              </span>
            </button>
          );
        })}
      </div>
    </SettingRow>
  );
}

function PillSelector<T extends string | number>({
  label,
  value,
  options,
  onChange,
  symbolic = false,
}: {
  label: string;
  value: T;
  options: readonly { value: T; label: string; ariaLabel?: string }[];
  onChange: (value: T) => void;
  symbolic?: boolean;
}) {
  return (
    <SettingRow label={label}>
      <div className="flex gap-0.5 rounded-full bg-slate-100 p-0.5" role="radiogroup" aria-label={label}>
        {options.map((o) => {
          const selected = value === o.value;
          return (
            <button
              key={o.value}
              type="button"
              role="radio"
              aria-checked={selected}
              aria-label={o.ariaLabel ?? o.label}
              className={`flex-1 cursor-pointer whitespace-nowrap rounded-full px-2.5 py-1 text-xs transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-600 ${
                selected
                  ? 'bg-sky-600 font-medium text-white shadow-sm'
                  : 'text-slate-600 hover:bg-white/70'
              }`}
              onClick={() => onChange(o.value)}
            >
              <span className={symbolic ? 'font-mono text-base leading-none tracking-wider' : undefined}>{o.label}</span>
            </button>
          );
        })}
      </div>
    </SettingRow>
  );
}

const THICKNESS_PILLS = [
  { value: 1, label: '1' },
  { value: 2, label: '2' },
  { value: 3, label: '3' },
  { value: 4, label: '4' },
] as const;

function NumberStepper({
  id,
  value,
  onChange,
  min,
  max,
  step = 1,
  ariaLabel,
  compact = false,
}: {
  id?: string;
  value: string | number;
  onChange: (value: string) => void;
  min?: number;
  max?: number;
  step?: number;
  ariaLabel: string;
  compact?: boolean;
}) {
  const parsed = Number(value);
  const current = Number.isFinite(parsed) ? parsed : 0;
  const clamp = (v: number) => {
    let result = v;
    if (min !== undefined && result < min) result = min;
    if (max !== undefined && result > max) result = max;
    return result;
  };
  return (
    <div
      className={`flex items-stretch overflow-hidden rounded-lg border border-slate-300 bg-white transition focus-within:border-sky-500 focus-within:ring-2 focus-within:ring-sky-500/20 ${
        compact ? 'w-[120px]' : 'w-full'
      }`}
    >
      <button
        type="button"
        className={`shrink-0 cursor-pointer bg-slate-50 text-slate-600 transition-colors hover:bg-slate-100 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-sky-600 disabled:cursor-not-allowed disabled:text-slate-300 disabled:hover:bg-slate-50 ${
          compact ? 'w-[30px]' : 'w-[38px]'
        }`}
        onClick={() => onChange(String(clamp(current - step)))}
        disabled={min !== undefined && current <= min}
        aria-label={`Disminuir ${ariaLabel}`}
      >
        −
      </button>
      <input
        id={id}
        type="number"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        autoComplete="off"
        aria-label={ariaLabel}
        className={`no-spinner w-full flex-1 border-x border-slate-300 bg-transparent text-center text-slate-900 focus:outline-none ${
          compact ? 'px-1 py-1.5 text-sm' : 'px-1 py-2 text-base'
        }`}
      />
      <button
        type="button"
        className={`shrink-0 cursor-pointer bg-slate-50 text-slate-600 transition-colors hover:bg-slate-100 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-sky-600 disabled:cursor-not-allowed disabled:text-slate-300 disabled:hover:bg-slate-50 ${
          compact ? 'w-[30px]' : 'w-[38px]'
        }`}
        onClick={() => onChange(String(clamp(current + step)))}
        disabled={max !== undefined && current >= max}
        aria-label={`Aumentar ${ariaLabel}`}
      >
        +
      </button>
    </div>
  );
}

function AxisRangeFields({
  prefix,
  settings,
  maxStep,
  onChange,
}: {
  prefix: string;
  settings: AxisSettings;
  maxStep?: number;
  onChange: (patch: Partial<AxisSettings>) => void;
}) {
  return (
    <div className="mt-1.5 flex flex-col gap-2">
      <div className="grid grid-cols-3">
        <label htmlFor={`${prefix}-min`} className="text-center text-[0.72rem] font-medium uppercase tracking-wider text-slate-500">Min</label>
        <label htmlFor={`${prefix}-max`} className="text-center text-[0.72rem] font-medium uppercase tracking-wider text-slate-500">Max</label>
        <label htmlFor={`${prefix}-step`} className="text-center text-[0.72rem] font-medium uppercase tracking-wider text-slate-500">Paso</label>
      </div>
      <div className="grid h-9 grid-cols-3 divide-x divide-slate-200 overflow-hidden rounded-lg border border-slate-300 bg-white transition hover:border-slate-400 focus-within:border-sky-500 focus-within:ring-2 focus-within:ring-sky-500/20">
        <input
          id={`${prefix}-min`}
          type="number"
          className="no-spinner h-full w-full border-none bg-transparent text-center font-mono text-sm tabular-nums text-slate-900 transition-colors hover:bg-slate-50 focus:outline-none"
          value={settings.min}
          onChange={(e) => onChange({ min: e.target.value })}
          autoComplete="off"
        />
        <input
          id={`${prefix}-max`}
          type="number"
          className="no-spinner h-full w-full border-none bg-transparent text-center font-mono text-sm tabular-nums text-slate-900 transition-colors hover:bg-slate-50 focus:outline-none"
          value={settings.max}
          onChange={(e) => onChange({ max: e.target.value })}
          autoComplete="off"
        />
        <input
          id={`${prefix}-step`}
          type="number"
          className="no-spinner h-full w-full border-none bg-transparent text-center font-mono text-sm tabular-nums text-slate-900 transition-colors hover:bg-slate-50 focus:outline-none"
          min={0}
          max={maxStep}
          value={settings.step}
          onChange={(e) => onChange({ step: e.target.value })}
          autoComplete="off"
        />
      </div>
    </div>
  );
}

function AxisLabelField({
  prefix,
  settings,
  onChange,
}: {
  prefix: string;
  settings: AxisSettings;
  onChange: (patch: Partial<AxisSettings>) => void;
}) {
  return (
    <div className="mt-1.5 flex flex-col gap-2">
      <label htmlFor={`${prefix}-label`} className="text-[0.72rem] font-medium uppercase tracking-wider text-slate-500">
        Etiqueta del eje
      </label>
      <input
        id={`${prefix}-label`}
        type="text"
        className="h-9 w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 font-mono text-sm text-slate-900 transition-colors hover:border-slate-400 focus:border-sky-500 focus:outline-none focus:ring-2 focus:ring-sky-500/20"
        value={settings.label}
        onChange={(e) => onChange({ label: e.target.value })}
        autoComplete="off"
      />
    </div>
  );
}

export function GridSection({ settings, onChange }: { settings: GridSettings; onChange: ChangeHandler }) {
  return (
    <>
      <SettingRow label="Visibilidad">
        <ToggleSwitch
          checked={settings.visible}
          label="Mostrar cuadrícula"
          onChange={() => onChange('grid', { visible: !settings.visible })}
        />
      </SettingRow>
      <PillSelector label="Grosor" value={settings.thickness} options={THICKNESS_PILLS} onChange={(v) => onChange('grid', { thickness: v })} />
      <PillSelector
        label="Estilo"
        value={settings.style}
        options={GRID_STYLES}
        onChange={(style) => onChange('grid', { style })}
        symbolic
      />
      <ColorField label="Color" value={settings.color} onChange={(color) => onChange('grid', { color })} />
    </>
  );
}

export function AxesSection({ settings, onChange }: { settings: AxesSettings; onChange: ChangeHandler }) {
  return (
    <>
      <SettingRow label="Visibilidad">
        <ToggleSwitch
          checked={settings.visible}
          label="Mostrar ejes"
          onChange={() => onChange('axes', { visible: !settings.visible })}
        />
      </SettingRow>
      <PillSelector label="Grosor" value={settings.thickness} options={THICKNESS_PILLS} onChange={(v) => onChange('axes', { thickness: v })} />
      <ColorField label="Color" value={settings.color} onChange={(color) => onChange('axes', { color })} />
    </>
  );
}

export function GeneralSection({
  axes,
  grid,
  onChange,
}: {
  axes: AxesSettings;
  grid: GridSettings;
  onChange: ChangeHandler;
}) {
  return (
    <>
      <h4 className={SUBTITLE_BLOCK}>Ejes</h4>
      <AxesSection settings={axes} onChange={onChange} />
      <h4 className={SUBTITLE_BLOCK}>Cuadrícula</h4>
      <GridSection settings={grid} onChange={onChange} />
    </>
  );
}

export function AxisSection({
  axis,
  settings,
  onChange,
}: {
  axis: 'xAxis' | 'yAxis';
  settings: AxisSettings;
  onChange: ChangeHandler;
}) {
  const prefix = axis === 'xAxis' ? 'x' : 'y';
  const minNum = Number(settings.min);
  const maxNum = Number(settings.max);
  const maxStep =
    Number.isFinite(minNum) && Number.isFinite(maxNum) ? Math.max(Math.abs(minNum), Math.abs(maxNum)) : undefined;

  return (
    <>
      <AxisRangeFields prefix={prefix} settings={settings} maxStep={maxStep} onChange={(patch) => onChange(axis, patch)} />
      <AxisLabelField prefix={prefix} settings={settings} onChange={(patch) => onChange(axis, patch)} />
    </>
  );
}

export function AxesCardSection({
  xAxis,
  yAxis,
  onChange,
}: {
  xAxis: AxisSettings;
  yAxis: AxisSettings;
  onChange: ChangeHandler;
}) {
  return (
    <>
      <div className="mt-6 flex items-center justify-between gap-3 border-t border-slate-200 pt-3 first:mt-0">
        <h4 className={SUBTITLE}>Eje X</h4>
        <ToggleSwitch
          checked={xAxis.visible}
          label="Mostrar eje X"
          onChange={() => onChange('xAxis', { visible: !xAxis.visible })}
        />
      </div>
      <AxisSection axis="xAxis" settings={xAxis} onChange={onChange} />
      <div className="mt-6 flex items-center justify-between gap-3 border-t border-slate-200 pt-3">
        <h4 className={SUBTITLE}>Eje Y</h4>
        <ToggleSwitch
          checked={yAxis.visible}
          label="Mostrar eje Y"
          onChange={() => onChange('yAxis', { visible: !yAxis.visible })}
        />
      </div>
      <AxisSection axis="yAxis" settings={yAxis} onChange={onChange} />
    </>
  );
}

export function AppearanceSection({
  settings,
  onChange,
}: {
  settings: AppearanceSettings;
  onChange: ChangeHandler;
}) {
  return (
    <>
      <ColorField
        label="Color de etiquetas"
        value={settings.labelColor}
        onChange={(color) => onChange('appearance', { labelColor: color })}
      />
      <SettingRow label="Tamaño de etiquetas">
        <NumberStepper
          value={settings.labelFontSize}
          min={8}
          max={20}
          onChange={(v) => onChange('appearance', { labelFontSize: Number(v) })}
          ariaLabel="Tamaño de las etiquetas en pixeles"
          compact
        />
      </SettingRow>
      <SettingRow label="Fondo del plano">
        <select
          className={SELECT_INPUT}
          value={settings.background}
          onChange={(e) => onChange('appearance', { background: e.target.value as PlaneBackground })}
          aria-label="Fondo del plano"
        >
          {BACKGROUND_OPTIONS.map((o) => (
            <option key={o.value} value={o.value}>
              {o.label}
            </option>
          ))}
        </select>
      </SettingRow>
    </>
  );
}
