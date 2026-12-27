import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, type QueryFilter, Types } from 'mongoose';

import { Card } from './card.schema.js';
import type { CreateCardDto, FindCardsDto, UpdateCardDto } from './cards.dto.js';

const PAGE_SIZE = 24;

const escapeRegExp = (value: string) => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

const toCard = ({ _id, title, text, favorite, createdAt }: Card & { _id: Types.ObjectId }) => ({
  id: _id.toString(),
  title,
  text,
  favorite,
  createdAt,
});

@Injectable()
export class CardsService {
  constructor(@InjectModel(Card.name) private readonly cards: Model<Card>) {}

  async find(owner: string, { search, favorite, cursor }: FindCardsDto) {
    const filter: QueryFilter<Card> = { owner };

    if (favorite) filter.favorite = true;

    if (search) {
      const match = { $regex: escapeRegExp(search), $options: 'i' };

      filter.$or = [ { title: match }, { text: match } ];
    }

    const [ cards, total ] = await Promise.all([
      this.cards
        .find(cursor ? { ...filter, _id: { $lt: cursor } } : filter)
        .sort({ _id: -1 })
        .limit(PAGE_SIZE + 1)
        .lean(),
      this.cards.countDocuments(filter),
    ]);
    const items = cards.slice(0, PAGE_SIZE).map(toCard);

    return { items, total, nextCursor: cards.length > PAGE_SIZE ? items[PAGE_SIZE - 1].id : null };
  }

  async create(owner: string, dto: CreateCardDto) {
    return toCard(await this.cards.create({ ...dto, owner }));
  }

  async update(owner: string, id: string, dto: UpdateCardDto) {
    const card = await this.cards
      .findOneAndUpdate({ _id: id, owner }, dto, { returnDocument: 'after' })
      .lean();

    if (!card) throw new NotFoundException('Card not found');

    return toCard(card);
  }

  async remove(owner: string, id: string) {
    const { deletedCount } = await this.cards.deleteOne({ _id: id, owner });

    if (!deletedCount) throw new NotFoundException('Card not found');
  }
}
