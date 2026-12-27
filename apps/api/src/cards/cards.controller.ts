import { Body, Controller, Delete, Get, HttpCode, Param, Patch, Post, Query } from '@nestjs/common';
import { IsObjectIdPipe } from '@nestjs/mongoose';

import { CurrentUser } from '../auth/auth.decorators.js';
import type { IUserDocument } from '../users/user.schema.js';
import { CreateCardDto, FindCardsDto, UpdateCardDto } from './cards.dto.js';
import { CardsService } from './cards.service.js';

@Controller('cards')
export class CardsController {
  constructor(private readonly cards: CardsService) {}

  @Get()
  find(@CurrentUser() user: IUserDocument, @Query() query: FindCardsDto) {
    return this.cards.find(user.id, query);
  }

  @Post()
  create(@CurrentUser() user: IUserDocument, @Body() dto: CreateCardDto) {
    return this.cards.create(user.id, dto);
  }

  @Patch(':id')
  update(
    @CurrentUser() user: IUserDocument,
    @Param('id', IsObjectIdPipe) id: string,
    @Body() dto: UpdateCardDto,
  ) {
    return this.cards.update(user.id, id, dto);
  }

  @Delete(':id')
  @HttpCode(204)
  remove(@CurrentUser() user: IUserDocument, @Param('id', IsObjectIdPipe) id: string) {
    return this.cards.remove(user.id, id);
  }
}
