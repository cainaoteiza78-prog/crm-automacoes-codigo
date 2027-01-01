'use client'

import { useMemo, useState } from 'react'
import { ChevronLeft, ChevronRight } from 'lucide-react'

interface Props {
  selected: string                  // YYYY-MM-DD
  onChange: (date: string) => void
  blockPastDates?: boolean
  blockFutureDates?: boolean
  highlightedDates?: string[]       // dias com eventos
  className?: string
}

const DAYS = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb']
const SHORT_MONTHS = ['Jan', 'Fev', 'Mar', 'Abr', 'Mai', 'Jun', 'Jul', 'Ago', 'Set', 'Out', 'Nov', 'Dez']
const WEEKDAY_NAMES = ['Domingo', 'Segunda-feira', 'Terça-feira', 'Quarta-feira', 'Quinta-feira', 'Sexta-feira', 'Sábado']

export function MiniCalendar({
  selected,
  onChange,
  blockPastDates = false,
  blockFutureDates = false,
  highlightedDates = [],
  className = '',
}: Props) {
  const today = new Date()
  const todayStr = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`

  // ancora visualização no selecionado se houver, senão hoje
  const initialDate = useMemo(() => {
    if (selected) {
      const [y, m] = selected.split('-').map(Number)
      if (y && m) return new Date(y, m - 1, 1)
    }
    return new Date(today.getFullYear(), today.getMonth(), 1)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const [viewYear, setViewYear] = useState(initialDate.getFullYear())
  const [viewMonth, setViewMonth] = useState(initialDate.getMonth())
  const [showMonthPicker, setShowMonthPicker] = useState(false)

  const highlightedSet = useMemo(() => new Set(highlightedDates), [highlightedDates])

  const days = useMemo(() => {
    const firstDay = new Date(viewYear, viewMonth, 1).getDay()
    const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate()
    const daysInPrev = new Date(viewYear, viewMonth, 0).getDate()

    const cells: { day: number; month: number; year: number; current: boolean }[] = []

    for (let i = firstDay - 1; i >= 0; i--) {
      const d = daysInPrev - i
      cells.push({ day: d, month: viewMonth - 1, year: viewMonth === 0 ? viewYear - 1 : viewYear, current: false })
    }
    for (let d = 1; d <= daysInMonth; d++) {
      cells.push({ day: d, month: viewMonth, year: viewYear, current: true })
    }
    const remaining = 42 - cells.length
    for (let d = 1; d <= remaining; d++) {
      cells.push({ day: d, month: viewMonth + 1, year: viewMonth === 11 ? viewYear + 1 : viewYear, current: false })
    }
    return cells
  }, [viewYear, viewMonth])

  const prev = () => {
    if (viewMonth === 0) { setViewMonth(11); setViewYear(y => y - 1) }
    else setViewMonth(m => m - 1)
  }
  const next = () => {
    if (viewMonth === 11) { setViewMonth(0); setViewYear(y => y + 1) }
    else setViewMonth(m => m + 1)
  }

  const toStr = (cell: { day: number; month: number; year: number }) => {
    const m = ((cell.month % 12) + 12) % 12
    return `${cell.year}-${String(m + 1).padStart(2, '0')}-${String(cell.day).padStart(2, '0')}`
  }

  const isPast = (s: string) => blockPastDates && s < todayStr
  const isFuture = (s: string) => blockFutureDates && s > todayStr
  const isBlocked = (s: string) => isPast(s) || isFuture(s)

  const selectedWeekday = selected ? WEEKDAY_NAMES[new Date(selected + 'T00:00:00').getDay()] : ''

  return (
    <div
      className={`bg-bg-card border border-border rounded-xl p-3 w-full sm:w-[280px] shadow-xl ${className}`}
      style={{ boxShadow: '0 8px 32px rgba(0,0,0,0.45), 0 0 1px rgba(128,156,171,0.18)' }}
    >
      <div className="flex items-center justify-between mb-3">
        <button
          type="button"
          onClick={prev}
          className="p-1 rounded text-text-muted hover:text-text-primary hover:bg-bg-hover transition-colors"
        >
          <ChevronLeft size={16} />
        </button>
        <button
          type="button"
          onClick={() => setShowMonthPicker(s => !s)}
          className="text-[13px] font-semibold text-text-primary hover:text-accent-light transition-colors px-2 py-0.5 rounded hover:bg-bg-hover capitalize"
        >
          {SHORT_MONTHS[viewMonth]}/{String(viewYear).slice(2)}
        </button>
        <button
          type="button"
          onClick={next}
          className="p-1 rounded text-text-muted hover:text-text-primary hover:bg-bg-hover transition-colors"
        >
          <ChevronRight size={16} />
        </button>
      </div>

      {showMonthPicker && (
        <div className="mb-3 p-2 bg-bg-secondary border border-border rounded-lg">
          <div className="flex items-center justify-between mb-2">
            <button
              type="button"
              onClick={() => setViewYear(y => y - 1)}
              className="p-1 rounded text-text-muted hover:bg-bg-hover"
            >
              <ChevronLeft size={14} />
            </button>
            <span className="text-[12px] font-semibold text-text-primary">{viewYear}</span>
            <button
              type="button"
              onClick={() => setViewYear(y => y + 1)}
              className="p-1 rounded text-text-muted hover:bg-bg-hover"
            >
              <ChevronRight size={14} />
            </button>
          </div>
          <div className="grid grid-cols-4 gap-1">
            {SHORT_MONTHS.map((m, i) => {
              const isCurrentMonth = i === viewMonth
              const isPastMonth = blockPastDates && (viewYear < today.getFullYear() || (viewYear === today.getFullYear() && i < today.getMonth()))
              const isFutureMonth = blockFutureDates && (viewYear > today.getFullYear() || (viewYear === today.getFullYear() && i > today.getMonth()))
              const isBlockedMonth = isPastMonth || isFutureMonth
              return (
                <button
                  key={m}
                  type="button"
                  disabled={isBlockedMonth}
                  onClick={() => { setViewMonth(i); setShowMonthPicker(false) }}
                  className={`py-1.5 rounded text-[11px] font-medium transition-all ${
                    isBlockedMonth
                      ? 'text-text-muted/30 cursor-not-allowed'
                      : isCurrentMonth
                        ? 'bg-accent text-bg-primary font-bold'
                        : 'text-text-secondary hover:bg-bg-hover hover:text-text-primary'
                  }`}
                >
                  {m}
                </button>
              )
            })}
          </div>
        </div>
      )}

      <div className="grid grid-cols-7 gap-0.5 mb-1">
        {DAYS.map(d => (
          <div key={d} className="text-[10px] text-text-muted text-center font-semibold uppercase tracking-wider">{d}</div>
        ))}
      </div>

      <div className="grid grid-cols-7 gap-0.5">
        {days.map((cell, i) => {
          const dateStr = toStr(cell)
          const isSelected = dateStr === selected
          const isToday = dateStr === todayStr
          const blocked = isBlocked(dateStr)
          const hasEvent = highlightedSet.has(dateStr)

          return (
            <button
              key={i}
              type="button"
              disabled={blocked && !isSelected}
              onClick={() => { if (!blocked) onChange(dateStr) }}
              className={`h-8 w-full rounded-md text-[12px] font-medium transition-all relative ${
                blocked && !isSelected
                  ? 'text-text-muted/20 cursor-not-allowed'
                  : !cell.current
                    ? 'text-text-muted/40'
                    : isSelected
                      ? 'bg-accent text-bg-primary font-bold shadow-md'
                      : isToday
                        ? 'text-accent-light font-semibold border border-accent/40'
                        : 'text-text-secondary hover:bg-bg-hover hover:text-text-primary'
              }`}
            >
              {cell.day}
              {hasEvent && !isSelected && (
                <span className="absolute bottom-0.5 left-1/2 -translate-x-1/2 w-1 h-1 rounded-full bg-accent-light" />
              )}
            </button>
          )
        })}
      </div>

      {selected && (
        <div className="mt-2 pt-2 border-t border-border text-center">
          <span className="text-[11px] text-accent-light font-semibold">{selectedWeekday}</span>
          <span className="text-[11px] text-text-muted">
            {' · '}
            {new Date(selected + 'T00:00:00').toLocaleDateString('pt-BR', { day: '2-digit', month: 'long', year: 'numeric' })}
          </span>
        </div>
      )}
    </div>
  )
}
