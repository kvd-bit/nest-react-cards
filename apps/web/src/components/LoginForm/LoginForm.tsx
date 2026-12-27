'use client';

import Link from 'next/link';

import { AuthForm } from '@/components/AuthForm/AuthForm';
import { api } from '@/store/api';

// created by the API on the first start, see seed.data.ts
const DEMO_HINT = 'Demo account: user / user12345';

export const LoginForm = () => {
  const [ login, { error, isLoading } ] = api.useLoginMutation();

  return (
    <AuthForm
      title="Log in"
      submit={login}
      error={error}
      isLoading={isLoading}
      loginRules={[ { required: true, message: 'Enter your login' } ]}
      passwordRules={[ { required: true, message: 'Enter your password' } ]}
      passwordAutoComplete="current-password"
      passwordHint={process.env.NODE_ENV === 'development' ? DEMO_HINT : undefined}
    >
      No account yet? <Link href="/register">Sign up</Link>
    </AuthForm>
  );
};
