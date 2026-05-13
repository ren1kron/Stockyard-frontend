import { useEffect, useMemo } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { router } from 'expo-router';
import { RefreshCcw, LogOut } from 'lucide-react-native';

import { AppButton } from '@/src/components/AppButton';
import { AppText } from '@/src/components/AppText';
import { Card } from '@/src/components/Card';
import { PriceRow } from '@/src/components/PriceRow';
import { Screen } from '@/src/components/Screen';
import { StateBlock } from '@/src/components/StateBlock';
import { useQuoteSocket } from '@/src/hooks/useQuoteSocket';
import { fetchPortfolio } from '@/src/store/portfolioSlice';
import { logoutUser } from '@/src/store/authSlice';
import { useAppDispatch, useAppSelector } from '@/src/store/hooks';
import { palette } from '@/src/utils/colors';
import { formatMoneyCents, formatSignedMoneyCents, moneyTone } from '@/src/utils/money';

export function PortfolioScreen() {
  const dispatch = useAppDispatch();
  const { data, status, error } = useAppSelector((state) => state.portfolio);
  const liveQuotes = useAppSelector((state) => state.quotes.quotes);
  const tickers = useMemo(() => data?.positions.map((item) => item.ticker) ?? [], [data?.positions]);
  useQuoteSocket(tickers, tickers.length > 0);

  useEffect(() => {
    void dispatch(fetchPortfolio());
  }, [dispatch]);

  if (status === 'loading' && !data) {
    return (
      <Screen>
        <StateBlock title="Загружаем портфель" loading />
      </Screen>
    );
  }

  return (
    <Screen>
      <View style={styles.header}>
        <View>
          <AppText variant="title">Портфель</AppText>
          <AppText tone="muted">Баланс, позиции и текущий PnL</AppText>
        </View>
        <AppButton title="Выйти" onPress={() => void dispatch(logoutUser())} variant="secondary" icon={LogOut} />
      </View>

      {error ? (
        <StateBlock title="Не удалось обновить портфель" message={error} actionLabel="Повторить" onAction={() => void dispatch(fetchPortfolio())} />
      ) : null}

      <Card>
        <View style={styles.balanceTop}>
          <AppText tone="muted">Свободные средства</AppText>
          <AppButton title="Обновить" onPress={() => void dispatch(fetchPortfolio())} variant="secondary" icon={RefreshCcw} />
        </View>
        <AppText variant="value">{formatMoneyCents(data?.balance.amountCents ?? null)}</AppText>
      </Card>

      <View style={styles.sectionHeader}>
        <AppText variant="subtitle">Позиции</AppText>
        <AppText tone="muted">{data?.positions.length ?? 0}</AppText>
      </View>

      {data?.positions.length ? (
        data.positions.map((position) => {
          const live = liveQuotes[position.ticker];
          const currentPriceCents = live?.lastCents ?? position.currentPriceCents;
          const pnl =
            currentPriceCents === null || currentPriceCents === undefined
              ? position.unrealizedPnlCents
              : position.qty * (currentPriceCents - position.avgPriceCents);
          const pnlTone = moneyTone(pnl);
          return (
            <Pressable key={position.ticker} onPress={() => router.push(`/instrument/${position.ticker}`)}>
              <Card>
                <View style={styles.positionTop}>
                  <View>
                    <AppText variant="subtitle">{position.ticker}</AppText>
                    <AppText tone="muted">{position.qty} шт.</AppText>
                  </View>
                  <View style={styles.right}>
                    <AppText style={styles.price}>{formatMoneyCents(currentPriceCents)}</AppText>
                    <AppText tone={pnlTone === 'neutral' ? 'default' : pnlTone}>
                      {formatSignedMoneyCents(pnl)}
                    </AppText>
                  </View>
                </View>
                <PriceRow label="Средняя" valueCents={position.avgPriceCents} />
              </Card>
            </Pressable>
          );
        })
      ) : (
        <StateBlock title="Позиции отсутствуют" message="Откройте рынок и выставьте первый ордер." empty />
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  header: {
    alignItems: 'flex-start',
    flexDirection: 'row',
    gap: 12,
    justifyContent: 'space-between',
  },
  balanceTop: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  sectionHeader: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  positionTop: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  right: {
    alignItems: 'flex-end',
    gap: 4,
  },
  price: {
    color: palette.text,
    fontWeight: '800',
  },
});
