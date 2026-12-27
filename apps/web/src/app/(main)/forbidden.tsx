import { Result } from 'antd';

export default function Forbidden() {
  return <Result status="403" title="403" subTitle="You have no access to this page" />;
}
