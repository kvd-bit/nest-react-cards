import type { Metadata } from 'next';
import { forbidden } from 'next/navigation';

import { UsersTable } from '@/components/UsersTable/UsersTable';
import { createServerStore, requireUser } from '@/lib/server';
import { api } from '@/store/api';
import { Role } from '@/store/types';

import styles from './page.module.css';

export const metadata: Metadata = { title: 'Users' };

export default async function Page({ searchParams }: PageProps<'/admin/users'>) {
  const { role } = await requireUser();

  if (role !== Role.Admin) forbidden();

  const { page } = await searchParams;
  const pageNumber = Math.max(Number.parseInt(String(page)) || 1, 1);
  const store = await createServerStore();
  const users = await store.dispatch(api.endpoints.getUsers.initiate(pageNumber)).unwrap();

  return (
    <main className={styles.page}>
      <h1 className={styles.title}>Users</h1>
      <UsersTable users={users} page={pageNumber} />
    </main>
  );
}
