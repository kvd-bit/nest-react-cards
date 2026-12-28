import { Module } from '@nestjs/common';
import { APP_GUARD } from '@nestjs/core';
import { JwtModule } from '@nestjs/jwt';
import { MongooseModule } from '@nestjs/mongoose';
import { ThrottlerModule } from '@nestjs/throttler';

import { AssistantModule } from './assistant/assistant.module.js';
import { AuthGuard } from './auth/auth.guard.js';
import { AuthModule } from './auth/auth.module.js';
import { SESSION_TTL } from './auth/session-cookie.js';
import { CardsModule } from './cards/cards.module.js';
import { config } from './config.js';
import { SeedModule } from './seed/seed.module.js';
import { UsersModule } from './users/users.module.js';

@Module({
  imports: [
    MongooseModule.forRoot(config.mongoUri),
    JwtModule.register({
      global: true,
      secret: config.jwtSecret,
      signOptions: { expiresIn: SESSION_TTL / 1000 },
    }),
    ThrottlerModule.forRoot([ { ttl: 60_000, limit: config.authRateLimit } ]),
    AuthModule,
    UsersModule,
    CardsModule,
    AssistantModule,
    SeedModule,
  ],
  providers: [ { provide: APP_GUARD, useClass: AuthGuard } ],
})
export class AppModule {}
