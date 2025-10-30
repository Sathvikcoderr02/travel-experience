import { Model } from 'mongoose';
import { PromoCode, PromoCodeDocument, PromoCodeType } from './schemas/promo-code.schema';
import { CreatePromoCodeDto } from './dto/create-promo-code.dto';
import { UpdatePromoCodeDto } from './dto/update-promo-code.dto';
import { ValidatePromoCodeDto } from './dto/validate-promo-code.dto';
export declare class PromoCodesService {
    private promoCodeModel;
    constructor(promoCodeModel: Model<PromoCodeDocument>);
    create(createPromoCodeDto: CreatePromoCodeDto): Promise<PromoCode>;
    findAll(activeOnly?: boolean): Promise<PromoCode[]>;
    findOne(id: string): Promise<PromoCode>;
    update(id: string, updatePromoCodeDto: UpdatePromoCodeDto): Promise<PromoCode>;
    remove(id: string): Promise<void>;
    validatePromoCode(validateDto: ValidatePromoCodeDto): Promise<{
        isValid: boolean;
        code: string;
        type: PromoCodeType;
        value: number;
        discountAmount: number;
        description: string;
    }>;
    applyPromoCode(userId: string, code: string): Promise<import("mongoose").Document<unknown, {}, PromoCodeDocument, {}, {}> & PromoCode & import("mongoose").Document<unknown, any, any, Record<string, any>, {}> & Required<{
        _id: unknown;
    }> & {
        __v: number;
    }>;
}
