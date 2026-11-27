import type {
  Categoria,
  DadosMovimentacao,
  FiltroTipo,
  Movimentacao,
  ResumoFinanceiro,
  TipoMovimentacao,
} from '../models/Movimentacao';
import { FinanceiroService } from '../services/FinanceiroService';

/**
 * Camada Controller (MVC) — Classe pura responsável por receber as requisições da View
 * e delegar as operações de negócio para o FinanceiroService.
 */
export class MovimentacaoController {
  private readonly service: FinanceiroService;

  constructor(service: FinanceiroService = new FinanceiroService()) {
    this.service = service;
  }

  obterCategoriasPorTipo(tipo: TipoMovimentacao): readonly Categoria[] {
    return this.service.obterCategoriasPorTipo(tipo);
  }

  async listar(): Promise<Movimentacao[]> {
    return this.service.listarMovimentacoes();
  }

  async obterResumo(limiteUltimas = 5): Promise<ResumoFinanceiro> {
    return this.service.obterResumo(limiteUltimas);
  }

  calcularResumoLocal(movimentacoes: Movimentacao[], limiteUltimas = 5): ResumoFinanceiro {
    return this.service.calcularResumo(movimentacoes, limiteUltimas);
  }

  filtrar(
    movimentacoes: Movimentacao[],
    filtroTipo: FiltroTipo,
    termoBusca: string
  ): Movimentacao[] {
    return this.service.filtrarMovimentacoes(movimentacoes, filtroTipo, termoBusca);
  }

  async cadastrar(dados: DadosMovimentacao): Promise<Movimentacao> {
    return this.service.criarMovimentacao(dados);
  }

  async editar(id: string, dados: DadosMovimentacao): Promise<Movimentacao> {
    return this.service.atualizarMovimentacao(id, dados);
  }

  async excluir(id: string): Promise<void> {
    return this.service.removerMovimentacao(id);
  }
}

export const movimentacaoController = new MovimentacaoController();
