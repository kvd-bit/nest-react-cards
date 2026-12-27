import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import type { HydratedDocument } from 'mongoose';

export enum Role {
  User = 'user',
  Admin = 'admin',
}

@Schema({ timestamps: { createdAt: true, updatedAt: false } })
export class User {
  @Prop({ required: true, unique: true })
  login: string;

  @Prop({ required: true, select: false })
  passwordHash: string;

  @Prop({ type: String, enum: Role })
  role: Role;

  createdAt: Date;
}

export type IUserDocument = HydratedDocument<User>;
export const UserSchema = SchemaFactory.createForClass(User);
