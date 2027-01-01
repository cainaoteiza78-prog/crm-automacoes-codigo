'use client';
import { useState, useRef, useEffect } from 'react';
import { Calendar } from 'lucide-react';
import { MiniCalendar } from '@/components/meetings/mini-calendar';

interface Props {
  value: string; // YYYY-MM-DD
  onChange: (date: string) => void;
  placeholder?: string;
  blockPastDates?: boolean;
  highlightedDates?: string[];
  displayFormat?: 'iso' | 'ptBR'; // "2026-03-03" or "03/03/2026"
  /** 'sm' = versão compacta, para barras de filtro. */
  size?: 'md' | 'sm';
}

export function DatePickerPopover({
  value,
  onChange,
  placeholder = 'Selecione uma data',
  blockPastDates = false,
  highlightedDates,
  displayFormat = 'ptBR',
  size = 'md',
}: Props) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const displayValue = () => {
    if (!value) return '';
    if (displayFormat === 'ptBR') {
      const [y, m, d] = value.split('-');
      return `${d}/${m}/${y}`;
    }
    return value;
  };

  const handleChange = (date: string) => {
    onChange(date);
    setOpen(false);
  };

  return (
    <div className="relative" ref={ref}>
      <button
        type="button"
        onClick={() => setOpen(!open)}
        className={`w-full ${size === 'sm' ? 'px-2.5 py-1.5 min-h-[44px] sm:min-h-0 text-[12px]' : 'px-3 py-2 text-[13px]'} rounded-lg border border-[var(--border)] bg-[var(--bg-card)] outline-none text-left flex items-center justify-between gap-2 hover:border-[var(--accent-blue)] transition-colors`}
      >
        <span className={value ? 'text-[var(--text-primary)]' : 'text-[var(--text-muted)]'}>
          {displayValue() || placeholder}
        </span>
        <Calendar size={size === 'sm' ? 13 : 14} className="text-[var(--text-muted)] shrink-0" />
      </button>

      {open && (
        <div className="absolute z-50 mt-1">
          <MiniCalendar
            selected={value}
            onChange={handleChange}
            blockPastDates={blockPastDates}
            highlightedDates={highlightedDates}
          />
        </div>
      )}
    </div>
  );
}
