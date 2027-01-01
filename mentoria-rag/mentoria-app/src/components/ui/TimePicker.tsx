'use client'

import { Clock } from 'lucide-react'

interface Props {
  value: string                       // HH:MM
  onChange: (time: string) => void
  startHour?: number                  // default 7
  endHour?: number                    // default 22
  step?: 5 | 10 | 15 | 30             // default 15
  className?: string
}

export function TimePicker({
  value,
  onChange,
  startHour = 7,
  endHour = 22,
  step = 15,
  className = '',
}: Props) {
  const [h, m] = (value || '09:00').split(':')

  const hours = Array.from({ length: endHour - startHour + 1 }, (_, i) => String(startHour + i).padStart(2, '0'))
  const minutes: string[] = []
  for (let i = 0; i < 60; i += step) minutes.push(String(i).padStart(2, '0'))

  const update = (part: 'h' | 'm', v: string) => {
    if (part === 'h') onChange(`${v}:${m}`)
    else onChange(`${h}:${v}`)
  }

  return (
    <div className={`inline-flex items-center gap-2 ${className}`}>
      <Clock className="w-4 h-4 text-accent-light shrink-0" />
      <select
        value={h}
        onChange={e => update('h', e.target.value)}
        className="px-3 py-2 rounded-lg border border-border bg-bg-card text-text-primary text-sm font-mono outline-none focus:border-accent/60 transition-colors"
      >
        {hours.map(hh => <option key={hh} value={hh}>{hh}</option>)}
      </select>
      <span className="text-text-muted font-bold">:</span>
      <select
        value={m}
        onChange={e => update('m', e.target.value)}
        className="px-3 py-2 rounded-lg border border-border bg-bg-card text-text-primary text-sm font-mono outline-none focus:border-accent/60 transition-colors"
      >
        {minutes.map(mm => <option key={mm} value={mm}>{mm}</option>)}
      </select>
    </div>
  )
}
