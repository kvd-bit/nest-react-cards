'use client';

import { App, ConfigProvider } from 'antd';
import type { ReactNode } from 'react';

import { theme } from '@/lib/theme';

export const AntdProvider = ({ children }: { children: ReactNode }) => (
  <ConfigProvider theme={theme}>
    <App>{children}</App>
  </ConfigProvider>
);
