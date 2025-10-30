import { Document, Schema as MongooseSchema } from 'mongoose';
export type ExperienceDocument = Experience & Document;
declare class Slot {
    startTime: string;
    endTime: string;
    availableSeats: number;
    price: number;
}
declare class Review {
    userId: string;
    userName: string;
    rating: number;
    comment: string;
    createdAt: Date;
}
export declare class Experience {
    title: string;
    description: string;
    images: string[];
    highlights: string[];
    included: string[];
    toBring: string[];
    location: {
        address: string;
        city: string;
        country: string;
        coordinates: {
            lat: number;
            lng: number;
        };
    };
    availableDates: string[];
    slots: Slot[];
    rating: number;
    reviews: Review[];
    duration: number;
    category: string;
    isActive: boolean;
}
export declare const ExperienceSchema: MongooseSchema<Experience, import("mongoose").Model<Experience, any, any, any, Document<unknown, any, Experience, any, {}> & Experience & {
    _id: import("mongoose").Types.ObjectId;
} & {
    __v: number;
}, any>, {}, {}, {}, {}, import("mongoose").DefaultSchemaOptions, Experience, Document<unknown, {}, import("mongoose").FlatRecord<Experience>, {}, import("mongoose").ResolveSchemaOptions<import("mongoose").DefaultSchemaOptions>> & import("mongoose").FlatRecord<Experience> & {
    _id: import("mongoose").Types.ObjectId;
} & {
    __v: number;
}>;
export {};
