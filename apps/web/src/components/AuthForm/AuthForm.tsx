import { Alert, Button, Form, Input } from 'antd';
import type { Rule } from 'antd/es/form';
import { useRouter } from 'next/navigation';
import { type ReactNode, useState } from 'react';

import { getErrorMessage } from '@/lib/errors';
import type { ICredentials, IProfile } from '@/store/types';

import styles from './AuthForm.module.css';

interface IAuthFormProps {
  title: string;
  submit: (credentials: ICredentials) => PromiseLike<{ data?: IProfile }>;
  error?: Parameters<typeof getErrorMessage>[0];
  isLoading: boolean;
  loginRules: Rule[];
  passwordRules: Rule[];
  passwordAutoComplete: 'current-password' | 'new-password';
  passwordHint?: string;
  children: ReactNode;
}

export const AuthForm = ({
  title,
  submit,
  error,
  isLoading,
  loginRules,
  passwordRules,
  passwordAutoComplete,
  passwordHint,
  children,
}: IAuthFormProps) => {
  const router = useRouter();
  const [ isDone, setDone ] = useState(false);

  const handleFinish = async (credentials: ICredentials) => {
    const { data } = await submit(credentials);

    if (!data) return;

    // the button stays busy until the next page opens
    setDone(true);
    router.push('/');
  };

  return (
    <main className={styles.page}>
      <p className={styles.logo}>Cardfile</p>
      <section className={styles.card}>
        <h1 className={styles.title}>{title}</h1>
        <Form
          className={styles.form}
          layout="vertical"
          requiredMark={false}
          validateTrigger="onSubmit"
          onFinish={handleFinish}
        >
          <Form.Item name="login" label="Login" rules={loginRules}>
            <Input autoComplete="username" autoCapitalize="none" maxLength={20} />
          </Form.Item>
          <Form.Item name="password" label="Password" rules={passwordRules} extra={passwordHint}>
            <Input.Password autoComplete={passwordAutoComplete} maxLength={128} />
          </Form.Item>
          {error && <Alert className={styles.error} type="error" title={getErrorMessage(error)} />}
          <Button type="primary" htmlType="submit" block loading={isLoading || isDone}>
            {title}
          </Button>
        </Form>
      </section>
      <p className={styles.hint}>{children}</p>
    </main>
  );
};
