import { render } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { App } from 'antd';
import type { ReactNode } from 'react';
import { Provider } from 'react-redux';

import { makeStore } from '@/store/store';
import type { ICard } from '@/store/types';

export const makeCard = (id: string, fields: Partial<ICard> = {}): ICard => ({
  id,
  title: `Card ${id}`,
  text: '',
  favorite: false,
  createdAt: '2026-12-01T10:00:00.000Z',
  ...fields,
});

export const renderWithStore = (ui: ReactNode) => ({
  user: userEvent.setup(),
  ...render(
    <App>
      <Provider store={makeStore()}>{ui}</Provider>
    </App>,
  ),
});
