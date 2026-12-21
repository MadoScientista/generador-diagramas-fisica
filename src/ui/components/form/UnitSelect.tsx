import { useState, useEffect, useCallback, useRef } from 'react';
import { displayUnitHTML } from '../../../core/units.ts';

interface UnitSelectProps {
  value: string;
  units: readonly string[];
  onChange: (unit: string) => void;
  disabled?: boolean;
}

const TRIGGER_BASE =
  'w-[70px] rounded-r-lg border border-slate-300 px-2 py-2 text-center text-base transition-colors focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-sky-600';

export function UnitSelect({ value, units, onChange, disabled }: UnitSelectProps) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  const handleClickOutside = useCallback((e: MouseEvent) => {
    if (ref.current && !ref.current.contains(e.target as Node)) {
      setOpen(false);
    }
  }, []);

  useEffect(() => {
    if (open) {
      document.addEventListener('mousedown', handleClickOutside);
      return () => document.removeEventListener('mousedown', handleClickOutside);
    }
  }, [open, handleClickOutside]);

  if (units.length <= 1) {
    return (
      <div className="relative">
        <button
          className={`${TRIGGER_BASE} cursor-default bg-slate-50 text-slate-700`}
          disabled
          type="button"
        >
          <span dangerouslySetInnerHTML={{ __html: displayUnitHTML(value) }} />
        </button>
      </div>
    );
  }

  return (
    <div className="relative" ref={ref}>
      <button
        className={`${TRIGGER_BASE} cursor-pointer bg-slate-50 text-slate-700 hover:bg-slate-100 disabled:cursor-default disabled:bg-slate-100 disabled:text-slate-400`}
        onClick={() => { if (!disabled) setOpen((prev) => !prev); }}
        disabled={disabled}
        type="button"
        aria-haspopup="listbox"
        aria-expanded={open}
      >
        <span dangerouslySetInnerHTML={{ __html: displayUnitHTML(value) }} />
      </button>
      {open && (
        <ul
          className="absolute left-0 top-full z-30 mt-0.5 w-max min-w-full list-none rounded-lg border border-slate-200 bg-white p-1 shadow-lg shadow-slate-900/10"
          role="listbox"
          tabIndex={-1}
        >
          {units.map((u) => (
            <li
              key={u}
              role="option"
              aria-selected={u === value}
              className={`cursor-pointer rounded-md px-3 py-1.5 text-center text-base transition-colors hover:bg-slate-100 ${
                u === value ? 'bg-sky-50 font-medium text-sky-800' : 'text-slate-700'
              }`}
              onClick={() => { onChange(u); setOpen(false); }}
              dangerouslySetInnerHTML={{ __html: displayUnitHTML(u) }}
            />
          ))}
        </ul>
      )}
    </div>
  );
}
