import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';

import { Card, CardSchema } from './card.schema.js';
import { CardsController } from './cards.controller.js';
import { CardsService } from './cards.service.js';

@Module({
  imports: [ MongooseModule.forFeature([ { name: Card.name, schema: CardSchema } ]) ],
  controllers: [ CardsController ],
  providers: [ CardsService ],
  exports: [ MongooseModule ],
})
export class CardsModule {}
