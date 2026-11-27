import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { Pressable, StyleSheet, Text } from 'react-native';

import { Theme } from '@/constants/theme';

export interface FeedbackMensagem {
  tipo: 'sucesso' | 'erro';
  texto: string;
}

export interface BannerFeedbackProps {
  feedback: FeedbackMensagem | null;
  onFechar: () => void;
}

export function BannerFeedback({ feedback, onFechar }: BannerFeedbackProps) {
  if (!feedback) {
    return null;
  }

  const sucesso = feedback.tipo === 'sucesso';
  const cor = sucesso ? Theme.colors.receita : Theme.colors.despesa;
  const bg = sucesso ? Theme.colors.receitaBg : Theme.colors.despesaBg;
  const borda = sucesso ? Theme.colors.receitaBorder : Theme.colors.despesaBorder;

  return (
    <Pressable
      onPress={onFechar}
      accessibilityRole="alert"
      style={[styles.container, { backgroundColor: bg, borderColor: borda }]}>
      <Ionicons
        name={sucesso ? 'checkmark-circle' : 'alert-circle'}
        size={20}
        color={cor}
      />
      <Text style={styles.texto}>{feedback.texto}</Text>
      <Ionicons name="close" size={16} color={Theme.colors.textSecondary} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Theme.spacing.sm,
    borderWidth: 1,
    borderRadius: Theme.radius.md,
    paddingHorizontal: 14,
    paddingVertical: 12,
  },
  texto: {
    flex: 1,
    fontSize: 13,
    fontWeight: '600',
    color: Theme.colors.text,
  },
});
