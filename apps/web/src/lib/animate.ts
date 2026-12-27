import { flushSync } from 'react-dom';

export const animate = (update: () => void) => {
  const { ready } = document.startViewTransition(() => flushSync(update));

  // it is rejected when the next transition starts before this one
  ready.catch(() => {});
};
