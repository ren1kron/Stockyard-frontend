import { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import { RefreshCcw } from 'lucide-react-native';

import type { OrderStatus } from '@/src/api/types';
import { AppButton } from '@/src/components/AppButton';
import { AppText } from '@/src/components/AppText';
import { Card } from '@/src/components/Card';
import { Screen } from '@/src/components/Screen';
import { SegmentedControl } from '@/src/components/SegmentedControl';
import { StateBlock } from '@/src/components/StateBlock';
import { fetchOrders, orderFilterChanged } from '@/src/store/ordersSlice';
import { useAppDispatch, useAppSelector } from '@/src/store/hooks';
import { formatMoneyCents } from '@/src/utils/money';
import { formatDateTime } from '@/src/utils/time';

type FilterValue = 'ALL' | OrderStatus;

function toStatus(value: FilterValue): OrderStatus | null {
  return value === 'ALL' ? null : value;
}

function fromStatus(value: OrderStatus | null): FilterValue {
  return value ?? 'ALL';
}

export function OrdersScreen() {
  const dispatch = useAppDispatch();
  const { items, nextCursor, filter, status, error } = useAppSelector((state) => state.orders);
  const selected = fromStatus(filter);

  useEffect(() => {
    void dispatch(fetchOrders({ status: filter }));
  }, [dispatch, filter]);

  return (
    <Screen>
      <View style={styles.header}>
        <View>
          <AppText variant="title">Ордера</AppText>
          <AppText tone="muted">История исполненных и отклонённых заявок</AppText>
        </View>
        <AppButton title="Обновить" onPress={() => void dispatch(fetchOrders({ status: filter }))} variant="secondary" icon={RefreshCcw} />
      </View>

      <SegmentedControl
        value={selected}
        onChange={(value) => dispatch(orderFilterChanged(toStatus(value)))}
        options={[
          { value: 'ALL', label: 'Все' },
          { value: 'EXECUTED', label: 'Исполнены' },
          { value: 'REJECTED', label: 'Отклонены' },
        ]}
      />

      {status === 'loading' && items.length === 0 ? <StateBlock title="Загружаем ордера" loading /> : null}
      {error ? (
        <StateBlock title="Не удалось загрузить ордера" message={error} actionLabel="Повторить" onAction={() => void dispatch(fetchOrders({ status: filter }))} />
      ) : null}
      {status !== 'loading' && items.length === 0 ? <StateBlock title="Ордеров пока нет" empty /> : null}

      {items.map((order) => (
        <Card key={order.orderId}>
          <View style={styles.row}>
            <View>
              <AppText variant="subtitle">
                {order.side === 'BUY' ? 'Покупка' : 'Продажа'} {order.ticker}
              </AppText>
              <AppText tone="muted">
                {order.qty} шт. · {formatDateTime(order.createdAt)}
              </AppText>
            </View>
            <View style={styles.right}>
              <AppText tone={order.status === 'EXECUTED' ? 'positive' : 'negative'}>{order.status}</AppText>
              <AppText>{formatMoneyCents(order.priceCents)}</AppText>
            </View>
          </View>
        </Card>
      ))}

      {nextCursor ? (
        <AppButton
          title="Загрузить ещё"
          onPress={() => void dispatch(fetchOrders({ status: filter, cursor: nextCursor }))}
          variant="secondary"
          loading={status === 'loading'}
        />
      ) : null}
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
  row: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 12,
    justifyContent: 'space-between',
  },
  right: {
    alignItems: 'flex-end',
    gap: 4,
  },
});
