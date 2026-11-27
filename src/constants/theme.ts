import { Platform } from 'react-native';

export const Theme = {
  colors: {
    background: '#0B0F19',
    surface: '#131B2E',
    surfaceElevated: '#1C263E',
    surfacePressed: '#24314F',
    border: '#26334D',
    borderLight: '#334466',

    text: '#F8FAFC',
    textSecondary: '#94A3B8',
    textMuted: '#64748B',

    primary: '#6366F1',
    primaryPressed: '#4F46E5',
    primaryBg: 'rgba(99, 102, 241, 0.16)',

    receita: '#10B981',
    receitaBg: 'rgba(16, 185, 129, 0.14)',
    receitaBorder: 'rgba(16, 185, 129, 0.35)',

    despesa: '#EF4444',
    despesaBg: 'rgba(239, 68, 68, 0.14)',
    despesaBorder: 'rgba(239, 68, 68, 0.35)',

    danger: '#DC2626',
    dangerPressed: '#B91C1C',
    warning: '#F59E0B',
    overlay: 'rgba(2, 6, 23, 0.78)',
  },
  spacing: {
    xs: 4,
    sm: 8,
    md: 16,
    lg: 24,
    xl: 32,
  },
  radius: {
    sm: 8,
    md: 12,
    lg: 16,
    xl: 20,
    full: 9999,
  },
  maxContentWidth: 820,
} as const;

export const Fonts = Platform.select({
  ios: {
    sans: 'system-ui',
    mono: 'ui-monospace',
  },
  web: {
    sans: 'var(--font-display)',
    mono: 'var(--font-mono)',
  },
  default: {
    sans: 'normal',
    mono: 'monospace',
  },
});
