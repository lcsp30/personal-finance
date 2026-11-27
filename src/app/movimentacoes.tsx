import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect } from 'expo-router';
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { BannerFeedback, type FeedbackMensagem } from '@/components/BannerFeedback';
import { Botao } from '@/components/Botao';
import { FormularioMovimentacao } from '@/components/FormularioMovimentacao';
import { ItemMovimentacao } from '@/components/ItemMovimentacao';
import { ModalConfirmacao } from '@/components/ModalConfirmacao';
import { Theme } from '@/constants/theme';
import { movimentacaoController } from '@/controllers/MovimentacaoController';
import type { DadosMovimentacao, FiltroTipo, Movimentacao } from '@/models/Movimentacao';

const OPCOES_FILTRO: { valor: FiltroTipo; rotulo: string }[] = [
  { valor: 'todas', rotulo: 'Todas' },
  { valor: 'receita', rotulo: 'Receitas' },
  { valor: 'despesa', rotulo: 'Despesas' },
];

export default function MovimentacoesScreen() {
  const [movimentacoes, setMovimentacoes] = useState<Movimentacao[]>([]);
  const [carregando, setCarregando] = useState(true);
  const [salvando, setSalvando] = useState(false);

  const [filtroTipo, setFiltroTipo] = useState<FiltroTipo>('todas');
  const [termoBusca, setTermoBusca] = useState('');

  const [feedback, setFeedback] = useState<FeedbackMensagem | null>(null);
  const [modalAberto, setModalAberto] = useState(false);
  const [movimentacaoEmEdicao, setMovimentacaoEmEdicao] = useState<Movimentacao | null>(null);
  const [erroFormulario, setErroFormulario] = useState<string | null>(null);
  const [movimentacaoParaExcluir, setMovimentacaoParaExcluir] = useState<Movimentacao | null>(null);

  const atualizarLista = useCallback(async () => {
    const lista = await movimentacaoController.listar();
    setMovimentacoes(lista);
  }, []);

  useFocusEffect(
    useCallback(() => {
      let ativo = true;

      async function carregarAoAbrir() {
        try {
          const lista = await movimentacaoController.listar();
          if (!ativo) {
            return;
          }
          setMovimentacoes(lista);
        } catch (err) {
          if (!ativo) {
            return;
          }
          const texto =
            err instanceof Error ? err.message : 'Não foi possível carregar as movimentações.';
          setFeedback({ tipo: 'erro', texto });
        } finally {
          if (ativo) {
            setCarregando(false);
          }
        }
      }

      void carregarAoAbrir();

      return () => {
        ativo = false;
      };
    }, [])
  );

  useEffect(() => {
    if (!feedback) {
      return;
    }
    const timer = setTimeout(() => setFeedback(null), 4000);
    return () => clearTimeout(timer);
  }, [feedback]);

  const listaFiltrada = useMemo(
    () => movimentacaoController.filtrar(movimentacoes, filtroTipo, termoBusca),
    [movimentacoes, filtroTipo, termoBusca]
  );

  const possuiFiltrosAtivos = filtroTipo !== 'todas' || termoBusca.trim().length > 0;

  const abrirNovoCadastro = () => {
    setErroFormulario(null);
    setMovimentacaoEmEdicao(null);
    setModalAberto(true);
  };

  const abrirEdicao = (movimentacao: Movimentacao) => {
    setErroFormulario(null);
    setMovimentacaoEmEdicao(movimentacao);
    setModalAberto(true);
  };

  const fecharFormulario = () => {
    setErroFormulario(null);
    setModalAberto(false);
    setMovimentacaoEmEdicao(null);
  };

  const handleSalvar = async (dados: DadosMovimentacao) => {
    try {
      setSalvando(true);
      setErroFormulario(null);

      if (movimentacaoEmEdicao) {
        await movimentacaoController.editar(movimentacaoEmEdicao.id, dados);
        setFeedback({ tipo: 'sucesso', texto: 'Movimentação atualizada com sucesso.' });
      } else {
        await movimentacaoController.cadastrar(dados);
        setFeedback({ tipo: 'sucesso', texto: 'Movimentação cadastrada com sucesso.' });
      }

      await atualizarLista();
      fecharFormulario();
    } catch (err) {
      const texto = err instanceof Error ? err.message : 'Erro ao salvar a movimentação.';
      setErroFormulario(texto);
    } finally {
      setSalvando(false);
    }
  };

  const handleConfirmarExclusao = async () => {
    if (!movimentacaoParaExcluir) {
      return;
    }

    try {
      setSalvando(true);
      await movimentacaoController.excluir(movimentacaoParaExcluir.id);
      await atualizarLista();
      setMovimentacaoParaExcluir(null);
      setFeedback({ tipo: 'sucesso', texto: 'Movimentação excluída com sucesso.' });
    } catch (err) {
      const texto = err instanceof Error ? err.message : 'Erro ao excluir movimentação.';
      setMovimentacaoParaExcluir(null);
      setFeedback({ tipo: 'erro', texto });
    } finally {
      setSalvando(false);
    }
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <View style={styles.container}>
        <View style={styles.cabecalho}>
          <View>
            <Text style={styles.titulo}>Movimentações</Text>
            <Text style={styles.subtitulo}>
              {movimentacoes.length}{' '}
              {movimentacoes.length === 1 ? 'registro salvo' : 'registros salvos'}
            </Text>
          </View>

          <Botao titulo="Nova" icone="add" compacto onPress={abrirNovoCadastro} />
        </View>

        <BannerFeedback feedback={feedback} onFechar={() => setFeedback(null)} />

        <View style={styles.barraBusca}>
          <Ionicons name="search-outline" size={18} color={Theme.colors.textMuted} />
          <TextInput
            value={termoBusca}
            onChangeText={setTermoBusca}
            placeholder="Buscar por descrição, categoria ou data..."
            placeholderTextColor={Theme.colors.textMuted}
            style={styles.inputBusca}
          />
          {termoBusca.length > 0 ? (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Limpar busca"
              onPress={() => setTermoBusca('')}>
              <Ionicons name="close-circle" size={18} color={Theme.colors.textMuted} />
            </Pressable>
          ) : null}
        </View>

        <View style={styles.filtros}>
          {OPCOES_FILTRO.map((opcao) => {
            const ativo = filtroTipo === opcao.valor;
            const corAtiva =
              opcao.valor === 'receita'
                ? Theme.colors.receita
                : opcao.valor === 'despesa'
                  ? Theme.colors.despesa
                  : Theme.colors.primary;
            const bgAtivo =
              opcao.valor === 'receita'
                ? Theme.colors.receitaBg
                : opcao.valor === 'despesa'
                  ? Theme.colors.despesaBg
                  : Theme.colors.primaryBg;

            return (
              <Pressable
                key={opcao.valor}
                accessibilityRole="button"
                onPress={() => setFiltroTipo(opcao.valor)}
                style={[
                  styles.chipFiltro,
                  ativo && { borderColor: corAtiva, backgroundColor: bgAtivo },
                ]}>
                <Text
                  style={[
                    styles.textoChipFiltro,
                    ativo && { color: corAtiva, fontWeight: '700' },
                  ]}>
                  {opcao.rotulo}
                </Text>
              </Pressable>
            );
          })}
        </View>

        {carregando ? (
          <View style={styles.estadoCentral}>
            <ActivityIndicator size="large" color={Theme.colors.primary} />
            <Text style={styles.textoSecundario}>Carregando movimentações...</Text>
          </View>
        ) : (
          <FlatList
            data={listaFiltrada}
            keyExtractor={(item) => item.id}
            showsVerticalScrollIndicator={false}
            contentContainerStyle={styles.listaContent}
            renderItem={({ item }) => (
              <ItemMovimentacao
                movimentacao={item}
                onEditar={abrirEdicao}
                onExcluir={setMovimentacaoParaExcluir}
              />
            )}
            ListEmptyComponent={
              <View style={styles.estadoVazio}>
                <Ionicons
                  name={possuiFiltrosAtivos ? 'search-outline' : 'receipt-outline'}
                  size={36}
                  color={Theme.colors.textMuted}
                />
                <Text style={styles.tituloVazio}>
                  {possuiFiltrosAtivos
                    ? 'Nenhum resultado encontrado'
                    : 'Nenhuma movimentação cadastrada'}
                </Text>
                <Text style={styles.textoSecundario}>
                  {possuiFiltrosAtivos
                    ? 'Tente ajustar o termo de busca ou trocar o filtro de tipo.'
                    : 'Cadastre suas receitas e despesas para vê-las organizadas aqui.'}
                </Text>

                {possuiFiltrosAtivos ? (
                  <Botao
                    titulo="Limpar filtros"
                    variante="secondary"
                    compacto
                    onPress={() => {
                      setFiltroTipo('todas');
                      setTermoBusca('');
                    }}
                  />
                ) : (
                  <Botao
                    titulo="Cadastrar movimentação"
                    icone="add-circle-outline"
                    compacto
                    onPress={abrirNovoCadastro}
                  />
                )}
              </View>
            }
          />
        )}
      </View>

      <FormularioMovimentacao
        visivel={modalAberto}
        movimentacaoInicial={movimentacaoEmEdicao}
        salvando={salvando}
        erro={erroFormulario}
        obterCategoriasPorTipo={(tipo) => movimentacaoController.obterCategoriasPorTipo(tipo)}
        onFechar={fecharFormulario}
        onSalvar={handleSalvar}
      />

      <ModalConfirmacao
        movimentacao={movimentacaoParaExcluir}
        carregando={salvando}
        onCancelar={() => setMovimentacaoParaExcluir(null)}
        onConfirmar={handleConfirmarExclusao}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: Theme.colors.background,
  },
  container: {
    flex: 1,
    width: '100%',
    maxWidth: Theme.maxContentWidth,
    alignSelf: 'center',
    paddingHorizontal: Theme.spacing.md,
    paddingTop: Theme.spacing.md,
    gap: Theme.spacing.sm + 4,
  },
  cabecalho: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: Theme.spacing.md,
  },
  titulo: {
    fontSize: 24,
    fontWeight: '700',
    color: Theme.colors.text,
  },
  subtitulo: {
    fontSize: 13,
    color: Theme.colors.textSecondary,
    marginTop: 2,
  },
  barraBusca: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Theme.spacing.sm,
    backgroundColor: Theme.colors.surface,
    borderWidth: 1,
    borderColor: Theme.colors.border,
    borderRadius: Theme.radius.md,
    paddingHorizontal: 14,
    minHeight: 46,
  },
  inputBusca: {
    flex: 1,
    fontSize: 14,
    color: Theme.colors.text,
  },
  filtros: {
    flexDirection: 'row',
    gap: Theme.spacing.sm,
  },
  chipFiltro: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 10,
    borderRadius: Theme.radius.md,
    borderWidth: 1,
    borderColor: Theme.colors.border,
    backgroundColor: Theme.colors.surface,
  },
  textoChipFiltro: {
    fontSize: 13,
    fontWeight: '600',
    color: Theme.colors.textSecondary,
  },
  listaContent: {
    gap: Theme.spacing.sm + 2,
    paddingBottom: Theme.spacing.xl,
  },
  estadoCentral: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: Theme.spacing.sm,
  },
  estadoVazio: {
    backgroundColor: Theme.colors.surface,
    borderRadius: Theme.radius.xl,
    borderWidth: 1,
    borderColor: Theme.colors.border,
    padding: Theme.spacing.lg,
    alignItems: 'center',
    gap: Theme.spacing.sm + 2,
    marginTop: Theme.spacing.sm,
  },
  tituloVazio: {
    fontSize: 16,
    fontWeight: '700',
    color: Theme.colors.text,
    textAlign: 'center',
  },
  textoSecundario: {
    fontSize: 13,
    color: Theme.colors.textSecondary,
    textAlign: 'center',
    maxWidth: 320,
  },
});
