'use client';

import { App, Button } from 'antd';
import cn from 'classnames';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useState } from 'react';

import { getErrorMessage } from '@/lib/errors';
import { type IProfile, Role } from '@/store/types';

import LogoutIcon from '@/icons/logout.svg';

import styles from './Header.module.css';

const adminLinks = [
  { href: '/', label: 'Cards' },
  { href: '/admin/users', label: 'Users' },
];

export const Header = ({ user }: { user: IProfile }) => {
  const pathname = usePathname();
  const { message } = App.useApp();
  const [ isLoading, setLoading ] = useState(false);
  const isAdmin = user.role === Role.Admin;

  const handleLogout = async () => {
    setLoading(true);
    const response = await fetch('/api/auth/logout', { method: 'POST' }).catch(() => null);

    if (!response?.ok) {
      setLoading(false);
      message.error(getErrorMessage({}));

      return;
    }

    // the server redirects to the login page
    window.location.reload();
  };

  return (
    <header className={cn(styles.header, { [styles.admin]: isAdmin })}>
      <Link href="/" className={styles.logo}>
        Cardfile
      </Link>
      {isAdmin && (
        <nav className={styles.nav}>
          {adminLinks.map(({ href, label }) => (
            <Link
              key={href}
              href={href}
              className={cn(styles.link, { [styles.active]: pathname === href })}
              aria-current={pathname === href ? 'page' : undefined}
            >
              {label}
            </Link>
          ))}
        </nav>
      )}
      <span className={styles.user}>{user.login}</span>
      <Button
        type="text"
        icon={<LogoutIcon />}
        aria-label="Log out"
        loading={isLoading}
        onClick={handleLogout}
      >
        <span className={styles.logoutText}>Log out</span>
      </Button>
      <div className={styles.progress} />
    </header>
  );
};
