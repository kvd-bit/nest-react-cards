import {
  type CanActivate,
  type ExecutionContext,
  ForbiddenException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { JwtService } from '@nestjs/jwt';

import type { Role } from '../users/user.schema.js';
import { UsersService } from '../users/users.service.js';
import { type IAuthRequest, IS_PUBLIC, REQUIRED_ROLE } from './auth.decorators.js';
import { SESSION_COOKIE } from './session-cookie.js';

@Injectable()
export class AuthGuard implements CanActivate {
  constructor(
    private readonly reflector: Reflector,
    private readonly jwt: JwtService,
    private readonly users: UsersService,
  ) {}

  async canActivate(context: ExecutionContext) {
    const targets = [ context.getHandler(), context.getClass() ];

    if (this.reflector.getAllAndOverride<boolean>(IS_PUBLIC, targets)) return true;

    const request = context.switchToHttp().getRequest<IAuthRequest>();

    request.user = await this.getUser(request.cookies[SESSION_COOKIE]);

    const role = this.reflector.getAllAndOverride<Role>(REQUIRED_ROLE, targets);

    if (role && request.user.role !== role) throw new ForbiddenException();

    return true;
  }

  // the role is read from the database so that changes apply to active sessions
  private async getUser(token: string) {
    const payload = await this.jwt.verifyAsync<{ sub: string }>(token).catch(() => null);
    const user = payload && (await this.users.findById(payload.sub));

    if (!user) throw new UnauthorizedException();

    return user;
  }
}
