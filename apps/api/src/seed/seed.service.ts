import { Injectable, type OnApplicationBootstrap } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';

import { Card } from '../cards/card.schema.js';
import { isProduction } from '../config.js';
import { UsersService } from '../users/users.service.js';
import { demoCards, demoUsers } from './seed.data.js';

// 9 hours
const CARD_INTERVAL = 9 * 60 * 60 * 1000;

@Injectable()
export class SeedService implements OnApplicationBootstrap {
  constructor(
    private readonly users: UsersService,
    @InjectModel(Card.name) private readonly cards: Model<Card>,
  ) {}

  async onApplicationBootstrap() {
    if (isProduction) return;

    for (const { login, password, role, cards } of demoUsers) {
      if (await this.users.findByLogin(login)) continue;

      const user = await this.users.create(login, password, role);

      await this.cards.insertMany(
        demoCards.slice(-cards).map((card, index) => {
          const createdAt = new Date(Date.now() - (cards - index) * CARD_INTERVAL);
          // cards are sorted by _id, so it has to match the creation date
          const seconds = Math.floor(createdAt.getTime() / 1000);
          const _id = new Types.ObjectId(Types.ObjectId.generate(seconds));

          return { ...card, _id, createdAt, owner: user._id };
        }),
      );
    }
  }
}
