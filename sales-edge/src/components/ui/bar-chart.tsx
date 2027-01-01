'use client';
import { memo } from 'react';
import {
  ResponsiveContainer,
  BarChart as RBarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Cell,
  LabelList,
} from 'recharts';

interface BarChartProps {
  title: string;
  data: Record<string, number>;
  colorMap?: Record<string, string>;
  total?: number;
  formatValue?: (v: number) => string;
  /**
   * Mantém a ordem de inserção das chaves em vez de ordenar por valor desc.
   * Necessário quando o eixo tem ordem própria (faixas de dias, meses): ordenar
   * "3 dias" antes de "1 dia" só porque tem mais casos destruiria a leitura.
   */
  preserveOrder?: boolean;
}

type Row = { label: string; value: number };

type TooltipInnerProps = {
  active?: boolean;
  payload?: Array<{ payload: Row }>;
  formatValue?: (v: number) => string;
  totalVal: number;
};

function TooltipContent({ active, payload, formatValue, totalVal }: TooltipInnerProps) {
  if (!active || !payload || !payload.length) return null;
  const row = payload[0].payload;
  const pct = totalVal > 0 ? ((row.value / totalVal) * 100).toFixed(1) : '0';
  return (
    <div style={{ background: 'var(--bg-elevated)', border: '1px solid var(--border)', borderRadius: 8, padding: '8px 11px', boxShadow: 'var(--shadow-card-flat)', fontSize: 12 }}>
      <div style={{ color: 'var(--text-primary)', fontWeight: 600 }}>{row.label}</div>
      <div style={{ color: 'var(--accent)', marginTop: 2 }}>
        {formatValue ? formatValue(row.value) : row.value}
        <span style={{ color: 'var(--text-muted)' }}> · {pct}%</span>
      </div>
    </div>
  );
}

export const BarChart = memo(function BarChart({ title, data, colorMap = {}, total, formatValue, preserveOrder }: BarChartProps) {
  const rows: Row[] = Object.entries(data).map(([label, value]) => ({ label, value }));
  if (!preserveOrder) rows.sort((a, b) => b.value - a.value);

  // Com ordem preservada o primeiro item não é mais o maior — o destaque passa
  // a seguir o valor, senão a barra realçada seria arbitrária.
  const maxVal = rows.reduce((m, r) => Math.max(m, r.value), 0);
  const bestIndex = preserveOrder ? rows.findIndex(r => r.value === maxVal && r.value > 0) : 0;

  const totalVal = total ?? rows.reduce((a, r) => a + r.value, 0);
  const longest = rows.reduce((m, r) => Math.max(m, r.label.length), 0);
  const yWidth = Math.min(160, Math.max(78, longest * 6.4 + 16));
  const chartHeight = Math.max(120, rows.length * 40 + 12);

  // Margem direita dinâmica: a barra mais longa vai até a borda do plot e o
  // rótulo de valor (position="right") é desenhado PRA FORA dela. Se a margem
  // não couber o maior rótulo formatado, ele é cortado na borda do card.
  // Dimensionamos a partir do maior rótulo (bold 11px ≈ 6.6px/char + offset).
  const longestValLen = rows.reduce(
    (m, r) => Math.max(m, (formatValue ? formatValue(r.value) : String(r.value)).length),
    0,
  );
  const rightMargin = Math.min(150, Math.max(48, Math.round(longestValLen * 6.6 + 16)));

  return (
    <div className="bg-[var(--bg-card)] border border-[var(--border)] rounded-xl p-5">
      <div className="text-sm font-semibold mb-4">{title}</div>

      {rows.length === 0 ? (
        <div className="text-[12px] text-[var(--text-muted)] py-6 text-center">Sem dados no período.</div>
      ) : (
        <div style={{ width: '100%', height: chartHeight }}>
          <ResponsiveContainer width="100%" height="100%">
            <RBarChart data={rows} layout="vertical" margin={{ top: 2, right: rightMargin, bottom: 2, left: 4 }} barCategoryGap={10}>
              <defs>
                <linearGradient id="seBarGrad" x1="0" y1="0" x2="1" y2="0">
                  <stop offset="0%" stopColor="#4a7080" />
                  <stop offset="100%" stopColor="#809cab" />
                </linearGradient>
                {/* destaque da melhor variável (maior valor) — tom mais claro */}
                <linearGradient id="seBarGradBest" x1="0" y1="0" x2="1" y2="0">
                  <stop offset="0%" stopColor="#809cab" />
                  <stop offset="100%" stopColor="#c9dde5" />
                </linearGradient>
              </defs>
              <CartesianGrid horizontal={false} stroke="var(--border-subtle)" strokeDasharray="3 3" />
              <XAxis type="number" hide domain={[0, 'dataMax']} />
              <YAxis type="category" dataKey="label" width={yWidth} tick={{ fill: 'var(--text-secondary)', fontSize: 12 }} tickLine={false} axisLine={false} />
              <Tooltip
                cursor={{ fill: 'var(--accent)', fillOpacity: 0.06 }}
                content={(props) => (
                  <TooltipContent active={props.active} payload={props.payload as unknown as Array<{ payload: Row }> | undefined} formatValue={formatValue} totalVal={totalVal} />
                )}
              />
              <Bar
                dataKey="value"
                radius={[0, 8, 8, 0]}
                barSize={18}
                background={{ fill: 'var(--bg-secondary)', radius: 9 }}
                // Escala linear com valores de ordens de grandeza distintas fazia a barra
                // Formatação monetária para exibição nos indicadores do gráfico.
                // garante que todo valor não-nulo continue legível como barra.
                minPointSize={6}
                isAnimationActive
                animationDuration={650}
              >
                {rows.map((r, i) => (
                  <Cell key={r.label} fill={colorMap[r.label] || (i === bestIndex ? 'url(#seBarGradBest)' : 'url(#seBarGrad)')} />
                ))}
                <LabelList
                  dataKey="value"
                  position="right"
                  formatter={(value) => (formatValue ? formatValue(Number(value)) : String(value))}
                  style={{ fill: 'var(--text-primary)', fontSize: 11, fontWeight: 700 }}
                />
              </Bar>
            </RBarChart>
          </ResponsiveContainer>
        </div>
      )}
    </div>
  );
});
