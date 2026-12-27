import { useDispatch } from 'react-redux';

import type { IAppDispatch } from './store';

export const useAppDispatch = useDispatch.withTypes<IAppDispatch>();
