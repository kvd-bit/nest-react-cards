import { configureStore } from '@reduxjs/toolkit';

import { api, type IThunkExtra } from './api';

export const makeStore = (preloadedState?: IRootState, extraArgument: IThunkExtra = {}) =>
  configureStore({
    reducer: { [api.reducerPath]: api.reducer },
    preloadedState,
    middleware: (getDefault) => getDefault({ thunk: { extraArgument } }).concat(api.middleware),
    // batching delays updates until the next frame, view transitions need them in sync
    enhancers: (getDefault) => getDefault({ autoBatch: false }),
  });

export type IAppStore = ReturnType<typeof makeStore>;
export type IAppDispatch = IAppStore['dispatch'];
export type IRootState = Record<'api', ReturnType<typeof api.reducer>>;
