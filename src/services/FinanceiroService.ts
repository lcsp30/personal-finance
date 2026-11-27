import {
  CATEGORIAS_DESPESA,
  CATEGORIAS_RECEITA,
  type Categoria,
  type DadosMovimentacao,
  type FiltroTipo,
  type Movimentacao,
  type ResumoFinanceiro,
  type TipoMovimentacao,
} from '../models/Movimentacao';
import { MovimentacaoRepository } from '../repositories/MovimentacaoRepository';
import { converterDataBRParaTimestamp } from '../utils/formatadores';

/**
 * Camada Service — Concentra todas as regras de negócio financeiras, validações, cálculos e filtros.
 */
export class FinanceiroService {
  private readonly repository: MovimentacaoRepository;

  constructor(repository: MovimentacaoRepository = new MovimentacaoRepository()) {
    this.repository = repository;
  }

  obterCategoriasPorTipo(tipo: TipoMovimentacao): readonly Categoria[] {
    return tipo === 'receita' ? CATEGORIAS_RECEITA : CATEGORIAS_DESPESA;
  }

  validarMovimentacao(dados: DadosMovimentacao): void {
    if (!dados.descricao || dados.descricao.trim().length === 0) {
      throw new Error('Informe uma descrição para a movimentação.');
    }

    if (dados.descricao.trim().length > 120) {
      throw new Error('A descrição deve ter no máximo 120 caracteres.');
    }

    if (typeof dados.valor !== 'number' || !Number.isFinite(dados.valor) || dados.valor <= 0) {
      throw new Error('Informe um valor numérico maior que zero.');
    }

    if (dados.tipo !== 'receita' && dados.tipo !== 'despesa') {
      throw new Error('Selecione um tipo válido: Receita ou Despesa.');
    }

    const categoriasPermitidas = this.obterCategoriasPorTipo(dados.tipo);
    if (!categoriasPermitidas.includes(dados.categoria)) {
      throw new Error(
        `A categoria "${dados.categoria}" não é válida para movimentações do tipo ${dados.tipo}.`
      );
    }

    const timestamp = converterDataBRParaTimestamp(dados.data);
    if (Number.isNaN(timestamp)) {
      throw new Error('Informe uma data válida no formato DD/MM/AAAA.');
    }
  }

  ordenarMovimentacoes(movimentacoes: Movimentacao[]): Movimentacao[] {
    return [...movimentacoes].sort((a, b) => {
      const dataA = converterDataBRParaTimestamp(a.data);
      const dataB = converterDataBRParaTimestamp(b.data);

      const valorA = Number.isNaN(dataA) ? 0 : dataA;
      const valorB = Number.isNaN(dataB) ? 0 : dataB;

      if (valorB !== valorA) {
        return valorB - valorA;
      }

      return b.criadoEm.localeCompare(a.criadoEm);
    });
  }

  calcularResumo(movimentacoes: Movimentacao[], limiteUltimas = 5): ResumoFinanceiro {
    const ordenadas = this.ordenarMovimentacoes(movimentacoes);

    let totalReceitas = 0;
    let totalDespesas = 0;

    for (const item of ordenadas) {
      if (item.tipo === 'receita') {
        totalReceitas += item.valor;
      } else {
        totalDespesas += item.valor;
      }
    }

    totalReceitas = Number(totalReceitas.toFixed(2));
    totalDespesas = Number(totalDespesas.toFixed(2));
    const saldoAtual = Number((totalReceitas - totalDespesas).toFixed(2));

    return {
      saldoAtual,
      totalReceitas,
      totalDespesas,
      ultimasMovimentacoes: ordenadas.slice(0, limiteUltimas),
    };
  }

  filtrarMovimentacoes(
    movimentacoes: Movimentacao[],
    filtroTipo: FiltroTipo,
    termoBusca: string
  ): Movimentacao[] {
    const termoNormalizado = termoBusca.trim().toLowerCase();

    return movimentacoes.filter((item) => {
      if (filtroTipo !== 'todas' && item.tipo !== filtroTipo) {
        return false;
      }

      if (termoNormalizado.length > 0) {
        const naDescricao = item.descricao.toLowerCase().includes(termoNormalizado);
        const naCategoria = item.categoria.toLowerCase().includes(termoNormalizado);
        const naData = item.data.includes(termoNormalizado);
        return naDescricao || naCategoria || naData;
      }

      return true;
    });
  }

  async listarMovimentacoes(): Promise<Movimentacao[]> {
    const lista = await this.repository.listarTodas();
    return this.ordenarMovimentacoes(lista);
  }

  async obterResumo(limiteUltimas = 5): Promise<ResumoFinanceiro> {
    const lista = await this.repository.listarTodas();
    return this.calcularResumo(lista, limiteUltimas);
  }

  async criarMovimentacao(dados: DadosMovimentacao): Promise<Movimentacao> {
    this.validarMovimentacao(dados);

    const novaMovimentacao: Movimentacao = {
      id: this.gerarId(),
      descricao: dados.descricao.trim(),
      valor: Number(dados.valor.toFixed(2)),
      tipo: dados.tipo,
      categoria: dados.categoria,
      data: dados.data.trim(),
      criadoEm: new Date().toISOString(),
    };

    await this.repository.salvar(novaMovimentacao);
    return novaMovimentacao;
  }

  async atualizarMovimentacao(id: string, dados: DadosMovimentacao): Promise<Movimentacao> {
    this.validarMovimentacao(dados);

    const existente = await this.repository.buscarPorId(id);
    if (!existente) {
      throw new Error('Movimentação não encontrada para edição.');
    }

    const atualizada: Movimentacao = {
      ...existente,
      descricao: dados.descricao.trim(),
      valor: Number(dados.valor.toFixed(2)),
      tipo: dados.tipo,
      categoria: dados.categoria,
      data: dados.data.trim(),
    };

    await this.repository.atualizar(atualizada);
    return atualizada;
  }

  async removerMovimentacao(id: string): Promise<void> {
    const existente = await this.repository.buscarPorId(id);
    if (!existente) {
      throw new Error('Movimentação não encontrada para exclusão.');
    }

    await this.repository.excluir(id);
  }

  private gerarId(): string {
    const random = Math.random().toString(36).slice(2, 9);
    return `mov_${Date.now()}_${random}`;
  }
}
