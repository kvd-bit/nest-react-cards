import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { SchemaTypes, type Types } from 'mongoose';

@Schema({ timestamps: { createdAt: true, updatedAt: false } })
export class Card {
  @Prop({ type: SchemaTypes.ObjectId, required: true })
  owner: Types.ObjectId;

  @Prop({ required: true })
  title: string;

  @Prop()
  text: string;

  @Prop({ default: false })
  favorite: boolean;

  createdAt: Date;
}

export const CardSchema = SchemaFactory.createForClass(Card);
CardSchema.index({ owner: 1, _id: -1 });
CardSchema.index({ owner: 1, favorite: 1, _id: -1 });
