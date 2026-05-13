import { Redirect } from 'expo-router';

import { StateBlock } from '@/src/components/StateBlock';
import { useAppSelector } from '@/src/store/hooks';

export default function IndexRoute() {
  const status = useAppSelector((state) => state.auth.status);
  if (status === 'bootstrapping') {
    return <StateBlock title="Запускаем терминал" loading />;
  }
  return <Redirect href={status === 'authenticated' ? '/(tabs)' : '/auth'} />;
}
