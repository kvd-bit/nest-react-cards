'use client';

import { Table, type TableProps, Tag } from 'antd';
import { useRouter } from 'next/navigation';

import { formatDate } from '@/lib/formatDate';
import { type IUserRow, type IUsersPage, Role } from '@/store/types';

const columns: TableProps<IUserRow>['columns'] = [
  { title: 'Login', dataIndex: 'login' },
  {
    title: 'Role',
    dataIndex: 'role',
    render: (role: Role) => (
      <Tag color={role === Role.Admin ? 'red' : undefined}>{role}</Tag>
    ),
  },
  { title: 'Cards', dataIndex: 'cardsCount', align: 'right' },
  { title: 'Registered', dataIndex: 'createdAt', render: formatDate },
];

interface IUsersTableProps {
  users: IUsersPage;
  page: number;
}

export const UsersTable = ({ users, page }: IUsersTableProps) => {
  const router = useRouter();

  return (
    <Table
      rowKey="id"
      columns={columns}
      dataSource={users.items}
      scroll={{ x: 'max-content' }}
      pagination={{
        current: page,
        total: users.total,
        pageSize: users.pageSize,
        showSizeChanger: false,
        hideOnSinglePage: true,
        onChange: (nextPage) => router.push(`?page=${nextPage}`),
      }}
    />
  );
};
