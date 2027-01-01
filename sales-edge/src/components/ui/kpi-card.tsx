'use client';
import { memo, type ReactNode } from 'react';

interface KpiCardProps {
  label: string;
  value: string | number;
  sub?: string;
  /**
   * Explicação do número que só aparece ao passar o mouse (balão abaixo do card).
   * Alternativa enxuta ao `sub`, que ocupa uma linha fixa no card.
   */
  hint?: string;
  color?: 'green' | 'blue' | 'red' | 'yellow' | 'purple' | 'gold';
  icon?: ReactNode;
  /**
   * Variação percentual contra o período anterior de mesmo tamanho.
   * `null` = não há base de comparação (período anterior sem dados).
   */
  delta?: number | null;
  /** Texto do período comparado, ex.: "vs. jun/2026". Aparece abaixo do valor. */
  deltaLabel?: string;
  /** Quando true, cair é bom (usado em taxas e custos). Default: subir é bom. */
  deltaInverted?: boolean;
}

/** Formata a variação: sinal explícito, 1 casa, vírgula decimal. */
function fmtDelta(d: number): string {
  const sinal = d > 0 ? '+' : d < 0 ? '−' : '';
  return `${sinal}${Math.abs(d).toFixed(1).replace('.', ',')}%`;
}

const colorMap = {
  green: { text: 'text-[var(--accent-green)]', bg: 'var(--accent-green)' },
  blue: { text: 'text-[var(--accent-blue)]', bg: 'var(--accent-blue)' },
  red: { text: 'text-[var(--accent-red)]', bg: 'var(--accent-red)' },
  yellow: { text: 'text-[var(--accent-yellow)]', bg: 'var(--accent-yellow)' },
  purple: { text: 'text-[var(--accent-purple)]', bg: 'var(--accent-purple)' },
  gold: { text: 'text-[var(--accent-blue)]', bg: 'var(--accent-blue)' },
} as const;

export const KpiCard = memo(function KpiCard({
  label, value, sub, hint, color = 'blue', icon, delta, deltaLabel, deltaInverted = false,
}: KpiCardProps) {
  const palette = colorMap[color];
  const displayValue = typeof value === 'number' ? value.toLocaleString('pt-BR') : value;

  const temDelta = delta !== undefined && delta !== null && Number.isFinite(delta);
  const bom = temDelta && (deltaInverted ? delta! < 0 : delta! > 0);
  const ruim = temDelta && (deltaInverted ? delta! > 0 : delta! < 0);
  const deltaClass = bom
    ? 'text-[var(--accent-green)]'
    : ruim
      ? 'text-[var(--accent-red)]'
      : 'text-[var(--text-muted)]';

  return (
    // O balão do `hint` precisa escapar do overflow-hidden do card, por isso mora
    // num invólucro próprio.
    <div className="group/kpi relative min-w-0">
    <div
      className="group relative min-w-0 overflow-hidden bg-[var(--bg-card)] border border-[var(--border)] rounded-xl px-4 py-4 transition-all duration-200 hover:-translate-y-0.5 hover:border-transparent"
      style={{ ['--kpi-accent' as string]: palette.bg }}
    >
      {/* Accent bar on top */}
      <div
        className="absolute inset-x-0 top-0 h-[2px] opacity-70 group-hover:opacity-100 transition-opacity"
        style={{ background: palette.bg }}
      />

      {/* Hover glow ring — uses CSS var */}
      <div
        className="pointer-events-none absolute inset-0 rounded-xl opacity-0 group-hover:opacity-100 transition-opacity"
        style={{
          boxShadow: `0 0 0 1px ${palette.bg}55, 0 12px 32px -16px ${palette.bg}80`,
        }}
      />

      {/* Label row */}
      <div className="relative flex items-center justify-between gap-2 mb-2 min-w-0">
        <span className="text-[10.5px] text-[var(--text-muted)] uppercase tracking-[0.08em] font-medium truncate" title={label}>
          {label}
        </span>
        {icon && (
          <span className={`shrink-0 ${palette.text} opacity-70 group-hover:opacity-100 transition-opacity`}>
            {icon}
          </span>
        )}
      </div>

      {/* Value — adaptive sizing + overflow protection */}
      <div className="relative flex items-baseline gap-2 min-w-0">
        <div
          className={`font-bold tracking-tight tabular-nums leading-tight truncate ${palette.text}`}
          style={{ fontSize: 'clamp(1.125rem, 1.6vw + 0.3rem, 1.625rem)' }}
          title={String(displayValue)}
        >
          {displayValue}
        </div>
        {temDelta && (
          <span
            className={`shrink-0 text-[12px] font-semibold tabular-nums ${deltaClass}`}
            title={deltaLabel ? `${fmtDelta(delta!)} ${deltaLabel}` : fmtDelta(delta!)}
          >
            {fmtDelta(delta!)}
          </span>
        )}
      </div>

      {/* Período comparado — só aparece quando há delta */}
      {temDelta && deltaLabel && (
        <div className="relative text-[11px] text-[var(--text-muted)] mt-1 truncate">{deltaLabel}</div>
      )}

      {/* Sub */}
      {sub && (
        <div className="relative text-[11px] text-[var(--text-secondary)] mt-1 truncate" title={sub}>
          {sub}
        </div>
      )}
    </div>
      {hint && (
        <div
          role="tooltip"
          className="pointer-events-none absolute left-2 right-2 top-full mt-1.5 z-30 rounded-lg border border-[var(--border)] bg-[var(--bg-secondary)] px-3 py-2 text-[11.5px] leading-snug text-[var(--text-secondary)] shadow-lg opacity-0 translate-y-[-2px] transition-all duration-150 group-hover/kpi:opacity-100 group-hover/kpi:translate-y-0"
        >
          {hint}
        </div>
      )}
    </div>
  );
});
