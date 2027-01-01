'use client';
import { useState, useMemo } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';

interface Props {
  selected: string; // YYYY-MM-DD
  onChange: (date: string) => void;
  blockPastDates?: boolean;
  blockFutureDates?: boolean;
  highlightedDates?: string[]; // dates with existing meetings
}

const DAYS = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'];
const MONTHS = ['Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho', 'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro'];
const SHORT_MONTHS = ['Jan', 'Fev', 'Mar', 'Abr', 'Mai', 'Jun', 'Jul', 'Ago', 'Set', 'Out', 'Nov', 'Dez'];
const WEEKDAY_NAMES = ['Domingo', 'Segunda-feira', 'Terça-feira', 'Quarta-feira', 'Quinta-feira', 'Sexta-feira', 'Sábado'];

export function MiniCalendar({ selected, onChange, blockPastDates = true, blockFutureDates = false, highlightedDates = [] }: Props) {
  const today = new Date();
  const [viewYear, setViewYear] = useState(today.getFullYear());
  const [viewMonth, setViewMonth] = useState(today.getMonth());
  const [showMonthPicker, setShowMonthPicker] = useState(false);

  const todayStr = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`;

  const highlightedSet = useMemo(() => new Set(highlightedDates), [highlightedDates]);

  const days = useMemo(() => {
    const firstDay = new Date(viewYear, viewMonth, 1).getDay();
    const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();
    const daysInPrev = new Date(viewYear, viewMonth, 0).getDate();

    const cells: { day: number; month: number; year: number; current: boolean }[] = [];

    // Previous month days
    for (let i = firstDay - 1; i >= 0; i--) {
      const d = daysInPrev - i;
      cells.push({ day: d, month: viewMonth - 1, year: viewMonth === 0 ? viewYear - 1 : viewYear, current: false });
    }
    // Current month
    for (let d = 1; d <= daysInMonth; d++) {
      cells.push({ day: d, month: viewMonth, year: viewYear, current: true });
    }
    // Next month fill
    const remaining = 42 - cells.length;
    for (let d = 1; d <= remaining; d++) {
      cells.push({ day: d, month: viewMonth + 1, year: viewMonth === 11 ? viewYear + 1 : viewYear, current: false });
    }

    return cells;
  }, [viewYear, viewMonth]);

  const prev = () => {
    if (viewMonth === 0) { setViewMonth(11); setViewYear(y => y - 1); }
    else setViewMonth(m => m - 1);
  };

  const next = () => {
    if (viewMonth === 11) { setViewMonth(0); setViewYear(y => y + 1); }
    else setViewMonth(m => m + 1);
  };

  const toStr = (cell: { day: number; month: number; year: number }) => {
    const m = ((cell.month % 12) + 12) % 12;
    return `${cell.year}-${String(m + 1).padStart(2, '0')}-${String(cell.day).padStart(2, '0')}`;
  };

  const isPast = (dateStr: string) => blockPastDates && dateStr < todayStr;
  const isFuture = (dateStr: string) => blockFutureDates && dateStr > todayStr;
  const isBlocked = (dateStr: string) => isPast(dateStr) || isFuture(dateStr);

  // Get weekday for selected date
  const selectedWeekday = selected
    ? WEEKDAY_NAMES[new Date(selected + 'T00:00:00').getDay()]
    : '';

  return (
    <div className="bg-[var(--bg-card)] border border-[var(--border)] rounded-xl p-3 w-[280px]" style={{ boxShadow: '0 8px 32px rgba(0,0,0,0.4), 0 0 1px rgba(59,130,246,0.15)', backdropFilter: 'blur(12px)' }}>
      {/* Header with month/year quick picker */}
      <div className="flex items-center justify-between mb-3">
        <button type="button" onClick={prev} className="p-1 rounded hover:bg-[var(--bg-hover)] text-[var(--text-muted)] hover:text-[var(--text-primary)]">
          <ChevronLeft size={16} />
        </button>
        <button
          type="button"
          onClick={() => setShowMonthPicker(!showMonthPicker)}
          className="text-[13px] font-semibold text-[var(--text-primary)] hover:text-[var(--accent-blue)] transition-colors px-2 py-0.5 rounded hover:bg-[var(--bg-hover)]"
        >
          {SHORT_MONTHS[viewMonth]}/{String(viewYear).slice(2)}
        </button>
        <button type="button" onClick={next} className="p-1 rounded hover:bg-[var(--bg-hover)] text-[var(--text-muted)] hover:text-[var(--text-primary)]">
          <ChevronRight size={16} />
        </button>
      </div>

      {/* Month/Year quick picker */}
      {showMonthPicker && (
        <div className="mb-3 p-2 bg-[var(--bg-card)] border border-[var(--border)] rounded-lg">
          {/* Year navigation */}
          <div className="flex items-center justify-between mb-2">
            <button type="button" onClick={() => setViewYear(y => y - 1)} className="p-1 rounded hover:bg-[var(--bg-hover)] text-[var(--text-muted)]">
              <ChevronLeft size={14} />
            </button>
            <span className="text-[12px] font-semibold text-[var(--text-primary)]">{viewYear}</span>
            <button type="button" onClick={() => setViewYear(y => y + 1)} className="p-1 rounded hover:bg-[var(--bg-hover)] text-[var(--text-muted)]">
              <ChevronRight size={14} />
            </button>
          </div>
          {/* Month grid */}
          <div className="grid grid-cols-4 gap-1">
            {SHORT_MONTHS.map((m, i) => {
              const isCurrentMonth = i === viewMonth;
              const isPastMonth = blockPastDates && (viewYear < today.getFullYear() || (viewYear === today.getFullYear() && i < today.getMonth()));
              const isFutureMonth = blockFutureDates && (viewYear > today.getFullYear() || (viewYear === today.getFullYear() && i > today.getMonth()));
              const isBlockedMonth = isPastMonth || isFutureMonth;
              return (
                <button
                  key={m}
                  type="button"
                  disabled={isBlockedMonth}
                  onClick={() => { setViewMonth(i); setShowMonthPicker(false); }}
                  className={`py-1.5 rounded text-[11px] font-medium transition-all ${
                    isBlockedMonth ? 'text-[var(--text-muted)]/30 cursor-not-allowed' :
                    isCurrentMonth ? 'text-white font-bold' :
                    'text-[var(--text-secondary)] hover:bg-[var(--bg-hover)] hover:text-[var(--text-primary)]'
                  }`}
                  style={isCurrentMonth ? { background: 'linear-gradient(135deg, #3b82f6 0%, #2563eb 100%)' } : undefined}
                >
                  {m}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Day headers */}
      <div className="grid grid-cols-7 gap-0.5 mb-1">
        {DAYS.map(d => (
          <div key={d} className="text-[10px] text-[var(--text-muted)] text-center font-medium uppercase">{d}</div>
        ))}
      </div>

      {/* Days grid */}
      <div className="grid grid-cols-7 gap-0.5">
        {days.map((cell, i) => {
          const dateStr = toStr(cell);
          const isSelected = dateStr === selected;
          const isToday = dateStr === todayStr;
          const blocked = isBlocked(dateStr);
          const hasEvent = highlightedSet.has(dateStr);

          return (
            <button
              key={i}
              type="button"
              disabled={blocked && !isSelected}
              onClick={() => { if (!blocked) onChange(dateStr); }}
              className={`h-8 w-full rounded-md text-[12px] transition-all relative ${
                blocked && !isSelected ? 'text-[var(--text-muted)]/20 cursor-not-allowed' :
                !cell.current ? 'text-[var(--text-muted)]/30' :
                isSelected ? 'text-white font-bold' :
                isToday ? 'text-[var(--accent-blue)] font-semibold' :
                'text-[var(--text-secondary)] hover:bg-[var(--bg-hover)] hover:text-[var(--text-primary)]'
              }`}
              style={isSelected ? {
                background: 'linear-gradient(135deg, #3b82f6 0%, #2563eb 100%)',
              } : isToday ? {
                border: '1px solid var(--accent-blue)',
              } : undefined}
            >
              {cell.day}
              {hasEvent && !isSelected && (
                <span className="absolute bottom-0.5 left-1/2 -translate-x-1/2 w-1 h-1 rounded-full bg-[var(--accent-blue)]" />
              )}
            </button>
          );
        })}
      </div>

      {/* Selected date weekday display */}
      {selected && (
        <div className="mt-2 pt-2 border-t border-[var(--border)] text-center">
          <span className="text-[11px] text-[var(--accent-blue)] font-medium">{selectedWeekday}</span>
          <span className="text-[11px] text-[var(--text-muted)]"> - {new Date(selected + 'T00:00:00').toLocaleDateString('pt-BR', { day: '2-digit', month: 'long', year: 'numeric' })}</span>
        </div>
      )}
    </div>
  );
}
