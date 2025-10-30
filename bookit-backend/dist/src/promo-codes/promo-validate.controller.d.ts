import { PromoCodesService } from './promo-codes.service';
import { ValidatePromoDto } from './dto/validate-promo.dto';
export declare class PromoValidateController {
    private readonly promoCodesService;
    constructor(promoCodesService: PromoCodesService);
    validate(validatePromoDto: ValidatePromoDto): Promise<{
        isValid: boolean;
        code: string;
        type: import("./schemas/promo-code.schema").PromoCodeType;
        value: number;
        discountAmount: number;
        description: string;
    }>;
}
