"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.PromoCodesService = void 0;
const common_1 = require("@nestjs/common");
const mongoose_1 = require("@nestjs/mongoose");
const mongoose_2 = require("mongoose");
const promo_code_schema_1 = require("./schemas/promo-code.schema");
let PromoCodesService = class PromoCodesService {
    promoCodeModel;
    constructor(promoCodeModel) {
        this.promoCodeModel = promoCodeModel;
    }
    async create(createPromoCodeDto) {
        const existingCode = await this.promoCodeModel.findOne({
            code: createPromoCodeDto.code.toUpperCase(),
        });
        if (existingCode) {
            throw new common_1.BadRequestException('Promo code already exists');
        }
        const createdPromoCode = new this.promoCodeModel({
            ...createPromoCodeDto,
            code: createPromoCodeDto.code.toUpperCase(),
            isActive: createPromoCodeDto.isActive ?? true,
        });
        return createdPromoCode.save();
    }
    async findAll(activeOnly = false) {
        const query = {};
        if (activeOnly) {
            query.isActive = true;
            query.startDate = { $lte: new Date() };
            query.endDate = { $gte: new Date() };
        }
        return this.promoCodeModel.find(query).sort({ createdAt: -1 }).exec();
    }
    async findOne(id) {
        const promoCode = await this.promoCodeModel.findById(id).exec();
        if (!promoCode) {
            throw new common_1.NotFoundException(`Promo code with ID ${id} not found`);
        }
        return promoCode;
    }
    async update(id, updatePromoCodeDto) {
        const existingPromoCode = await this.promoCodeModel
            .findByIdAndUpdate(id, updatePromoCodeDto, { new: true })
            .exec();
        if (!existingPromoCode) {
            throw new common_1.NotFoundException(`Promo code with ID ${id} not found`);
        }
        return existingPromoCode;
    }
    async remove(id) {
        const result = await this.promoCodeModel.deleteOne({ _id: id }).exec();
        if (result.deletedCount === 0) {
            throw new common_1.NotFoundException(`Promo code with ID ${id} not found`);
        }
    }
    async validatePromoCode(validateDto) {
        const now = new Date();
        const promoCode = await this.promoCodeModel.findOne({
            code: validateDto.code.toUpperCase(),
            isActive: true,
            startDate: { $lte: now },
            endDate: { $gte: now },
        });
        if (!promoCode) {
            throw new common_1.BadRequestException('Invalid or expired promo code');
        }
        if (promoCode.usageLimit > 0 && promoCode.usageCount >= promoCode.usageLimit) {
            throw new common_1.BadRequestException('Promo code has reached its usage limit');
        }
        if (validateDto.userId && promoCode.usedBy.includes(validateDto.userId)) {
            throw new common_1.BadRequestException('You have already used this promo code');
        }
        if (promoCode.isFirstTimeUserOnly && !validateDto.userId) {
            throw new common_1.BadRequestException('This promo code is for registered users only');
        }
        if (validateDto.orderAmount && validateDto.orderAmount < promoCode.minOrderAmount) {
            throw new common_1.BadRequestException(`Minimum order amount of ${promoCode.minOrderAmount} is required for this promo code`);
        }
        if (validateDto.experienceId &&
            promoCode.applicableExperiences.length > 0 &&
            !promoCode.applicableExperiences.includes(validateDto.experienceId)) {
            throw new common_1.BadRequestException('This promo code is not applicable to the selected experience');
        }
        let discountAmount = 0;
        if (validateDto.orderAmount) {
            if (promoCode.type === promo_code_schema_1.PromoCodeType.PERCENTAGE) {
                discountAmount = (validateDto.orderAmount * promoCode.value) / 100;
                if (promoCode.maxDiscountAmount && discountAmount > promoCode.maxDiscountAmount) {
                    discountAmount = promoCode.maxDiscountAmount;
                }
            }
            else {
                discountAmount = Math.min(promoCode.value, validateDto.orderAmount);
            }
        }
        return {
            isValid: true,
            code: promoCode.code,
            type: promoCode.type,
            value: promoCode.value,
            discountAmount,
            description: promoCode.description,
        };
    }
    async applyPromoCode(userId, code) {
        const promoCode = await this.promoCodeModel.findOneAndUpdate({
            code: code.toUpperCase(),
            isActive: true,
            startDate: { $lte: new Date() },
            endDate: { $gte: new Date() },
            $or: [
                { usageLimit: 0 },
                { usageLimit: { $gt: 0 }, $expr: { $lt: ['$usageCount', '$usageLimit'] } },
            ],
        }, {
            $inc: { usageCount: 1 },
            $addToSet: { usedBy: userId },
        }, { new: true });
        if (!promoCode) {
            throw new common_1.BadRequestException('Invalid or expired promo code');
        }
        return promoCode;
    }
};
exports.PromoCodesService = PromoCodesService;
exports.PromoCodesService = PromoCodesService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, mongoose_1.InjectModel)(promo_code_schema_1.PromoCode.name)),
    __metadata("design:paramtypes", [mongoose_2.Model])
], PromoCodesService);
//# sourceMappingURL=promo-codes.service.js.map