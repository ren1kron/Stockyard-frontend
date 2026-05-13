import { useEffect, useMemo, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { router } from 'expo-router';
import { RefreshCcw, Search } from 'lucide-react-native';

import { AppButton } from '@/src/components/AppButton';
import { AppText } from '@/src/components/AppText';
import { Card } from '@/src/components/Card';
import { Screen } from '@/src/components/Screen';
import { StateBlock } from '@/src/components/StateBlock';
import { TextField } from '@/src/components/TextField';
import { useQuoteSocket } from '@/src/hooks/useQuoteSocket';
import { useAppDispatch, useAppSelector } from '@/src/store/hooks';
import { fetchInstruments } from '@/src/store/instrumentsSlice';
import { formatMoneyCents } from '@/src/utils/money';

export function MarketsScreen() {
  const dispatch = useAppDispatch();
  const { items, status, error } = useAppSelector((state) => state.instruments);
  const quotes = useAppSelector((state) => state.quotes.quotes);
  const wsStatus = useAppSelector((state) => state.quotes.wsStatus);
  const [query, setQuery] = useState('');

  useEffect(() => {
    if (status === 'idle') {
      void dispatch(fetchInstruments());
    }
  }, [dispatch, status]);

  const filtered = useMemo(() => {
    const needle = query.trim().toUpperCase();
    if (!needle) {
      return items;
    }
    return items.filter((item) => item.ticker.includes(needle) || item.name.toUpperCase().includes(needle));
  }, [items, query]);
  useQuoteSocket(
    filtered.map((item) => item.ticker),
    filtered.length > 0,
  );

  return (
    <Screen>
      <View style={styles.header}>
        <View>
          <AppText variant="title">Рынок</AppText>
          <AppText tone="muted">Каталог инструментов и live-котировки</AppText>
        </View>
        <AppButton title="Обновить" onPress={() => void dispatch(fetchInstruments())} variant="secondary" icon={RefreshCcw} />
      </View>

      <TextField label="Поиск" value={query} onChangeText={setQuery} placeholder="SBER или Газпром" />

      <View style={styles.wsLine}>
        <Search size={16} color="#667085" />
        <AppText tone="muted">Поток: {wsStatus === 'open' ? 'подключён' : 'ожидание'}</AppText>
      </View>

      {status === 'loading' && items.length === 0 ? <StateBlock title="Загружаем инструменты" loading /> : null}
      {error ? (
        <StateBlock title="Не удалось загрузить рынок" message={error} actionLabel="Повторить" onAction={() => void dispatch(fetchInstruments())} />
      ) : null}
      {status !== 'loading' && filtered.length === 0 ? <StateBlock title="Ничего не найдено" empty /> : null}

      {filtered.map((instrument) => {
        const quote = quotes[instrument.ticker];
        return (
          <Pressable
            key={instrument.ticker}
            onPress={() => router.push({ pathname: '/instrument/[ticker]', params: { ticker: instrument.ticker } })}
          >
            <Card>
              <View style={styles.row}>
                <View style={styles.instrument}>
                  <AppText variant="subtitle">{instrument.ticker}</AppText>
                  <AppText tone="muted" numberOfLines={1}>
                    {instrument.name}
                  </AppText>
                </View>
                <View style={styles.price}>
                  <AppText style={styles.bold}>{formatMoneyCents(quote?.lastCents)}</AppText>
                  <AppText tone="muted">лот {instrument.lotSize}</AppText>
                </View>
              </View>
            </Card>
          </Pressable>
        );
      })}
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
  wsLine: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 8,
  },
  row: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 12,
    justifyContent: 'space-between',
  },
  instrument: {
    flex: 1,
    gap: 4,
  },
  price: {
    alignItems: 'flex-end',
    gap: 4,
  },
  bold: {
    fontWeight: '800',
  },
});
