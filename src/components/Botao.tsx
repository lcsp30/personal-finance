import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  Text,
  type StyleProp,
  type ViewStyle,
} from 'react-native';

import { Theme } from '@/constants/theme';

export type VarianteBotao = 'primary' | 'secondary' | 'danger' | 'ghost';

export interface BotaoProps {
  titulo: string;
  onPress: () => void;
  variante?: VarianteBotao;
  icone?: React.ComponentProps<typeof Ionicons>['name'];
  carregando?: boolean;
  desabilitado?: boolean;
  compacto?: boolean;
  style?: StyleProp<ViewStyle>;
}

export function Botao({
  titulo,
  onPress,
  variante = 'primary',
  icone,
  carregando = false,
  desabilitado = false,
  compacto = false,
  style,
}: BotaoProps) {
  const inativo = desabilitado || carregando;

  const corTexto =
    variante === 'secondary' || variante === 'ghost' ? Theme.colors.text : '#FFFFFF';

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={titulo}
      disabled={inativo}
      onPress={onPress}
      style={({ pressed }) => [
        styles.base,
        compacto ? styles.compacto : styles.padrao,
        styles[variante],
        pressed && !inativo && styles[`${variante}Pressed`],
        inativo && styles.desabilitado,
        style,
      ]}>
      {carregando ? (
        <ActivityIndicator size="small" color={corTexto} />
      ) : (
        <>
          {icone ? <Ionicons name={icone} size={compacto ? 16 : 18} color={corTexto} /> : null}
          <Text style={[styles.texto, compacto && styles.textoCompacto, { color: corTexto }]}>
            {titulo}
          </Text>
        </>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Theme.spacing.sm,
    borderRadius: Theme.radius.md,
    borderWidth: 1,
  },
  padrao: {
    minHeight: 48,
    paddingHorizontal: Theme.spacing.md,
    paddingVertical: 12,
  },
  compacto: {
    minHeight: 38,
    paddingHorizontal: 14,
    paddingVertical: 8,
  },
  primary: {
    backgroundColor: Theme.colors.primary,
    borderColor: Theme.colors.primary,
  },
  primaryPressed: {
    backgroundColor: Theme.colors.primaryPressed,
    borderColor: Theme.colors.primaryPressed,
  },
  secondary: {
    backgroundColor: Theme.colors.surfaceElevated,
    borderColor: Theme.colors.border,
  },
  secondaryPressed: {
    backgroundColor: Theme.colors.surfacePressed,
  },
  danger: {
    backgroundColor: Theme.colors.danger,
    borderColor: Theme.colors.danger,
  },
  dangerPressed: {
    backgroundColor: Theme.colors.dangerPressed,
    borderColor: Theme.colors.dangerPressed,
  },
  ghost: {
    backgroundColor: 'transparent',
    borderColor: 'transparent',
  },
  ghostPressed: {
    backgroundColor: Theme.colors.surfaceElevated,
  },
  desabilitado: {
    opacity: 0.55,
  },
  texto: {
    fontSize: 15,
    fontWeight: '600',
  },
  textoCompacto: {
    fontSize: 13,
  },
});
