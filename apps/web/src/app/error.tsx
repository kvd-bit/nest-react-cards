'use client';

import { Button, Result } from 'antd';

export default function ErrorPage({ retry }: { retry: () => void }) {
  return (
    <main>
      <Result
        status="500"
        title="Something went wrong"
        subTitle="Try again. If it does not help, come back later."
        extra={
          <Button type="primary" onClick={retry}>
            Try again
          </Button>
        }
      />
    </main>
  );
}
