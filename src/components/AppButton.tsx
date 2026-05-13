import { ComponentType, ReactNode } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, View } from 'react-native';
import type { LucideProps } from 'lucide-react-native';

import { palette } from '@/src/utils/colors';

import { AppText } from './AppText';

type AppButtonProps = {
  title: string;
  onPress: () => void;
  disabled?: boolean;
  loading?: boolean;
  variant?: 'primary' | 'secondary' | 'danger';
  icon?: ComponentType<LucideProps>;
  children?: ReactNode;
};

export function AppButton({
  title,
  onPress,
  disabled,
  loading,
  variant = 'primary',
  icon: Icon,
}: AppButtonProps) {
  const blocked = disabled || loading;
  return (
    <Pressable
      accessibilityRole="button"
      disabled={blocked}
      onPress={onPress}
      style={({ pressed }) => [styles.button, styles[variant], blocked && styles.disabled, pressed && styles.pressed]}
    >
      {loading ? (
        <ActivityIndicator color={variant === 'primary' ? '#FFFFFF' : palette.primary} />
      ) : (
        <View style={styles.inner}>
          {Icon ? <Icon color={variant === 'primary' ? '#FFFFFF' : palette.primary} size={18} /> : null}
          <AppText style={[styles.text, variant === 'primary' && styles.primaryText]}>{title}</AppText>
        </View>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    alignItems: 'center',
    borderRadius: 8,
    borderWidth: 1,
    minHeight: 46,
    justifyContent: 'center',
    paddingHorizontal: 14,
  },
  primary: {
    backgroundColor: palette.primary,
    borderColor: palette.primary,
  },
  secondary: {
    backgroundColor: palette.surface,
    borderColor: palette.border,
  },
  danger: {
    backgroundColor: '#FFF3F0',
    borderColor: '#F3B8B0',
  },
  disabled: {
    opacity: 0.55,
  },
  pressed: {
    transform: [{ scale: 0.99 }],
  },
  inner: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 8,
  },
  text: {
    color: palette.primary,
    fontWeight: '700',
  },
  primaryText: {
    color: '#FFFFFF',
  },
});
