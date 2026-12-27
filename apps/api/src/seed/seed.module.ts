import { Module } from '@nestjs/common';

import { CardsModule } from '../cards/cards.module.js';
import { UsersModule } from '../users/users.module.js';
import { SeedService } from './seed.service.js';

@Module({
  imports: [ UsersModule, CardsModule ],
  providers: [ SeedService ],
})
export class SeedModule {}
