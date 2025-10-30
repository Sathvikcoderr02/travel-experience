import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Schema as MongooseSchema } from 'mongoose';

export type BookingDocument = Booking & Document;

class Attendee {
  @Prop({ required: true })
  name: string;

  @Prop({ required: true })
  email: string;

  @Prop({ required: true })
  phone: string;
}

class PaymentDetails {
  @Prop({ required: true })
  amount: number;

  @Prop({ required: true })
  currency: string;

  @Prop({ required: true })
  status: string; // e.g., 'pending', 'completed', 'failed', 'refunded'

  @Prop()
  transactionId?: string;

  @Prop()
  paymentMethod?: string;

  @Prop()
  paidAt?: Date;
}

@Schema({ timestamps: true })
export class Booking {
  @Prop({ type: MongooseSchema.Types.ObjectId, ref: 'Experience', required: true })
  experienceId: string;

  @Prop({ required: true })
  experienceTitle: string;

  @Prop({ type: MongooseSchema.Types.ObjectId, required: true })
  userId: string;

  @Prop({ required: true })
  date: string;

  @Prop({ type: Object, required: true })
  slot: {
    startTime: string;
    endTime: string;
    price: number;
  };

  @Prop({ type: [Attendee], required: true })
  attendees: Attendee[];

  @Prop({ type: PaymentDetails, required: true })
  payment: PaymentDetails;

  @Prop({ type: String })
  promoCode?: string;

  @Prop({ type: Number })
  discountAmount?: number;

  @Prop({ required: true, default: 'pending' })
  status: 'pending' | 'confirmed' | 'cancelled' | 'completed';

  @Prop()
  cancellationReason?: string;

  @Prop()
  specialRequests?: string;
}

export const BookingSchema = SchemaFactory.createForClass(Booking);
