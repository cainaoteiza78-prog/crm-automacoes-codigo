'use client';
import { useState, useRef, useEffect } from 'react';
import { ChevronLeft, ChevronRight, Calendar } from 'lucide-react';

const SHORT_MONTHS = ['Jan', 'Fev', 'Mar', 'Abr', 'Mai', 'Jun', 'Jul', 'Ago', 'Set', 'Out', 'Nov', 'Dez'];
const FULL_MONTHS = ['JAN', 'FEV', 'MAR', 'ABR', 'MAI', 'JUN', 'JUL', 'AGO', 'SET', 'OUT', 'NOV', 'DEZ'];

interface Props {
  value: string; // e.g. "AGO/26" or "fev./26"
  onChange: (value: string) => void;
  placeholder?: string;
  format?: 'upper' | 'lower'; // "AGO/26" vs "fev./26"
}

export function MonthYearPicker({ value, onChange, placeholder = 'Selecione mês/ano', format = 'upper' }: Props) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const today = new Date();
  const [viewYear, setViewYear] = useState(today.getFullYear());

  // Parse current value to highlight
  const parseValue = () => {
    if (!value) return { month: -1, year: -1 };
    const parts = value.replace('.', '').split('/');
    if (parts.length !== 2) return { month: -1, year: -1 };
    const monthStr = parts[0].toUpperCase().replace('.', '');
    const yearStr = parts[1];
    const monthIdx = FULL_MONTHS.findIndex(m => m === monthStr.slice(0, 3));
    const year = yearStr.length === 2 ? 2000 + parseInt(yearStr) : parseInt(yearStr);
    return { month: monthIdx, year };
  };

  const parsed = parseValue();

  useEffect(() => {
    if (parsed.year > 0) setViewYear(parsed.year);
  }, [value]);

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const selectMonth = (monthIdx: number) => {
    const yearStr = String(viewYear).slice(2);
    if (format === 'lower') {
      const lowerMonths = ['jan.', 'fev.', 'mar.', 'abr.', 'mai.', 'jun.', 'jul.', 'ago.', 'set.', 'out.', 'nov.', 'dez.'];
      onChange(`${lowerMonths[monthIdx]}/${yearStr}`);
    } else {
      onChange(`${FULL_MONTHS[monthIdx]}/${yearStr}`);
    }
    setOpen(false);
  };

  return (
    <div className="relative" ref={ref}>
      <button
        type="button"
        onClick={() => setOpen(!open)}
        className="w-full px-3 py-2 rounded-lg border border-[var(--border)] bg-[var(--bg-card)] text-[13px] outline-none text-left flex items-center justify-between gap-2 hover:border-[var(--accent-gold)] transition-colors"
      >
        <span className={value ? 'text-[var(--text-primary)]' : 'text-[var(--text-muted)]'}>
          {value || placeholder}
        </span>
        <Calendar size={14} className="text-[var(--text-muted)]" />
      </button>

      {open && (
        <div className="absolute z-50 mt-1 bg-[var(--bg-secondary)] border border-[var(--border)] rounded-xl p-3 shadow-lg w-[240px]">
          {/* Year navigation */}
          <div className="flex items-center justify-between mb-3">
            <button type="button" onClick={() => setViewYear(y => y - 1)} className="p-1 rounded hover:bg-[var(--bg-hover)] text-[var(--text-muted)] hover:text-[var(--text-primary)]">
              <ChevronLeft size={16} />
            </button>
            <span className="text-[14px] font-bold text-[var(--text-primary)]">{viewYear}</span>
            <button type="button" onClick={() => setViewYear(y => y + 1)} className="p-1 rounded hover:bg-[var(--bg-hover)] text-[var(--text-muted)] hover:text-[var(--text-primary)]">
              <ChevronRight size={16} />
            </button>
          </div>

          {/* Month grid */}
          <div className="grid grid-cols-4 gap-1.5">
            {SHORT_MONTHS.map((m, i) => {
              const isSelected = parsed.month === i && parsed.year === viewYear;
              return (
                <button
                  key={m}
                  type="button"
                  onClick={() => selectMonth(i)}
                  className={`py-2 rounded-lg text-[12px] font-medium transition-all ${
                    isSelected
                      ? 'text-white font-bold'
                      : 'text-[var(--text-secondary)] hover:bg-[var(--bg-hover)] hover:text-[var(--text-primary)]'
                  }`}
                  style={isSelected ? { background: 'linear-gradient(135deg, #3b82f6 0%, #2563eb 100%)' } : undefined}
                >
                  {m}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
