import { PromoCodeType } from '../schemas/promo-code.schema';
export declare class CreatePromoCodeDto {
    code: string;
    type: PromoCodeType;
    value: number;
    description: string;
    minOrderAmount: number;
    maxDiscountAmount?: number;
    startDate: string;
    endDate: string;
    isActive?: boolean;
    usageLimit?: number;
    applicableExperiences?: string[];
    isFirstTimeUserOnly?: boolean;
    createdBy?: string;
}
