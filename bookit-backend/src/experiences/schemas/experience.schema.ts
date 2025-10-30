import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Schema as MongooseSchema } from 'mongoose';

export type ExperienceDocument = Experience & Document;

class Slot {
  @Prop({ required: true })
  startTime: string;

  @Prop({ required: true })
  endTime: string;

  @Prop({ required: true, default: 0 })
  availableSeats: number;

  @Prop({ required: true })
  price: number;
}

class Review {
  @Prop({ required: true })
  userId: string;

  @Prop({ required: true })
  userName: string;

  @Prop({ required: true, min: 1, max: 5 })
  rating: number;

  @Prop({ required: true })
  comment: string;

  @Prop({ default: Date.now })
  createdAt: Date;
}

@Schema({ timestamps: true })
export class Experience {
  @Prop({ required: true })
  title: string;

  @Prop({ required: true })
  description: string;

  @Prop({ type: [String], required: true })
  images: string[];

  @Prop({ type: [String], required: true })
  highlights: string[];

  @Prop({ type: [String], required: true })
  included: string[];

  @Prop({ type: [String], required: true })
  toBring: string[];

  @Prop({ type: MongooseSchema.Types.Mixed, required: true })
  location: {
    address: string;
    city: string;
    country: string;
    coordinates: {
      lat: number;
      lng: number;
    };
  };

  @Prop({ type: [String], required: true })
  availableDates: string[];

  @Prop({ type: [Slot], required: true })
  slots: Slot[];

  @Prop({ type: Number, required: true, min: 0, max: 5 })
  rating: number;

  @Prop({ type: [Review], default: [] })
  reviews: Review[];

  @Prop({ required: true })
  duration: number; // in minutes

  @Prop({ required: true })
  category: string;

  @Prop({ default: true })
  isActive: boolean;
}

export const ExperienceSchema = SchemaFactory.createForClass(Experience);
