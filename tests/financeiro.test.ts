import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import { MovimentacaoController } from '../src/controllers/MovimentacaoController';
import type { Movimentacao } from '../src/models/Movimentacao';
import {
  CHAVE_STORAGE_MOVIMENTACOES,
  MovimentacaoRepository,
  type StorageAdapter,
} from '../src/repositories/MovimentacaoRepository';
import { FinanceiroService } from '../src/services/FinanceiroService';
import {
  aplicarMascaraData,
  converterDataBRParaTimestamp,
  converterTextoParaValor,
  formatarMoeda,
} from '../src/utils/formatadores';

function criarStorageMemoria(): StorageAdapter & { dados: Map<string, string> } {
  const dados = new Map<string, string>();
  return {
    dados,
    async getItem(key: string) {
      return dados.get(key) ?? null;
    },
    async setItem(key: string, value: string) {
      dados.set(key, value);
    },
  };
}

describe('Utilitários de formatação', () => {
  it('formata valores monetários positivos, zero e negativos em BRL', () => {
    assert.equal(formatarMoeda(0), 'R$ 0,00');
    assert.equal(formatarMoeda(1250.5), 'R$ 1.250,50');
    assert.equal(formatarMoeda(-89.9), '-R$ 89,90');
  });

  it('converte textos monetários com vírgula ou ponto corretamente', () => {
    assert.equal(converterTextoParaValor('150,50'), 150.5);
    assert.equal(converterTextoParaValor('1.250,75'), 1250.75);
    assert.equal(converterTextoParaValor('99.90'), 99.9);
    assert.ok(Number.isNaN(converterTextoParaValor('abc')));
    assert.ok(Number.isNaN(converterTextoParaValor('')));
  });

  it('aplica máscara e valida datas reais no formato DD/MM/AAAA', () => {
    assert.equal(aplicarMascaraData('25112026'), '25/11/2026');
    assert.ok(!Number.isNaN(converterDataBRParaTimestamp('25/11/2026')));
    assert.ok(Number.isNaN(converterDataBRParaTimestamp('31/02/2026')));
    assert.ok(Number.isNaN(converterDataBRParaTimestamp('2026-11-25')));
  });
});

describe('MovimentacaoRepository', () => {
  it('retorna lista vazia quando storage está vazio ou contém JSON inválido', async () => {
    const storage = criarStorageMemoria();
    const repo = new MovimentacaoRepository(storage);

    assert.deepEqual(await repo.listarTodas(), []);

    storage.dados.set(CHAVE_STORAGE_MOVIMENTACOES, '{json-corrompido');
    assert.deepEqual(await repo.listarTodas(), []);
  });

  it('executa CRUD completo persistindo sob a chave @meu_financeiro:movimentacoes', async () => {
    const storage = criarStorageMemoria();
    const repo = new MovimentacaoRepository(storage);

    const item: Movimentacao = {
      id: 'mov_1',
      descricao: 'Mercado',
      valor: 120.5,
      tipo: 'despesa',
      categoria: 'Alimentação',
      data: '25/11/2026',
      criadoEm: '2026-11-25T10:00:00.000Z',
    };

    await repo.salvar(item);
    assert.ok(storage.dados.has(CHAVE_STORAGE_MOVIMENTACOES));
    assert.equal((await repo.listarTodas()).length, 1);
    assert.deepEqual(await repo.buscarPorId('mov_1'), item);

    await repo.atualizar({ ...item, valor: 150 });
    assert.equal((await repo.buscarPorId('mov_1'))?.valor, 150);

    await repo.excluir('mov_1');
    assert.deepEqual(await repo.listarTodas(), []);
  });
});

describe('FinanceiroService', () => {
  it('rejeita movimentações com campos obrigatórios inválidos ou categoria incompatível', async () => {
    const service = new FinanceiroService(new MovimentacaoRepository(criarStorageMemoria()));

    await assert.rejects(
      () =>
        service.criarMovimentacao({
          descricao: '   ',
          valor: 100,
          tipo: 'despesa',
          categoria: 'Alimentação',
          data: '25/11/2026',
        }),
      /descrição/i
    );

    await assert.rejects(
      () =>
        service.criarMovimentacao({
          descricao: 'Almoço',
          valor: 0,
          tipo: 'despesa',
          categoria: 'Alimentação',
          data: '25/11/2026',
        }),
      /maior que zero/i
    );

    await assert.rejects(
      () =>
        service.criarMovimentacao({
          descricao: 'Aluguel',
          valor: 1200,
          tipo: 'despesa',
          categoria: 'Salário',
          data: '25/11/2026',
        }),
      /não é válida/i
    );

    await assert.rejects(
      () =>
        service.criarMovimentacao({
          descricao: 'Bônus',
          valor: 500,
          tipo: 'receita',
          categoria: 'Alimentação',
          data: '25/11/2026',
        }),
      /não é válida/i
    );

    await assert.rejects(
      () =>
        service.criarMovimentacao({
          descricao: 'Transporte',
          valor: 30,
          tipo: 'despesa',
          categoria: 'Transporte',
          data: '31/02/2026',
        }),
      /data válida/i
    );
  });

  it('calcula saldo positivo e negativo, ordena por data e filtra por tipo/busca', async () => {
    const service = new FinanceiroService(new MovimentacaoRepository(criarStorageMemoria()));

    await service.criarMovimentacao({
      descricao: 'Salário mensal',
      valor: 3000,
      tipo: 'receita',
      categoria: 'Salário',
      data: '05/11/2026',
    });

    await service.criarMovimentacao({
      descricao: 'Supermercado',
      valor: 450.75,
      tipo: 'despesa',
      categoria: 'Alimentação',
      data: '20/11/2026',
    });

    const resumoPositivo = await service.obterResumo();
    assert.equal(resumoPositivo.totalReceitas, 3000);
    assert.equal(resumoPositivo.totalDespesas, 450.75);
    assert.equal(resumoPositivo.saldoAtual, 2549.25);
    assert.equal(resumoPositivo.ultimasMovimentacoes[0].descricao, 'Supermercado');

    await service.criarMovimentacao({
      descricao: 'Aluguel anual adiantado',
      valor: 3000,
      tipo: 'despesa',
      categoria: 'Moradia',
      data: '25/11/2026',
    });

    const resumoNegativo = await service.obterResumo();
    assert.equal(resumoNegativo.saldoAtual, -450.75);

    const todas = await service.listarMovimentacoes();
    assert.equal(todas[0].descricao, 'Aluguel anual adiantado');
    assert.equal(service.filtrarMovimentacoes(todas, 'receita', '').length, 1);
    assert.equal(service.filtrarMovimentacoes(todas, 'despesa', 'alimentação').length, 1);
    assert.equal(service.filtrarMovimentacoes(todas, 'todas', 'aluguel').length, 1);
  });
});

describe('MovimentacaoController (fluxo ponta a ponta)', () => {
  it('orquestra cadastro, resumo, edição e exclusão via Service e Repository', async () => {
    const repo = new MovimentacaoRepository(criarStorageMemoria());
    const service = new FinanceiroService(repo);
    const controller = new MovimentacaoController(service);

    const criada = await controller.cadastrar({
      descricao: 'Freelance App',
      valor: 1500,
      tipo: 'receita',
      categoria: 'Renda Extra',
      data: '10/11/2026',
    });

    assert.equal((await controller.obterResumo()).saldoAtual, 1500);

    await controller.editar(criada.id, {
      descricao: 'Freelance Mobile',
      valor: 1800,
      tipo: 'receita',
      categoria: 'Renda Extra',
      data: '10/11/2026',
    });

    const lista = await controller.listar();
    assert.equal(lista[0].descricao, 'Freelance Mobile');
    assert.equal((await controller.obterResumo()).saldoAtual, 1800);

    await controller.excluir(criada.id);
    assert.deepEqual(await controller.listar(), []);
    assert.equal((await controller.obterResumo()).saldoAtual, 0);
  });
});
