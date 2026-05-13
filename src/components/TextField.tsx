import { TextInput, TextInputProps, StyleSheet, View } from 'react-native';

import { palette } from '@/src/utils/colors';

import { AppText } from './AppText';

type TextFieldProps = TextInputProps & {
  label: string;
};

export function TextField({ label, style, ...props }: TextFieldProps) {
  return (
    <View style={styles.wrap}>
      <AppText variant="caption" tone="muted">
        {label}
      </AppText>
      <TextInput
        {...props}
        placeholderTextColor="#98A2B3"
        style={[styles.input, style]}
        autoCapitalize={props.autoCapitalize ?? 'none'}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    gap: 6,
  },
  input: {
    backgroundColor: palette.surface,
    borderColor: palette.border,
    borderRadius: 8,
    borderWidth: 1,
    color: palette.text,
    fontSize: 16,
    minHeight: 46,
    paddingHorizontal: 12,
  },
});
