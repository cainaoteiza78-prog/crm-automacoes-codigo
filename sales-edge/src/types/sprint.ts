// === Sprint Comercial System ===

export type SprintStatus = 'draft' | 'active' | 'ended';
export type SprintType = 'tatico' | 'elite';

export type SprintMetric =
  | 'goal_percent'       // % da meta atingida
  | 'cash_total'         // caixa total R$
  | 'wins'               // número de vendas fechadas
  | 'calls_done'         // calls realizadas
  | 'show_rate'          // taxa de show (%)
  | 'meetings_scheduled' // reuniões agendadas (SDR)
  | 'leads_contacted'    // leads contatados (SDR)
  | 'custom';            // métrica customizada (label manual)

export type SprintCondition = 'gte' | 'lte' | 'eq' | 'between';

export interface SprintRule {
  id: string;
  metric: SprintMetric;
  customLabel?: string;
  condition: SprintCondition;
  value: number;
  value2?: number; // for 'between'
  bonus: number;
  bonusType: 'fixed' | 'percent_cash';
  description?: string;
}

export interface Sprint {
  id: string;
  name: string;
  description: string;
  type: SprintType;
  status: SprintStatus;
  startDate: string;
  endDate: string;
  eligibleRoles: ('sdr' | 'closer')[];
  eligiblePositions: string[]; // position IDs, empty = all positions
  rules: SprintRule[];
  maxBonusPerPerson: number;
  createdAt: string;
}

export const METRIC_LABELS: Record<SprintMetric, string> = {
  goal_percent: '% da Meta Atingida',
  cash_total: 'Caixa Total (R$)',
  wins: 'Vendas Fechadas',
  calls_done: 'Calls Realizadas',
  show_rate: 'Taxa de Show (%)',
  meetings_scheduled: 'Reuniões Agendadas',
  leads_contacted: 'Leads Contatados',
  custom: 'Métrica Customizada',
};

export const CONDITION_LABELS: Record<SprintCondition, string> = {
  gte: '≥ (maior ou igual)',
  lte: '≤ (menor ou igual)',
  eq: '= (igual a)',
  between: 'entre',
};

export const CONDITION_SYMBOLS: Record<SprintCondition, string> = {
  gte: '≥',
  lte: '≤',
  eq: '=',
  between: 'entre',
};

export interface SprintBonusResult {
  sprintId: string;
  sprintName: string;
  totalBonus: number;
  rulesMatched: { ruleId: string; description: string; bonus: number }[];
  capped: boolean;
}

/**
 * Calculate sprint bonus for a person given their performance metrics.
 */
export function calculateSprintBonus(
  sprint: Sprint,
  metrics: {
    goalPercent: number;
    cashTotal: number;
    wins: number;
    callsDone: number;
    showRate: number;
    meetingsScheduled: number;
    leadsContacted: number;
    customValues?: Record<string, number>;
  }
): SprintBonusResult {
  const rulesMatched: { ruleId: string; description: string; bonus: number }[] = [];
  let totalBonus = 0;

  for (const rule of sprint.rules) {
    const metricValue = getMetricValue(rule.metric, rule.customLabel, metrics);
    const matched = evaluateCondition(metricValue, rule.condition, rule.value, rule.value2);

    if (matched) {
      const bonus = rule.bonusType === 'fixed'
        ? rule.bonus
        : (metrics.cashTotal * rule.bonus / 100);

      const metricLabel = rule.metric === 'custom' ? (rule.customLabel || 'Custom') : METRIC_LABELS[rule.metric];
      const condSymbol = CONDITION_SYMBOLS[rule.condition];
      const desc = rule.description ||
        `${metricLabel} ${condSymbol} ${rule.value}${rule.condition === 'between' ? ` e ${rule.value2}` : ''} → ${rule.bonusType === 'fixed' ? `R$ ${rule.bonus}` : `${rule.bonus}% do caixa`}`;

      rulesMatched.push({ ruleId: rule.id, description: desc, bonus: Math.round(bonus * 100) / 100 });
      totalBonus += bonus;
    }
  }

  const capped = sprint.maxBonusPerPerson > 0 && totalBonus > sprint.maxBonusPerPerson;
  if (capped) totalBonus = sprint.maxBonusPerPerson;

  return {
    sprintId: sprint.id,
    sprintName: sprint.name,
    totalBonus: Math.round(totalBonus * 100) / 100,
    rulesMatched,
    capped,
  };
}

function getMetricValue(
  metric: SprintMetric,
  customLabel: string | undefined,
  metrics: {
    goalPercent: number;
    cashTotal: number;
    wins: number;
    callsDone: number;
    showRate: number;
    meetingsScheduled: number;
    leadsContacted: number;
    customValues?: Record<string, number>;
  }
): number {
  switch (metric) {
    case 'goal_percent': return metrics.goalPercent;
    case 'cash_total': return metrics.cashTotal;
    case 'wins': return metrics.wins;
    case 'calls_done': return metrics.callsDone;
    case 'show_rate': return metrics.showRate;
    case 'meetings_scheduled': return metrics.meetingsScheduled;
    case 'leads_contacted': return metrics.leadsContacted;
    case 'custom': return metrics.customValues?.[customLabel || ''] || 0;
    default: return 0;
  }
}

function evaluateCondition(value: number, condition: SprintCondition, threshold: number, threshold2?: number): boolean {
  switch (condition) {
    case 'gte': return value >= threshold;
    case 'lte': return value <= threshold;
    case 'eq': return value === threshold;
    case 'between': return value >= threshold && value <= (threshold2 ?? Infinity);
    default: return false;
  }
}
