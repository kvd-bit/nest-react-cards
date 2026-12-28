import {
  type BaseQueryFn,
  createApi,
  type FetchArgs,
  fetchBaseQuery,
  type FetchBaseQueryError,
} from '@reduxjs/toolkit/query/react';

import { API_URL } from '@/lib/config';
import type {
  IAssistantAnswer,
  ICard,
  ICardFields,
  ICardFilters,
  ICardsPage,
  ICredentials,
  IProfile,
  IUsersPage,
} from './types';

const isServer = typeof window === 'undefined';

export interface IThunkExtra {
  cookie?: string;
}

const rawBaseQuery = fetchBaseQuery({
  baseUrl: isServer ? `${API_URL}/api` : '/api',
  prepareHeaders: (headers, { extra }) => {
    const { cookie } = extra as IThunkExtra;

    if (cookie) headers.set('cookie', cookie);
  },
});

const baseQuery: BaseQueryFn<string | FetchArgs, unknown, FetchBaseQueryError> = async (
  args,
  queryApi,
  options,
) => {
  const result = await rawBaseQuery(args, queryApi, options);
  const isExpired = result.error?.status === 401 && queryApi.endpoint !== 'login';

  // the server redirects to the login page
  if (isExpired && !isServer) window.location.reload();

  return result;
};

export const api = createApi({
  reducerPath: 'api',
  baseQuery,
  endpoints: (build) => ({
    getMe: build.query<IProfile, void>({ query: () => 'auth/me' }),
    login: build.mutation<IProfile, ICredentials>({
      query: (body) => ({ url: 'auth/login', method: 'POST', body }),
    }),
    register: build.mutation<IProfile, ICredentials>({
      query: (body) => ({ url: 'auth/register', method: 'POST', body }),
    }),
    getCards: build.infiniteQuery<ICardsPage, ICardFilters, string | null>({
      infiniteQueryOptions: {
        initialPageParam: null,
        getNextPageParam: ({ nextCursor }) => nextCursor ?? undefined,
      },
      query: ({ queryArg: { search, favorite }, pageParam }) => ({
        url: 'cards',
        params: {
          search: search || undefined,
          favorite: favorite || undefined,
          cursor: pageParam ?? undefined,
        },
      }),
    }),
    createCard: build.mutation<ICard, ICardFields>({
      query: (body) => ({ url: 'cards', method: 'POST', body }),
    }),
    updateCard: build.mutation<ICard, Pick<ICard, 'id'> & Partial<ICard>>({
      query: ({ id, ...body }) => ({ url: `cards/${id}`, method: 'PATCH', body }),
    }),
    deleteCard: build.mutation<void, string>({
      query: (id) => ({ url: `cards/${id}`, method: 'DELETE' }),
    }),
    getUsers: build.query<IUsersPage, number>({
      query: (page) => ({ url: 'users', params: { page } }),
    }),
    askAssistant: build.mutation<IAssistantAnswer, string>({
      query: (question) => ({ url: 'assistant', method: 'POST', body: { question } }),
    }),
  }),
});
