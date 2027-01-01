export interface Lead {
  id: string;
  nome: string;
  telefone: string;
  instagram: string;
  linkKommo: string;
  fonte: string;
  sdr: string;
  mes: string;
  dataA: string;
  diaA: string;
  dataR: string;
  diaR: string;
  status: string;
  sql: string;
  mql: string;
  metodoPG: string;
  negociacao: string;
  mesFimMentoria: string;
  urlCall: string;
  motivoLoss: string;
  obsCloser: string;
  valorVenda: number;
  valorLiquido: number;
  valorCaixa: number;
  pctCloser: string;
  valorCCloser: number;
  pctSDR: string;
  valorCSDR: number;
  bonusSDR: number;
  valorLiquidoReal: number;
  valorCaixaReal: number;
}

export function emptyLead(): Lead {
  return {
    id: '',
    nome: '', telefone: '', instagram: '', linkKommo: '', fonte: '', sdr: '', mes: '',
    dataA: '', diaA: '', dataR: '', diaR: '',
    status: '', sql: '', mql: '',
    metodoPG: '', negociacao: '', mesFimMentoria: '',
    urlCall: '', motivoLoss: '', obsCloser: '',
    valorVenda: 0, valorLiquido: 0, valorCaixa: 0,
    pctCloser: '7%', valorCCloser: 0,
    pctSDR: '3%', valorCSDR: 0,
    bonusSDR: 0, valorLiquidoReal: 0, valorCaixaReal: 0,
  };
}
