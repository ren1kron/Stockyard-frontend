import { StyleSheet, View } from 'react-native';

import { formatMoneyCents, formatSignedMoneyCents, moneyTone } from '@/src/utils/money';

import { AppText } from './AppText';

type PriceRowProps = {
  label: string;
  valueCents: number | null | undefined;
  signed?: boolean;
};

export function PriceRow({ label, valueCents, signed }: PriceRowProps) {
  return (
    <View style={styles.row}>
      <AppText tone="muted">{label}</AppText>
      <AppText tone={signed ? toneForMoney(valueCents) : 'default'} style={styles.value}>
        {signed ? formatSignedMoneyCents(valueCents) : formatMoneyCents(valueCents)}
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 16,
  },
  value: {
    fontWeight: '700',
  },
});

function toneForMoney(valueCents: number | null | undefined): 'default' | 'positive' | 'negative' {
  const tone = moneyTone(valueCents);
  return tone === 'neutral' ? 'default' : tone;
}
