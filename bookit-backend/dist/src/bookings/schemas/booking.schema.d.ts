import { Document, Schema as MongooseSchema } from 'mongoose';
export type BookingDocument = Booking & Document;
declare class Attendee {
    name: string;
    email: string;
    phone: string;
}
declare class PaymentDetails {
    amount: number;
    currency: string;
    status: string;
    transactionId?: string;
    paymentMethod?: string;
    paidAt?: Date;
}
export declare class Booking {
    experienceId: string;
    experienceTitle: string;
    userId: string;
    date: string;
    slot: {
        startTime: string;
        endTime: string;
        price: number;
    };
    attendees: Attendee[];
    payment: PaymentDetails;
    promoCode?: string;
    discountAmount?: number;
    status: 'pending' | 'confirmed' | 'cancelled' | 'completed';
    cancellationReason?: string;
    specialRequests?: string;
}
export declare const BookingSchema: MongooseSchema<Booking, import("mongoose").Model<Booking, any, any, any, Document<unknown, any, Booking, any, {}> & Booking & {
    _id: import("mongoose").Types.ObjectId;
} & {
    __v: number;
}, any>, {}, {}, {}, {}, import("mongoose").DefaultSchemaOptions, Booking, Document<unknown, {}, import("mongoose").FlatRecord<Booking>, {}, import("mongoose").ResolveSchemaOptions<import("mongoose").DefaultSchemaOptions>> & import("mongoose").FlatRecord<Booking> & {
    _id: import("mongoose").Types.ObjectId;
} & {
    __v: number;
}>;
export {};
