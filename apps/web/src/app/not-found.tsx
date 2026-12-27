import { Button, Result } from 'antd';
import type { Metadata } from 'next';

export const metadata: Metadata = { title: 'Page not found' };

export default function NotFound() {
  return (
    <main>
      <Result
        status="404"
        title="404"
        subTitle="This page does not exist"
        extra={
          <Button type="primary" href="/">
            Go to cards
          </Button>
        }
      />
    </main>
  );
}
