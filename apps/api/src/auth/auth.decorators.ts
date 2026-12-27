import { createParamDecorator, type ExecutionContext, SetMetadata } from '@nestjs/common';
import type { Request } from 'express';

import type { IUserDocument, Role } from '../users/user.schema.js';

export type IAuthRequest = Request & { user: IUserDocument };

export const IS_PUBLIC = 'isPublic';
export const Public = () => SetMetadata(IS_PUBLIC, true);

export const REQUIRED_ROLE = 'requiredRole';
export const Roles = (role: Role) => SetMetadata(REQUIRED_ROLE, role);

export const CurrentUser = createParamDecorator(
  (data: unknown, context: ExecutionContext) => context.switchToHttp().getRequest<IAuthRequest>().user,
);
