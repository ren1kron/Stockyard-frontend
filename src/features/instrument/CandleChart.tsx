import { StyleSheet, View } from 'react-native';
import Svg, { Line, Polyline, Rect } from 'react-native-svg';

import type { CandleDto } from '@/src/api/types';
import { AppText } from '@/src/components/AppText';
import { StateBlock } from '@/src/components/StateBlock';
import { palette } from '@/src/utils/colors';
import { formatMoneyCents } from '@/src/utils/money';

type CandleChartProps = {
  candles: CandleDto[];
};

export function CandleChart({ candles }: CandleChartProps) {
  if (candles.length < 2) {
    return <StateBlock title="Истории пока нет" message="ClickHouse ещё не накопил свечи для выбранного окна." empty />;
  }

  const closes = candles.map((item) => item.closeCents);
  const min = Math.min(...closes);
  const max = Math.max(...closes);
  const range = Math.max(1, max - min);
  const width = 320;
  const height = 150;
  const points = closes
    .map((close, index) => {
      const x = (index / (closes.length - 1)) * width;
      const y = height - ((close - min) / range) * (height - 20) - 10;
      return `${x},${y}`;
    })
    .join(' ');

  return (
    <View style={styles.wrap}>
      <View style={styles.labels}>
        <AppText tone="muted">{formatMoneyCents(max)}</AppText>
        <AppText tone="muted">{formatMoneyCents(min)}</AppText>
      </View>
      <Svg viewBox={`0 0 ${width} ${height}`} height={height} width="100%">
        <Rect x={0} y={0} width={width} height={height} rx={8} fill="#F8FAFC" />
        <Line x1={0} y1={height / 2} x2={width} y2={height / 2} stroke="#D7DCE3" strokeWidth={1} />
        <Polyline points={points} fill="none" stroke={palette.primary} strokeWidth={3} strokeLinejoin="round" />
      </Svg>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    gap: 8,
  },
  labels: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
});
