import type { Movimentacao } from '../models/Movimentacao';

export const CHAVE_STORAGE_MOVIMENTACOES = '@meu_financeiro:movimentacoes';

export interface StorageAdapter {
  getItem(key: string): Promise<string | null>;
  setItem(key: string, value: string): Promise<void>;
}

/**
 * Camada Repository — Única classe responsável pela persistência e serialização JSON no AsyncStorage.
 */
export class MovimentacaoRepository {
  private storage?: StorageAdapter;

  constructor(storage?: StorageAdapter) {
    this.storage = storage;
  }

  private async obterStorage(): Promise<StorageAdapter> {
    if (!this.storage) {
      const modulo = await import('@react-native-async-storage/async-storage');
      this.storage = modulo.default;
    }
    return this.storage;
  }

  private async persistirLista(lista: Movimentacao[]): Promise<void> {
    const storage = await this.obterStorage();
    const json = JSON.stringify(lista);
    await storage.setItem(CHAVE_STORAGE_MOVIMENTACOES, json);
  }

  async listarTodas(): Promise<Movimentacao[]> {
    const storage = await this.obterStorage();
    const raw = await storage.getItem(CHAVE_STORAGE_MOVIMENTACOES);

    if (!raw) {
      return [];
    }

    try {
      const parsed: unknown = JSON.parse(raw);
      if (!Array.isArray(parsed)) {
        return [];
      }
      return parsed as Movimentacao[];
    } catch {
      return [];
    }
  }

  async buscarPorId(id: string): Promise<Movimentacao | null> {
    const lista = await this.listarTodas();
    return lista.find((item) => item.id === id) ?? null;
  }

  async salvar(movimentacao: Movimentacao): Promise<void> {
    const lista = await this.listarTodas();
    const novaLista = [...lista, movimentacao];
    await this.persistirLista(novaLista);
  }

  async atualizar(movimentacao: Movimentacao): Promise<void> {
    const lista = await this.listarTodas();
    const indice = lista.findIndex((item) => item.id === movimentacao.id);

    if (indice === -1) {
      throw new Error('Movimentação não encontrada para atualização.');
    }

    const novaLista = [...lista];
    novaLista[indice] = movimentacao;
    await this.persistirLista(novaLista);
  }

  async excluir(id: string): Promise<void> {
    const lista = await this.listarTodas();
    const novaLista = lista.filter((item) => item.id !== id);
    await this.persistirLista(novaLista);
  }
}
