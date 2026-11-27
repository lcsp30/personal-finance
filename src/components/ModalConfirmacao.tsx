import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';

import { Botao } from '@/components/Botao';
import { Theme } from '@/constants/theme';
import type { Movimentacao } from '@/models/Movimentacao';
import { formatarMoeda } from '@/utils/formatadores';

export interface ModalConfirmacaoProps {
  movimentacao: Movimentacao | null;
  carregando: boolean;
  onCancelar: () => void;
  onConfirmar: () => Promise<void>;
}

export function ModalConfirmacao({
  movimentacao,
  carregando,
  onCancelar,
  onConfirmar,
}: ModalConfirmacaoProps) {
  return (
    <Modal
      visible={Boolean(movimentacao)}
      animationType="fade"
      transparent
      onRequestClose={onCancelar}>
      <View style={styles.overlay}>
        <Pressable style={StyleSheet.absoluteFill} onPress={onCancelar} />

        <View style={styles.card}>
          <View style={styles.iconeCirculo}>
            <Ionicons name="trash-outline" size={26} color={Theme.colors.despesa} />
          </View>

          <Text style={styles.titulo}>Excluir movimentação?</Text>

          {movimentacao ? (
            <Text style={styles.mensagem}>
              Deseja realmente excluir{' '}
              <Text style={styles.destaque}>{movimentacao.descricao}</Text> no valor de{' '}
              <Text style={styles.destaque}>{formatarMoeda(movimentacao.valor)}</Text>? Esta ação
              não pode ser desfeita.
            </Text>
          ) : null}

          <View style={styles.botoes}>
            <Botao
              titulo="Cancelar"
              variante="secondary"
              onPress={onCancelar}
              desabilitado={carregando}
              style={styles.flexBotao}
            />
            <Botao
              titulo="Excluir"
              variante="danger"
              icone="trash-outline"
              onPress={() => void onConfirmar()}
              carregando={carregando}
              style={styles.flexBotao}
            />
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: Theme.spacing.lg,
    backgroundColor: Theme.colors.overlay,
  },
  card: {
    width: '100%',
    maxWidth: 420,
    backgroundColor: Theme.colors.surface,
    borderRadius: Theme.radius.xl,
    borderWidth: 1,
    borderColor: Theme.colors.border,
    padding: Theme.spacing.lg,
    alignItems: 'center',
    gap: Theme.spacing.md,
  },
  iconeCirculo: {
    width: 56,
    height: 56,
    borderRadius: Theme.radius.full,
    backgroundColor: Theme.colors.despesaBg,
    borderWidth: 1,
    borderColor: Theme.colors.despesaBorder,
    alignItems: 'center',
    justifyContent: 'center',
  },
  titulo: {
    fontSize: 19,
    fontWeight: '700',
    color: Theme.colors.text,
    textAlign: 'center',
  },
  mensagem: {
    fontSize: 14,
    lineHeight: 20,
    color: Theme.colors.textSecondary,
    textAlign: 'center',
  },
  destaque: {
    color: Theme.colors.text,
    fontWeight: '700',
  },
  botoes: {
    flexDirection: 'row',
    gap: Theme.spacing.sm + 4,
    width: '100%',
    marginTop: Theme.spacing.xs,
  },
  flexBotao: {
    flex: 1,
  },
});
