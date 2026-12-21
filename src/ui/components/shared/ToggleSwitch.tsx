interface ToggleSwitchProps {
  checked: boolean;
  disabled?: boolean;
  label: string;
  title?: string;
  onChange: () => void;
}

export function ToggleSwitch({ checked, disabled, label, title, onChange }: ToggleSwitchProps) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      title={title}
      disabled={disabled}
      className={`relative h-[18px] w-[30px] shrink-0 cursor-pointer rounded-full p-0 transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-600 disabled:cursor-not-allowed disabled:opacity-35 ${
        checked ? 'bg-sky-600' : 'bg-slate-300'
      }`}
      onClick={onChange}
    >
      <span
        aria-hidden="true"
        className={`absolute left-0.5 top-0.5 h-3.5 w-3.5 rounded-full bg-white shadow-sm transition-transform duration-150 ${
          checked ? 'translate-x-3' : ''
        }`}
      />
    </button>
  );
}
