import { ActivityIndicator, StyleSheet, View } from 'react-native';
import { AlertCircle, Inbox } from 'lucide-react-native';

import { palette } from '@/src/utils/colors';

import { AppButton } from './AppButton';
import { AppText } from './AppText';

type StateBlockProps = {
  title: string;
  message?: string | null;
  actionLabel?: string;
  onAction?: () => void;
  loading?: boolean;
  empty?: boolean;
};

export function StateBlock({ title, message, actionLabel, onAction, loading, empty }: StateBlockProps) {
  const Icon = empty ? Inbox : AlertCircle;
  return (
    <View style={styles.wrap}>
      {loading ? <ActivityIndicator color={palette.primary} /> : <Icon color={palette.muted} size={30} />}
      <AppText variant="subtitle">{title}</AppText>
      {message ? (
        <AppText tone="muted" style={styles.message}>
          {message}
        </AppText>
      ) : null}
      {actionLabel && onAction ? <AppButton title={actionLabel} onPress={onAction} variant="secondary" /> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    alignItems: 'center',
    gap: 10,
    padding: 24,
  },
  message: {
    textAlign: 'center',
  },
});
