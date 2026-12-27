import { AntdRegistry } from '@ant-design/nextjs-registry';
import type { Metadata } from 'next';
import type { ReactNode } from 'react';

import { AntdProvider } from '@/components/AntdProvider/AntdProvider';

import '@fontsource-variable/roboto-flex/wdth.css';
import './globals.css';

export const metadata: Metadata = {
  title: { default: 'Cardfile', template: '%s - Cardfile' },
  description:
    'A personal board of cards: write down ideas and tasks, star the important ones and find them in a moment.',
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body>
        <AntdRegistry layer>
          <AntdProvider>{children}</AntdProvider>
        </AntdRegistry>
      </body>
    </html>
  );
}
