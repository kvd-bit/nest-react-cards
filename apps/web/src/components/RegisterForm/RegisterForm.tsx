'use client';

import Link from 'next/link';

import { AuthForm } from '@/components/AuthForm/AuthForm';
import { api } from '@/store/api';

export const RegisterForm = () => {
  const [ register, { error, isLoading } ] = api.useRegisterMutation();

  return (
    <AuthForm
      title="Sign up"
      submit={register}
      error={error}
      isLoading={isLoading}
      loginRules={[
        {
          pattern: /^[a-z0-9_-]{3,20}$/i,
          required: true,
          message: '3-20 characters: letters, digits, "-" or "_"',
        },
      ]}
      passwordRules={[ { required: true, min: 8, message: 'At least 8 characters' } ]}
      passwordAutoComplete="new-password"
    >
      Already have an account? <Link href="/login">Log in</Link>
    </AuthForm>
  );
};
