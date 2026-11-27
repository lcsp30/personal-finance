export type TipoMovimentacao = 'receita' | 'despesa';

export const CATEGORIAS_DESPESA = [
  'Alimentação',
  'Transporte',
  'Lazer',
  'Saúde',
  'Educação',
  'Moradia',
  'Outros',
] as const;

export const CATEGORIAS_RECEITA = [
  'Salário',
  'Renda Extra',
  'Investimentos',
  'Outros',
] as const;

export type CategoriaDespesa = (typeof CATEGORIAS_DESPESA)[number];
export type CategoriaReceita = (typeof CATEGORIAS_RECEITA)[number];
export type Categoria = CategoriaDespesa | CategoriaReceita;

export interface Movimentacao {
  id: string;
  descricao: string;
  valor: number; // sempre > 0; o sinal no saldo depende de `tipo`
  tipo: TipoMovimentacao;
  categoria: Categoria;
  data: string; // formato DD/MM/AAAA
  criadoEm: string; // timestamp ISO 8601
}

export type DadosMovimentacao = Omit<Movimentacao, 'id' | 'criadoEm'>;

export type FiltroTipo = 'todas' | TipoMovimentacao;

export interface ResumoFinanceiro {
  saldoAtual: number; // pode ser positivo, zero ou negativo
  totalReceitas: number;
  totalDespesas: number;
  ultimasMovimentacoes: Movimentacao[];
}
