import type { SerializedError } from '@reduxjs/toolkit';
import type { FetchBaseQueryError } from '@reduxjs/toolkit/query';

export const getErrorMessage = (error: FetchBaseQueryError | SerializedError) => {
  if ('status' in error) {
    if (error.status === 429) return 'Too many attempts. Try again in a minute.';

    const { message } = (error.data ?? {}) as { message?: string | string[] };

    if (message) return [ message ].flat()[0];
  }

  return 'Something went wrong. Try again.';
};
