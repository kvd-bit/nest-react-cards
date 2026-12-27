import { PartialType, PickType } from '@nestjs/mapped-types';
import { Transform } from 'class-transformer';
import {
  IsBoolean,
  IsMongoId,
  IsNotEmpty,
  IsOptional,
  IsString,
  MaxLength,
} from 'class-validator';

const Trim = () => Transform(({ value }) => (typeof value === 'string' ? value.trim() : value));

class CardDto {
  @Trim()
  @IsString()
  @IsNotEmpty()
  @MaxLength(120)
  title: string;

  @Trim()
  @IsString()
  @MaxLength(2000)
  text: string;

  @IsBoolean()
  favorite: boolean;
}

export class CreateCardDto extends PickType(CardDto, [ 'title', 'text' ]) {}

export class UpdateCardDto extends PartialType(CardDto, { skipNullProperties: false }) {}

export class FindCardsDto {
  @IsOptional()
  @Trim()
  @IsString()
  @MaxLength(100)
  search?: string;

  @IsOptional()
  @Transform(({ value }) => value === 'true')
  favorite?: boolean;

  @IsOptional()
  @IsMongoId()
  cursor?: string;
}
