import { ConflictException, Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import * as argon2 from 'argon2';
import { Model, mongo } from 'mongoose';

import { Role, User } from './user.schema.js';

const PAGE_SIZE = 20;
const DUPLICATE_KEY = 11000;

@Injectable()
export class UsersService {
  constructor(@InjectModel(User.name) private readonly users: Model<User>) {}

  findById(id: string) {
    return this.users.findById(id);
  }

  findByLogin(login: string) {
    return this.users.findOne({ login }).select('+passwordHash');
  }

  async create(login: string, password: string, role = Role.User) {
    try {
      return await this.users.create({ login, passwordHash: await argon2.hash(password), role });
    } catch (error) {
      if (error instanceof mongo.MongoServerError && error.code === DUPLICATE_KEY) {
        throw new ConflictException('This login is already taken');
      }

      throw error;
    }
  }

  async findPage(page: number) {
    const [ items, total ] = await Promise.all([
      this.users.aggregate([
        { $sort: { _id: 1 } },
        { $skip: (page - 1) * PAGE_SIZE },
        { $limit: PAGE_SIZE },
        { $lookup: { from: 'cards', localField: '_id', foreignField: 'owner', as: 'cards' } },
        {
          $project: {
            _id: 0,
            id: { $toString: '$_id' },
            login: 1,
            role: 1,
            createdAt: 1,
            cardsCount: { $size: '$cards' },
          },
        },
      ]),
      this.users.countDocuments(),
    ]);

    return { items, total, pageSize: PAGE_SIZE };
  }
}
