import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Schema as MongooseSchema } from 'mongoose';

export type PromoCodeDocument = PromoCode & Document;

export enum PromoCodeType {
  PERCENTAGE = 'percentage',
  FIXED_AMOUNT = 'fixed_amount',
}

@Schema({ timestamps: true })
export class PromoCode {
  @Prop({ required: true, unique: true, uppercase: true })
  code: string;

  @Prop({ required: true, enum: PromoCodeType })
  type: PromoCodeType;

  @Prop({ required: true })
  value: number;

  @Prop({ required: true })
  description: string;

  @Prop({ required: true })
  minOrderAmount: number;

  @Prop()
  maxDiscountAmount?: number;

  @Prop({ required: true })
  startDate: Date;

  @Prop({ required: true })
  endDate: Date;

  @Prop({ default: true })
  isActive: boolean;

  @Prop({ default: 0 })
  usageLimit: number;

  @Prop({ default: 0 })
  usageCount: number;

  @Prop({ type: [MongooseSchema.Types.ObjectId], default: [] })
  usedBy: string[];

  @Prop({ type: [MongooseSchema.Types.ObjectId], default: [] })
  applicableExperiences: string[];

  @Prop({ default: false })
  isFirstTimeUserOnly: boolean;
}

export const PromoCodeSchema = SchemaFactory.createForClass(PromoCode);
