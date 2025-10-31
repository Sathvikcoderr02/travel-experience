import { PromoCodesService } from './promo-codes.service';
import { CreatePromoCodeDto } from './dto/create-promo-code.dto';
import { UpdatePromoCodeDto } from './dto/update-promo-code.dto';
import { ValidatePromoCodeDto } from './dto/validate-promo-code.dto';
export declare class PromoCodesController {
    private readonly promoCodesService;
    constructor(promoCodesService: PromoCodesService);
    create(req: {
        user?: {
            sub?: string;
            userId?: string;
        };
    }, createPromoCodeDto: CreatePromoCodeDto): Promise<import("./schemas/promo-code.schema").PromoCode>;
    findAll(activeOnly: string): Promise<import("./schemas/promo-code.schema").PromoCode[]>;
    findOne(id: string): Promise<import("./schemas/promo-code.schema").PromoCode>;
    update(id: string, updatePromoCodeDto: UpdatePromoCodeDto): Promise<import("./schemas/promo-code.schema").PromoCode>;
    remove(id: string): Promise<void>;
    validate(validateDto: ValidatePromoCodeDto): Promise<{
        isValid: boolean;
        code: string;
        type: import("./schemas/promo-code.schema").PromoCodeType;
        value: number;
        discountAmount: number;
        description: string;
    }>;
    apply(req: any, code: string, experienceId?: string, orderAmount?: number): Promise<{
        isValid: boolean;
        code: string;
        type: import("./schemas/promo-code.schema").PromoCodeType;
        value: number;
        discountAmount: number;
        description: string;
    }>;
}
