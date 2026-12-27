import { Controller, Get, ParseIntPipe, Query } from '@nestjs/common';

import { Roles } from '../auth/auth.decorators.js';
import { Role } from './user.schema.js';
import { UsersService } from './users.service.js';

@Controller('users')
@Roles(Role.Admin)
export class UsersController {
  constructor(private readonly users: UsersService) {}

  @Get()
  findPage(@Query('page', new ParseIntPipe({ optional: true })) page = 1) {
    return this.users.findPage(Math.max(page, 1));
  }
}
