import { useEffect } from 'react';

import { bootstrapAuth } from '@/src/store/authSlice';
import { useAppDispatch, useAppSelector } from '@/src/store/hooks';

export function useAppBootstrap(): boolean {
  const dispatch = useAppDispatch();
  const status = useAppSelector((state) => state.auth.status);

  useEffect(() => {
    if (status === 'bootstrapping') {
      void dispatch(bootstrapAuth());
    }
  }, [dispatch, status]);

  return status !== 'bootstrapping';
}
