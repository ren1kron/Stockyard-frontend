import { useEffect, useMemo, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { useLocalSearchParams } from 'expo-router';
import { Minus, Plus, RefreshCcw, Send } from 'lucide-react-native';

import type { CandleInterval, OrderSide } from '@/src/api/types';
import { AppButton } from '@/src/components/AppButton';
import { AppText } from '@/src/components/AppText';
import { Card } from '@/src/components/Card';
import { PriceRow } from '@/src/components/PriceRow';
import { Screen } from '@/src/components/Screen';
import { SegmentedControl } from '@/src/components/SegmentedControl';
import { StateBlock } from '@/src/components/StateBlock';
import { TextField } from '@/src/components/TextField';
import { useQuoteSocket } from '@/src/hooks/useQuoteSocket';
import { useAppDispatch, useAppSelector } from '@/src/store/hooks';
import { fetchInstruments } from '@/src/store/instrumentsSlice';
import { fetchOrders, submitOrder } from '@/src/store/ordersSlice';
import { fetchPortfolio } from '@/src/store/portfolioSlice';
import { fetchHistory, fetchQuote } from '@/src/store/quotesSlice';
import { formatMoneyCents } from '@/src/utils/money';
import { formatDateTime } from '@/src/utils/time';

import { CandleChart } from './CandleChart';

export function InstrumentDetailScreen() {
  const params = useLocalSearchParams<{ ticker: string }>();
  const ticker = String(params.ticker ?? '').toUpperCase();
  const dispatch = useAppDispatch();
  const [side, setSide] = useState<OrderSide>('BUY');
  const [qty, setQty] = useState('1');
  const [interval, setInterval] = useState<CandleInterval>('1m');
  const quote = useAppSelector((state) => state.quotes.quotes[ticker]);
  const history = useAppSelector((state) => state.quotes.histories[ticker]);
  const quoteError = useAppSelector((state) => state.quotes.errors[ticker]);
  const historyStatus = useAppSelector((state) => state.quotes.historyStatus[ticker]);
  const placing = useAppSelector((state) => state.orders.placing);
  const orderError = useAppSelector((state) => state.orders.error);
  const instruments = useAppSelector((state) => state.instruments.items);
  const instrument = useMemo(() => instruments.find((item) => item.ticker === ticker), [instruments, ticker]);
  const qtyNumber = Number.parseInt(qty, 10) || 0;
  useQuoteSocket(ticker ? [ticker] : [], Boolean(ticker));

  useEffect(() => {
    if (!ticker) {
      return;
    }
    void dispatch(fetchQuote(ticker));
    void dispatch(fetchHistory({ ticker, interval }));
    if (instruments.length === 0) {
      void dispatch(fetchInstruments());
    }
  }, [dispatch, instruments.length, interval, ticker]);

  const submit = () => {
    void dispatch(submitOrder({ ticker, side, qty: qtyNumber }))
      .unwrap()
      .then(() => {
        void dispatch(fetchPortfolio());
        void dispatch(fetchOrders({ status: null }));
      });
  };

  return (
    <Screen>
      <View style={styles.header}>
        <View>
          <AppText variant="title">{ticker}</AppText>
          <AppText tone="muted">{instrument?.name ?? 'Инструмент MOEX'}</AppText>
        </View>
        <AppButton
          title="Обновить"
          onPress={() => {
            void dispatch(fetchQuote(ticker));
            void dispatch(fetchHistory({ ticker, interval }));
          }}
          variant="secondary"
          icon={RefreshCcw}
        />
      </View>

      <Card>
        <View style={styles.quoteTop}>
          <View>
            <AppText tone="muted">Последняя цена</AppText>
            <AppText variant="value">{formatMoneyCents(quote?.lastCents)}</AppText>
          </View>
          <AppText tone="muted">{formatDateTime(quote?.ts)}</AppText>
        </View>
        <PriceRow label="Bid" valueCents={quote?.bidCents} />
        <PriceRow label="Ask" valueCents={quote?.askCents} />
        {quoteError ? <AppText tone="danger">{quoteError}</AppText> : null}
      </Card>

      <Card>
        <View style={styles.chartTop}>
          <AppText variant="subtitle">Свечи</AppText>
          <SegmentedControl
            value={interval}
            onChange={setInterval}
            options={[
              { value: '1m', label: '1м' },
              { value: '1h', label: '1ч' },
            ]}
          />
        </View>
        {historyStatus === 'loading' && !history ? (
          <StateBlock title="Загружаем свечи" loading />
        ) : (
          <CandleChart candles={history?.candles ?? []} />
        )}
      </Card>

      <Card>
        <AppText variant="subtitle">Ордер</AppText>
        <SegmentedControl
          value={side}
          onChange={setSide}
          options={[
            { value: 'BUY', label: 'Купить' },
            { value: 'SELL', label: 'Продать' },
          ]}
        />
        <View style={styles.qtyRow}>
          <AppButton
            title=""
            onPress={() => setQty(String(Math.max(1, qtyNumber - 1)))}
            variant="secondary"
            icon={Minus}
          />
          <TextField label="Количество" value={qty} onChangeText={setQty} keyboardType="number-pad" style={styles.qtyInput} />
          <AppButton title="" onPress={() => setQty(String(qtyNumber + 1))} variant="secondary" icon={Plus} />
        </View>
        <AppButton
          title={side === 'BUY' ? 'Отправить покупку' : 'Отправить продажу'}
          onPress={submit}
          disabled={!ticker || qtyNumber <= 0}
          loading={placing}
          icon={Send}
        />
        {orderError ? <AppText tone="danger">{orderError}</AppText> : null}
      </Card>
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
  quoteTop: {
    alignItems: 'flex-start',
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  chartTop: {
    gap: 10,
  },
  qtyRow: {
    alignItems: 'flex-end',
    flexDirection: 'row',
    gap: 8,
  },
  qtyInput: {
    minWidth: 110,
    textAlign: 'center',
  },
});
