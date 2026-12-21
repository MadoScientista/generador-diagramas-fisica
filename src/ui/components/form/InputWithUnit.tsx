import { identToHTML } from '../../../core/format.ts';
import { UnitSelect } from './UnitSelect.tsx';
import { FIELD_LABEL, TEXT_INPUT } from '../shared/styles.ts';

interface InputWithUnitProps {
  id: string;
  label: string;
  value: string;
  placeholder: string;
  unit: string;
  units: readonly string[];
  onChange: (value: string) => void;
  onUnitChange: (unit: string) => void;
  disabled?: boolean;
}

export function InputWithUnit({
  id,
  label,
  value,
  placeholder,
  unit,
  units,
  onChange,
  onUnitChange,
  disabled,
}: InputWithUnitProps) {
  const richPlaceholder = identToHTML(placeholder);

  return (
    <div className="flex flex-col gap-2">
      <label htmlFor={id} className={FIELD_LABEL}>
        {label}
      </label>
      <div className="grid grid-cols-[1fr_auto]">
        <div className="relative">
          <input
            id={id}
            type="text"
            value={value}
            onChange={(e) => onChange(e.target.value)}
            placeholder={richPlaceholder ? '' : placeholder}
            disabled={disabled}
            autoComplete="off"
            className={`${TEXT_INPUT} rounded-r-none border-r-0 focus:z-10`}
          />
          {richPlaceholder && !value && (
            <span
              className="pointer-events-none absolute inset-0 truncate px-3 py-2 text-base text-slate-400"
              aria-hidden="true"
              dangerouslySetInnerHTML={{ __html: richPlaceholder }}
            />
          )}
        </div>
        <UnitSelect value={unit} units={units} onChange={onUnitChange} disabled={disabled} />
      </div>
    </div>
  );
}
