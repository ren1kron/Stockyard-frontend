import { Text, TextProps, StyleSheet } from 'react-native';

import { palette } from '@/src/utils/colors';

type AppTextProps = TextProps & {
  variant?: 'title' | 'subtitle' | 'body' | 'caption' | 'value';
  tone?: 'default' | 'muted' | 'positive' | 'negative' | 'danger';
};

export function AppText({ style, variant = 'body', tone = 'default', ...props }: AppTextProps) {
  return <Text {...props} style={[styles.base, styles[variant], toneStyles[tone], style]} />;
}

const styles = StyleSheet.create({
  base: {
    color: palette.text,
    letterSpacing: 0,
  },
  title: {
    fontSize: 28,
    fontWeight: '800',
  },
  subtitle: {
    fontSize: 19,
    fontWeight: '700',
  },
  body: {
    fontSize: 15,
    lineHeight: 22,
  },
  caption: {
    fontSize: 12,
    lineHeight: 17,
  },
  value: {
    fontSize: 24,
    fontWeight: '800',
  },
});

const toneStyles = StyleSheet.create({
  default: {
    color: palette.text,
  },
  muted: {
    color: palette.muted,
  },
  positive: {
    color: palette.positive,
  },
  negative: {
    color: palette.negative,
  },
  danger: {
    color: palette.danger,
  },
});
