import { Body, Controller, Get, HttpCode, Post, Res, UseGuards } from '@nestjs/common';
import { ThrottlerGuard } from '@nestjs/throttler';
import type { Response } from 'express';

import type { IUserDocument } from '../users/user.schema.js';
import { CurrentUser, Public } from './auth.decorators.js';
import { LoginDto, RegisterDto } from './auth.dto.js';
import { AuthService } from './auth.service.js';
import { SESSION_COOKIE, SESSION_TTL, sessionCookieOptions } from './session-cookie.js';

const toProfile = ({ id, login, role }: IUserDocument) => ({ id, login, role });

@Controller('auth')
export class AuthController {
  constructor(private readonly auth: AuthService) {}

  @Public()
  @UseGuards(ThrottlerGuard)
  @Post('register')
  async register(@Body() dto: RegisterDto, @Res({ passthrough: true }) response: Response) {
    return this.startSession(await this.auth.register(dto), response);
  }

  @Public()
  @UseGuards(ThrottlerGuard)
  @Post('login')
  @HttpCode(200)
  async login(@Body() dto: LoginDto, @Res({ passthrough: true }) response: Response) {
    return this.startSession(await this.auth.login(dto), response);
  }

  @Public()
  @Post('logout')
  @HttpCode(204)
  logout(@Res({ passthrough: true }) response: Response) {
    response.clearCookie(SESSION_COOKIE, sessionCookieOptions);
  }

  @Get('me')
  me(@CurrentUser() user: IUserDocument) {
    return toProfile(user);
  }

  private async startSession(user: IUserDocument, response: Response) {
    const token = await this.auth.createToken(user);

    response.cookie(SESSION_COOKIE, token, { ...sessionCookieOptions, maxAge: SESSION_TTL });

    return toProfile(user);
  }
}
