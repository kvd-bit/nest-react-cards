import { Body, Controller, HttpCode, Post, UseGuards } from '@nestjs/common';
import { ThrottlerGuard } from '@nestjs/throttler';

import { CurrentUser } from '../auth/auth.decorators.js';
import type { IUserDocument } from '../users/user.schema.js';
import { AskDto } from './assistant.dto.js';
import { AssistantService } from './assistant.service.js';

@Controller('assistant')
export class AssistantController {
  constructor(private readonly assistant: AssistantService) {}

  @UseGuards(ThrottlerGuard)
  @Post()
  @HttpCode(200)
  async ask(@CurrentUser() user: IUserDocument, @Body() { question }: AskDto) {
    return { answer: await this.assistant.ask(question, user.role) };
  }
}
