'use client';

import { type ReactNode, useState } from 'react';
import { Provider } from 'react-redux';

import { type IAppStore, makeStore, type IRootState } from '@/store/store';

// keeps the store of each page, so the back button shows the latest cards
const stores = new WeakMap<IRootState, IAppStore>();

const getStore = (initialState: IRootState) => {
  const store = stores.get(initialState) ?? makeStore(initialState);

  stores.set(initialState, store);

  return store;
};

interface IStoreProviderProps {
  initialState?: IRootState;
  children: ReactNode;
}

export const StoreProvider = ({ initialState, children }: IStoreProviderProps) => {
  const [ store ] = useState(() => (initialState ? getStore(initialState) : makeStore()));

  return <Provider store={store}>{children}</Provider>;
};
