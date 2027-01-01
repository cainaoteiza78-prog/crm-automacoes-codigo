'use client';
import { useState, useRef, useEffect } from 'react';
import { ChevronDown, Check, X } from 'lucide-react';

interface Props {
  label: string;          // "Fontes"
  placeholder?: string;   // "Todas as Fontes"
  options: string[];
  value: string[];
  onChange: (value: string[]) => void;
  /** 'sm' = versão compacta, para barras de filtro numa linha só. */
  size?: 'md' | 'sm';
}

export function MultiSelect({ label, placeholder, options, value, onChange, size = 'md' }: Props) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const ph = placeholder || `Todas as ${label}`;

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const toggle = (opt: string) => {
    if (value.includes(opt)) onChange(value.filter(v => v !== opt));
    else onChange([...value, opt]);
  };

  const clearAll = (e: React.MouseEvent) => {
    e.stopPropagation();
    onChange([]);
  };

  const buttonLabel =
    value.length === 0 ? ph
    : value.length === 1 ? value[0]
    : `${value.length} ${label.toLowerCase()} selecionadas`;

  return (
    <div className="relative" ref={ref}>
      <button
        type="button"
        onClick={() => setOpen(o => !o)}
        className={`inline-flex items-center gap-2 rounded-lg border outline-none transition-colors ${size === 'sm' ? 'px-2.5 py-1.5 min-h-[44px] sm:min-h-0 text-[12px] min-w-[120px] max-w-[170px]' : 'px-3 py-2 text-[13px] min-w-[170px]'} ${
          value.length > 0
            ? 'border-[var(--accent-blue)] bg-[var(--accent-blue)]/10 text-[var(--text-primary)]'
            : 'border-[var(--border)] bg-[var(--bg-card)] text-[var(--text-primary)] hover:border-[var(--accent-blue)]/60'
        }`}
      >
        <span className="flex-1 text-left truncate">{buttonLabel}</span>
        {value.length > 0 ? (
          <span
            onClick={clearAll}
            role="button"
            aria-label="Limpar"
            className="p-0.5 -my-0.5 -mr-1 rounded hover:bg-[var(--bg-hover)] text-[var(--text-muted)] hover:text-[var(--accent-red)]"
          >
            <X size={13} />
          </span>
        ) : (
          <ChevronDown size={14} className="text-[var(--text-muted)]" />
        )}
      </button>

      {open && (
        <div className="absolute z-50 mt-1 left-0 min-w-[220px] max-h-[280px] overflow-y-auto bg-[var(--bg-secondary)] border border-[var(--border)] rounded-xl shadow-lg p-1">
          {options.length === 0 ? (
            <div className="px-3 py-2 text-[12px] text-[var(--text-muted)]">Sem opções</div>
          ) : (
            options.map(opt => {
              const checked = value.includes(opt);
              return (
                <button
                  key={opt}
                  type="button"
                  onClick={() => toggle(opt)}
                  className={`w-full flex items-center gap-2 px-2.5 py-1.5 rounded-lg text-[13px] text-left transition-colors ${
                    checked
                      ? 'bg-[var(--accent-blue)]/15 text-[var(--text-primary)]'
                      : 'text-[var(--text-secondary)] hover:bg-[var(--bg-hover)]'
                  }`}
                >
                  <span
                    className={`w-4 h-4 rounded border flex items-center justify-center ${
                      checked
                        ? 'bg-[var(--accent-blue)] border-[var(--accent-blue)]'
                        : 'border-[var(--border)] bg-[var(--bg-card)]'
                    }`}
                  >
                    {checked && <Check size={11} className="text-white" />}
                  </span>
                  <span className="flex-1 truncate">{opt}</span>
                </button>
              );
            })
          )}
        </div>
      )}
    </div>
  );
}
