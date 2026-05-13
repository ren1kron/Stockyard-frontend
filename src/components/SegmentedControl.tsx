import { Pressable, StyleSheet, View } from 'react-native';

import { palette } from '@/src/utils/colors';

import { AppText } from './AppText';

type Option<T extends string> = {
  value: T;
  label: string;
};

type SegmentedControlProps<T extends string> = {
  options: Option<T>[];
  value: T;
  onChange: (value: T) => void;
};

export function SegmentedControl<T extends string>({ options, value, onChange }: SegmentedControlProps<T>) {
  return (
    <View style={styles.root}>
      {options.map((option) => {
        const active = option.value === value;
        return (
          <Pressable
            key={option.value}
            accessibilityRole="button"
            onPress={() => onChange(option.value)}
            style={[styles.item, active && styles.active]}
          >
            <AppText style={[styles.label, active && styles.activeLabel]}>{option.label}</AppText>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    backgroundColor: palette.surfaceAlt,
    borderRadius: 8,
    flexDirection: 'row',
    padding: 3,
  },
  item: {
    alignItems: 'center',
    borderRadius: 6,
    flex: 1,
    minHeight: 38,
    justifyContent: 'center',
    paddingHorizontal: 8,
  },
  active: {
    backgroundColor: palette.surface,
  },
  label: {
    color: palette.muted,
    fontWeight: '700',
  },
  activeLabel: {
    color: palette.primary,
  },
});
