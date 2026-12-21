import { useState, useRef, useLayoutEffect, useCallback, type ReactNode } from 'react';

interface CollapsibleCardProps {
  title: string;
  defaultOpen?: boolean;
  children: ReactNode;
  open?: boolean;
  onToggle?: () => void;
}

export function CollapsibleCard({ title, defaultOpen = true, children, open, onToggle }: CollapsibleCardProps) {
  const [internalOpen, setInternalOpen] = useState(defaultOpen);
  const bodyRef = useRef<HTMLDivElement>(null);
  const [maxHeight, setMaxHeight] = useState(() => (open ?? defaultOpen) ? 1000 : 0);
  const prevOpenRef = useRef(open ?? internalOpen);

  const isOpen = open ?? internalOpen;

  const measureHeight = useCallback(() => {
    const el = bodyRef.current;
    if (!el) return;
    const h = el.scrollHeight;
    if (h <= 0) return;
    // padding vertical del cuerpo abierto: pt-3 (0.75rem) + pb-6 (1.5rem)
    const fs = parseFloat(getComputedStyle(el).fontSize) || 16;
    const openPad = (0.75 + 1.5) * fs;
    setMaxHeight(h + openPad);
  }, []);

  useLayoutEffect(measureHeight, [children, measureHeight]);
  useLayoutEffect(() => {
    const prev = prevOpenRef.current;
    prevOpenRef.current = isOpen;
    if (isOpen && !prev) measureHeight();
  }, [isOpen, measureHeight]);

  const handleToggle = () => {
    if (onToggle) {
      onToggle();
    } else {
      setInternalOpen((prev) => !prev);
    }
  };

  return (
    <div className="w-full rounded-xl border border-slate-200 bg-white shadow-sm">
      <button
        type="button"
        className="flex w-full items-center justify-between gap-3 rounded-t-xl px-6 py-4 text-left text-base font-semibold text-slate-800 transition-colors hover:bg-slate-50 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-sky-600"
        onClick={handleToggle}
        aria-expanded={isOpen}
      >
        <span>{title}</span>
        <span
          aria-hidden="true"
          className={`text-[0.7rem] text-slate-400 transition-transform duration-200 ${isOpen ? 'rotate-180' : ''}`}
        >
          &#9660;
        </span>
      </button>
      <div
        ref={bodyRef}
        className={`flex flex-col gap-2 px-6 transition-[max-height,opacity,padding] duration-300 ease-out ${
          isOpen ? 'overflow-visible pb-6 pt-3 opacity-100' : 'overflow-hidden py-0 opacity-0'
        }`}
        style={{ maxHeight: isOpen ? maxHeight : 0 }}
      >
        {children}
      </div>
    </div>
  );
}
