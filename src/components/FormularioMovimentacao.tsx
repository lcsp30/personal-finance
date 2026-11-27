import { Ionicons } from '@expo/vector-icons';
import React, { useState } from 'react';
import {
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Botao } from '@/components/Botao';
import { Theme } from '@/constants/theme';
import type {
  Categoria,
  DadosMovimentacao,
  Movimentacao,
  TipoMovimentacao,
} from '@/models/Movimentacao';
import {
  aplicarMascaraData,
  converterTextoParaValor,
  formatarValorParaInput,
  obterDataAtualFormatada,
} from '@/utils/formatadores';

export interface FormularioMovimentacaoProps {
  visivel: boolean;
  movimentacaoInicial: Movimentacao | null;
  salvando: boolean;
  erro: string | null;
  obterCategoriasPorTipo: (tipo: TipoMovimentacao) => readonly Categoria[];
  onFechar: () => void;
  onSalvar: (dados: DadosMovimentacao) => Promise<void>;
}

interface FormularioConteudoProps {
  movimentacaoInicial: Movimentacao | null;
  salvando: boolean;
  erro: string | null;
  obterCategoriasPorTipo: (tipo: TipoMovimentacao) => readonly Categoria[];
  onFechar: () => void;
  onSalvar: (dados: DadosMovimentacao) => Promise<void>;
}

function FormularioConteudo({
  movimentacaoInicial,
  salvando,
  erro,
  obterCategoriasPorTipo,
  onFechar,
  onSalvar,
}: FormularioConteudoProps) {
  const insets = useSafeAreaInsets();
  const tipoInicial: TipoMovimentacao = movimentacaoInicial?.tipo ?? 'despesa';
  const [tipo, setTipo] = useState<TipoMovimentacao>(tipoInicial);
  const [descricao, setDescricao] = useState(movimentacaoInicial?.descricao ?? '');
  const [valorTexto, setValorTexto] = useState(
    movimentacaoInicial ? formatarValorParaInput(movimentacaoInicial.valor) : ''
  );
  const [data, setData] = useState(movimentacaoInicial?.data ?? obterDataAtualFormatada());
  const [categoria, setCategoria] = useState<Categoria>(
    movimentacaoInicial?.categoria ?? obterCategoriasPorTipo(tipoInicial)[0]
  );

  const categoriasDisponiveis = obterCategoriasPorTipo(tipo);
  const editando = Boolean(movimentacaoInicial);

  const selecionarTipo = (novoTipo: TipoMovimentacao) => {
    setTipo(novoTipo);
    const novasCategorias = obterCategoriasPorTipo(novoTipo);
    if (!novasCategorias.includes(categoria)) {
      setCategoria(novasCategorias[0]);
    }
  };

  const handleSalvar = async () => {
    const valorNumerico = converterTextoParaValor(valorTexto);
    await onSalvar({
      descricao,
      valor: valorNumerico,
      tipo,
      categoria,
      data,
    });
  };

  return (
    <View style={[styles.modalCard, { paddingBottom: Theme.spacing.lg + insets.bottom }]}>
      <View style={styles.cabecalho}>
        <View>
          <Text style={styles.titulo}>
            {editando ? 'Editar movimentação' : 'Nova movimentação'}
          </Text>
          <Text style={styles.subtitulo}>
            Preencha os dados para registrar no seu controle financeiro.
          </Text>
        </View>

        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Fechar formulário"
          onPress={onFechar}
          style={({ pressed }) => [styles.botaoFechar, pressed && styles.botaoFecharPressed]}>
          <Ionicons name="close" size={22} color={Theme.colors.textSecondary} />
        </Pressable>
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={styles.conteudoScroll}>
        {erro ? (
          <View style={styles.caixaErro}>
            <Ionicons name="alert-circle" size={18} color={Theme.colors.despesa} />
            <Text style={styles.textoErro}>{erro}</Text>
          </View>
        ) : null}

        <View style={styles.campoGrupo}>
          <Text style={styles.label}>Tipo</Text>
          <View style={styles.seletorTipo}>
            <Pressable
              accessibilityRole="button"
              onPress={() => selecionarTipo('despesa')}
              style={[styles.opcaoTipo, tipo === 'despesa' && styles.opcaoDespesaAtiva]}>
              <Ionicons
                name="arrow-down-circle-outline"
                size={18}
                color={tipo === 'despesa' ? Theme.colors.despesa : Theme.colors.textSecondary}
              />
              <Text
                style={[
                  styles.textoOpcaoTipo,
                  tipo === 'despesa' && { color: Theme.colors.despesa },
                ]}>
                Despesa
              </Text>
            </Pressable>

            <Pressable
              accessibilityRole="button"
              onPress={() => selecionarTipo('receita')}
              style={[styles.opcaoTipo, tipo === 'receita' && styles.opcaoReceitaAtiva]}>
              <Ionicons
                name="arrow-up-circle-outline"
                size={18}
                color={tipo === 'receita' ? Theme.colors.receita : Theme.colors.textSecondary}
              />
              <Text
                style={[
                  styles.textoOpcaoTipo,
                  tipo === 'receita' && { color: Theme.colors.receita },
                ]}>
                Receita
              </Text>
            </Pressable>
          </View>
        </View>

        <View style={styles.campoGrupo}>
          <Text style={styles.label}>Descrição *</Text>
          <TextInput
            value={descricao}
            onChangeText={setDescricao}
            placeholder="Ex.: Supermercado, Salário mensal..."
            placeholderTextColor={Theme.colors.textMuted}
            style={styles.input}
            maxLength={120}
          />
        </View>

        <View style={styles.linhaDupla}>
          <View style={[styles.campoGrupo, styles.flexItem]}>
            <Text style={styles.label}>Valor (R$) *</Text>
            <TextInput
              value={valorTexto}
              onChangeText={setValorTexto}
              placeholder="0,00"
              placeholderTextColor={Theme.colors.textMuted}
              keyboardType="decimal-pad"
              style={styles.input}
            />
          </View>

          <View style={[styles.campoGrupo, styles.flexItem]}>
            <Text style={styles.label}>Data *</Text>
            <TextInput
              value={data}
              onChangeText={(texto) => setData(aplicarMascaraData(texto))}
              placeholder="DD/MM/AAAA"
              placeholderTextColor={Theme.colors.textMuted}
              keyboardType="number-pad"
              maxLength={10}
              style={styles.input}
            />
          </View>
        </View>

        <View style={styles.campoGrupo}>
          <Text style={styles.label}>
            Categoria ({tipo === 'receita' ? 'Receita' : 'Despesa'}) *
          </Text>
          <View style={styles.listaCategorias}>
            {categoriasDisponiveis.map((item) => {
              const selecionada = categoria === item;
              const corAtiva = tipo === 'receita' ? Theme.colors.receita : Theme.colors.despesa;
              const bgAtivo = tipo === 'receita' ? Theme.colors.receitaBg : Theme.colors.despesaBg;

              return (
                <Pressable
                  key={item}
                  accessibilityRole="button"
                  onPress={() => setCategoria(item)}
                  style={[
                    styles.chipCategoria,
                    selecionada && {
                      borderColor: corAtiva,
                      backgroundColor: bgAtivo,
                    },
                  ]}>
                  <Text
                    style={[
                      styles.textoChipCategoria,
                      selecionada && { color: corAtiva, fontWeight: '700' },
                    ]}>
                    {item}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        </View>
      </ScrollView>

      <View style={styles.rodape}>
        <Botao
          titulo="Cancelar"
          variante="secondary"
          onPress={onFechar}
          desabilitado={salvando}
          style={styles.botaoRodape}
        />
        <Botao
          titulo={editando ? 'Salvar alterações' : 'Cadastrar'}
          variante="primary"
          icone="checkmark-outline"
          onPress={() => void handleSalvar()}
          carregando={salvando}
          style={styles.botaoRodape}
        />
      </View>
    </View>
  );
}

export function FormularioMovimentacao({
  visivel,
  movimentacaoInicial,
  salvando,
  erro,
  obterCategoriasPorTipo,
  onFechar,
  onSalvar,
}: FormularioMovimentacaoProps) {
  return (
    <Modal visible={visivel} animationType="slide" transparent onRequestClose={onFechar}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={styles.overlay}>
        <Pressable style={StyleSheet.absoluteFill} onPress={onFechar} />

        {visivel ? (
          <FormularioConteudo
            key={movimentacaoInicial?.id ?? 'nova'}
            movimentacaoInicial={movimentacaoInicial}
            salvando={salvando}
            erro={erro}
            obterCategoriasPorTipo={obterCategoriasPorTipo}
            onFechar={onFechar}
            onSalvar={onSalvar}
          />
        ) : null}
      </KeyboardAvoidingView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    justifyContent: 'flex-end',
    alignItems: 'center',
    backgroundColor: Theme.colors.overlay,
  },
  modalCard: {
    width: '100%',
    maxWidth: 620,
    maxHeight: '90%',
    backgroundColor: Theme.colors.surface,
    borderTopLeftRadius: Theme.radius.xl,
    borderTopRightRadius: Theme.radius.xl,
    borderWidth: 1,
    borderColor: Theme.colors.border,
    padding: Theme.spacing.lg,
    gap: Theme.spacing.md,
  },
  cabecalho: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: Theme.spacing.md,
  },
  titulo: {
    fontSize: 20,
    fontWeight: '700',
    color: Theme.colors.text,
  },
  subtitulo: {
    fontSize: 13,
    color: Theme.colors.textSecondary,
    marginTop: 2,
  },
  botaoFechar: {
    width: 36,
    height: 36,
    borderRadius: Theme.radius.full,
    backgroundColor: Theme.colors.surfaceElevated,
    alignItems: 'center',
    justifyContent: 'center',
  },
  botaoFecharPressed: {
    backgroundColor: Theme.colors.surfacePressed,
  },
  conteudoScroll: {
    gap: Theme.spacing.md,
    paddingBottom: Theme.spacing.sm,
  },
  caixaErro: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Theme.spacing.sm,
    backgroundColor: Theme.colors.despesaBg,
    borderWidth: 1,
    borderColor: Theme.colors.despesaBorder,
    borderRadius: Theme.radius.md,
    padding: 12,
  },
  textoErro: {
    flex: 1,
    fontSize: 13,
    color: '#FCA5A5',
    fontWeight: '500',
  },
  campoGrupo: {
    gap: 6,
  },
  label: {
    fontSize: 13,
    fontWeight: '600',
    color: Theme.colors.textSecondary,
  },
  seletorTipo: {
    flexDirection: 'row',
    gap: Theme.spacing.sm + 4,
  },
  opcaoTipo: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Theme.spacing.sm,
    minHeight: 46,
    borderRadius: Theme.radius.md,
    borderWidth: 1,
    borderColor: Theme.colors.border,
    backgroundColor: Theme.colors.surfaceElevated,
  },
  opcaoDespesaAtiva: {
    borderColor: Theme.colors.despesa,
    backgroundColor: Theme.colors.despesaBg,
  },
  opcaoReceitaAtiva: {
    borderColor: Theme.colors.receita,
    backgroundColor: Theme.colors.receitaBg,
  },
  textoOpcaoTipo: {
    fontSize: 14,
    fontWeight: '600',
    color: Theme.colors.textSecondary,
  },
  linhaDupla: {
    flexDirection: 'row',
    gap: Theme.spacing.sm + 4,
  },
  flexItem: {
    flex: 1,
  },
  input: {
    minHeight: 48,
    backgroundColor: Theme.colors.background,
    borderWidth: 1,
    borderColor: Theme.colors.border,
    borderRadius: Theme.radius.md,
    paddingHorizontal: 14,
    fontSize: 15,
    color: Theme.colors.text,
  },
  listaCategorias: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Theme.spacing.sm,
  },
  chipCategoria: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: Theme.radius.full,
    borderWidth: 1,
    borderColor: Theme.colors.border,
    backgroundColor: Theme.colors.surfaceElevated,
  },
  textoChipCategoria: {
    fontSize: 13,
    fontWeight: '500',
    color: Theme.colors.textSecondary,
  },
  rodape: {
    flexDirection: 'row',
    gap: Theme.spacing.sm + 4,
    paddingTop: Theme.spacing.xs,
  },
  botaoRodape: {
    flex: 1,
  },
});
