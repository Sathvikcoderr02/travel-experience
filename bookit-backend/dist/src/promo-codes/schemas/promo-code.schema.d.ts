import { Document, Schema as MongooseSchema } from 'mongoose';
export type PromoCodeDocument = PromoCode & Document;
export declare enum PromoCodeType {
    PERCENTAGE = "percentage",
    FIXED_AMOUNT = "fixed_amount"
}
export declare class PromoCode {
    code: string;
    type: PromoCodeType;
    value: number;
    description: string;
    minOrderAmount: number;
    maxDiscountAmount?: number;
    startDate: Date;
    endDate: Date;
    isActive: boolean;
    usageLimit: number;
    usageCount: number;
    usedBy: string[];
    applicableExperiences: string[];
    isFirstTimeUserOnly: boolean;
}
export declare const PromoCodeSchema: MongooseSchema<PromoCode, import("mongoose").Model<PromoCode, any, any, any, Document<unknown, any, PromoCode, any, {}> & PromoCode & {
    _id: import("mongoose").Types.ObjectId;
} & {
    __v: number;
}, any>, {}, {}, {}, {}, import("mongoose").DefaultSchemaOptions, PromoCode, Document<unknown, {}, import("mongoose").FlatRecord<PromoCode>, {}, import("mongoose").ResolveSchemaOptions<import("mongoose").DefaultSchemaOptions>> & import("mongoose").FlatRecord<PromoCode> & {
    _id: import("mongoose").Types.ObjectId;
} & {
    __v: number;
}>;
