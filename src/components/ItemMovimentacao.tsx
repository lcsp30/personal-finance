import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { Theme } from '@/constants/theme';
import type { Categoria, Movimentacao } from '@/models/Movimentacao';
import { formatarMoeda } from '@/utils/formatadores';

export interface ItemMovimentacaoProps {
  movimentacao: Movimentacao;
  onEditar: (movimentacao: Movimentacao) => void;
  onExcluir: (movimentacao: Movimentacao) => void;
}

const ICONES_CATEGORIA: Record<Categoria, React.ComponentProps<typeof Ionicons>['name']> = {
  Alimentação: 'restaurant-outline',
  Transporte: 'car-outline',
  Lazer: 'game-controller-outline',
  Saúde: 'medkit-outline',
  Educação: 'school-outline',
  Moradia: 'home-outline',
  Salário: 'cash-outline',
  'Renda Extra': 'trending-up-outline',
  Investimentos: 'stats-chart-outline',
  Outros: 'pricetag-outline',
};

export function ItemMovimentacao({ movimentacao, onEditar, onExcluir }: ItemMovimentacaoProps) {
  const ehReceita = movimentacao.tipo === 'receita';
  const corTipo = ehReceita ? Theme.colors.receita : Theme.colors.despesa;
  const bgTipo = ehReceita ? Theme.colors.receitaBg : Theme.colors.despesaBg;
  const sinal = ehReceita ? '+' : '-';
  const iconeCategoria = ICONES_CATEGORIA[movimentacao.categoria] ?? 'pricetag-outline';

  return (
    <View style={styles.card}>
      <View style={[styles.iconeContainer, { backgroundColor: bgTipo }]}>
        <Ionicons name={iconeCategoria} size={20} color={corTipo} />
      </View>

      <View style={styles.conteudo}>
        <View style={styles.linhaSuperior}>
          <Text style={styles.descricao} numberOfLines={1}>
            {movimentacao.descricao}
          </Text>
          <Text style={[styles.valor, { color: corTipo }]}>
            {sinal} {formatarMoeda(movimentacao.valor)}
          </Text>
        </View>

        <View style={styles.linhaInferior}>
          <View style={styles.metadados}>
            <View style={[styles.badgeCategoria, { borderColor: bgTipo, backgroundColor: bgTipo }]}>
              <Text style={[styles.textoCategoria, { color: corTipo }]}>
                {movimentacao.categoria}
              </Text>
            </View>
            <Text style={styles.data}>{movimentacao.data}</Text>
          </View>

          <View style={styles.acoes}>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={`Editar ${movimentacao.descricao}`}
              onPress={() => onEditar(movimentacao)}
              style={({ pressed }) => [styles.botaoAcao, pressed && styles.botaoAcaoPressed]}>
              <Ionicons name="create-outline" size={18} color={Theme.colors.textSecondary} />
            </Pressable>

            <Pressable
              accessibilityRole="button"
              accessibilityLabel={`Excluir ${movimentacao.descricao}`}
              onPress={() => onExcluir(movimentacao)}
              style={({ pressed }) => [styles.botaoAcao, pressed && styles.botaoExcluirPressed]}>
              <Ionicons name="trash-outline" size={18} color={Theme.colors.despesa} />
            </Pressable>
          </View>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: Theme.colors.surface,
    borderRadius: Theme.radius.lg,
    borderWidth: 1,
    borderColor: Theme.colors.border,
    padding: 14,
  },
  iconeContainer: {
    width: 44,
    height: 44,
    borderRadius: Theme.radius.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  conteudo: {
    flex: 1,
    gap: 8,
  },
  linhaSuperior: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: Theme.spacing.sm,
  },
  descricao: {
    flex: 1,
    fontSize: 15,
    fontWeight: '600',
    color: Theme.colors.text,
  },
  valor: {
    fontSize: 15,
    fontWeight: '700',
  },
  linhaInferior: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: Theme.spacing.sm,
  },
  metadados: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Theme.spacing.sm,
    flexShrink: 1,
  },
  badgeCategoria: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: Theme.radius.full,
    borderWidth: 1,
  },
  textoCategoria: {
    fontSize: 11,
    fontWeight: '600',
  },
  data: {
    fontSize: 12,
    color: Theme.colors.textMuted,
  },
  acoes: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  botaoAcao: {
    width: 34,
    height: 34,
    borderRadius: Theme.radius.sm,
    backgroundColor: Theme.colors.surfaceElevated,
    alignItems: 'center',
    justifyContent: 'center',
  },
  botaoAcaoPressed: {
    backgroundColor: Theme.colors.surfacePressed,
  },
  botaoExcluirPressed: {
    backgroundColor: Theme.colors.despesaBg,
  },
});
