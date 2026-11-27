import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { Theme } from '@/constants/theme';
import type { ResumoFinanceiro } from '@/models/Movimentacao';
import { formatarMoeda } from '@/utils/formatadores';

export interface CardSaldoProps {
  resumo: ResumoFinanceiro;
}

export function CardSaldo({ resumo }: CardSaldoProps) {
  const saldoNegativo = resumo.saldoAtual < 0;
  const corSaldo = saldoNegativo ? Theme.colors.despesa : Theme.colors.text;

  return (
    <View style={styles.container}>
      <View style={styles.topoSaldo}>
        <View>
          <Text style={styles.rotuloSaldo}>Saldo atual</Text>
          <Text style={[styles.valorSaldo, { color: corSaldo }]}>
            {formatarMoeda(resumo.saldoAtual)}
          </Text>
        </View>
        <View
          style={[
            styles.iconeBadge,
            {
              backgroundColor: saldoNegativo ? Theme.colors.despesaBg : Theme.colors.primaryBg,
            },
          ]}>
          <Ionicons
            name="wallet-outline"
            size={24}
            color={saldoNegativo ? Theme.colors.despesa : Theme.colors.primary}
          />
        </View>
      </View>

      {saldoNegativo ? (
        <View style={styles.avisoNegativo}>
          <Ionicons name="alert-circle-outline" size={16} color={Theme.colors.despesa} />
          <Text style={styles.avisoNegativoTexto}>
            Suas despesas superam suas receitas no momento.
          </Text>
        </View>
      ) : null}

      <View style={styles.linhaIndicadores}>
        <View style={[styles.cardIndicador, styles.cardReceita]}>
          <View style={styles.cabecalhoIndicador}>
            <View style={[styles.circuloIcone, { backgroundColor: Theme.colors.receitaBg }]}>
              <Ionicons name="arrow-up-outline" size={16} color={Theme.colors.receita} />
            </View>
            <Text style={styles.rotuloIndicador}>Receitas</Text>
          </View>
          <Text style={[styles.valorIndicador, { color: Theme.colors.receita }]}>
            {formatarMoeda(resumo.totalReceitas)}
          </Text>
        </View>

        <View style={[styles.cardIndicador, styles.cardDespesa]}>
          <View style={styles.cabecalhoIndicador}>
            <View style={[styles.circuloIcone, { backgroundColor: Theme.colors.despesaBg }]}>
              <Ionicons name="arrow-down-outline" size={16} color={Theme.colors.despesa} />
            </View>
            <Text style={styles.rotuloIndicador}>Despesas</Text>
          </View>
          <Text style={[styles.valorIndicador, { color: Theme.colors.despesa }]}>
            {formatarMoeda(resumo.totalDespesas)}
          </Text>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: Theme.colors.surface,
    borderRadius: Theme.radius.xl,
    borderWidth: 1,
    borderColor: Theme.colors.border,
    padding: Theme.spacing.lg,
    gap: Theme.spacing.md,
  },
  topoSaldo: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: Theme.spacing.md,
  },
  rotuloSaldo: {
    fontSize: 14,
    fontWeight: '500',
    color: Theme.colors.textSecondary,
    marginBottom: 4,
  },
  valorSaldo: {
    fontSize: 32,
    fontWeight: '700',
    letterSpacing: -0.5,
  },
  iconeBadge: {
    width: 48,
    height: 48,
    borderRadius: Theme.radius.lg,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avisoNegativo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Theme.spacing.sm,
    backgroundColor: Theme.colors.despesaBg,
    borderWidth: 1,
    borderColor: Theme.colors.despesaBorder,
    borderRadius: Theme.radius.md,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  avisoNegativoTexto: {
    flex: 1,
    fontSize: 12,
    color: '#FCA5A5',
  },
  linhaIndicadores: {
    flexDirection: 'row',
    gap: Theme.spacing.sm + 4,
  },
  cardIndicador: {
    flex: 1,
    backgroundColor: Theme.colors.surfaceElevated,
    borderRadius: Theme.radius.lg,
    borderWidth: 1,
    padding: Theme.spacing.md,
    gap: Theme.spacing.sm,
  },
  cardReceita: {
    borderColor: Theme.colors.receitaBorder,
  },
  cardDespesa: {
    borderColor: Theme.colors.despesaBorder,
  },
  cabecalhoIndicador: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Theme.spacing.sm,
  },
  circuloIcone: {
    width: 28,
    height: 28,
    borderRadius: Theme.radius.full,
    alignItems: 'center',
    justifyContent: 'center',
  },
  rotuloIndicador: {
    fontSize: 13,
    fontWeight: '500',
    color: Theme.colors.textSecondary,
  },
  valorIndicador: {
    fontSize: 18,
    fontWeight: '700',
  },
});
