import { Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as argon2 from 'argon2';

import type { IUserDocument } from '../users/user.schema.js';
import { UsersService } from '../users/users.service.js';
import type { LoginDto, RegisterDto } from './auth.dto.js';

@Injectable()
export class AuthService {
  constructor(
    private readonly users: UsersService,
    private readonly jwt: JwtService,
  ) {}

  register({ login, password }: RegisterDto) {
    return this.users.create(login, password);
  }

  async login({ login, password }: LoginDto) {
    const user = await this.users.findByLogin(login);

    if (!user || !(await argon2.verify(user.passwordHash, password))) {
      throw new UnauthorizedException('Wrong login or password');
    }

    return user;
  }

  createToken(user: IUserDocument) {
    return this.jwt.signAsync({ sub: user.id });
  }
}
