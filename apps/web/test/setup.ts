import { cleanup } from '@testing-library/react';
import { afterEach, vi } from 'vitest';

afterEach(cleanup);

// not implemented in jsdom
document.startViewTransition = ((update: () => void) => {
  update();

  return { ready: Promise.resolve() };
}) as never;

vi.stubGlobal(
  'ResizeObserver',
  class {
    observe() {}
    unobserve() {}
    disconnect() {}
  },
);

// Request comes from Node.js and does not accept relative addresses
vi.stubGlobal(
  'Request',
  class extends Request {
    constructor(url: string, init?: RequestInit) {
      super(new URL(url, window.location.href), init);
    }
  },
);
