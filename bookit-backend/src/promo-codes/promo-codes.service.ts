import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { PromoCode, PromoCodeDocument, PromoCodeType } from './schemas/promo-code.schema';
import { CreatePromoCodeDto } from './dto/create-promo-code.dto';
import { UpdatePromoCodeDto } from './dto/update-promo-code.dto';
import { ValidatePromoCodeDto } from './dto/validate-promo-code.dto';

@Injectable()
export class PromoCodesService {
  constructor(
    @InjectModel(PromoCode.name) private promoCodeModel: Model<PromoCodeDocument>,
  ) {}

  async create(createPromoCodeDto: CreatePromoCodeDto): Promise<PromoCode> {
    // Check if promo code already exists
    const existingCode = await this.promoCodeModel.findOne({
      code: createPromoCodeDto.code.toUpperCase(),
    });

    if (existingCode) {
      throw new BadRequestException('Promo code already exists');
    }

    const createdPromoCode = new this.promoCodeModel({
      ...createPromoCodeDto,
      code: createPromoCodeDto.code.toUpperCase(),
      isActive: createPromoCodeDto.isActive ?? true,
    });

    return createdPromoCode.save();
  }

  async findAll(activeOnly = false): Promise<PromoCode[]> {
    const query: any = {};
    
    if (activeOnly) {
      query.isActive = true;
      query.startDate = { $lte: new Date() };
      query.endDate = { $gte: new Date() };
    }
    
    return this.promoCodeModel.find(query).sort({ createdAt: -1 }).exec();
  }

  async findOne(id: string): Promise<PromoCode> {
    const promoCode = await this.promoCodeModel.findById(id).exec();
    
    if (!promoCode) {
      throw new NotFoundException(`Promo code with ID ${id} not found`);
    }
    
    return promoCode;
  }

  async update(
    id: string,
    updatePromoCodeDto: UpdatePromoCodeDto,
  ): Promise<PromoCode> {
    const existingPromoCode = await this.promoCodeModel
      .findByIdAndUpdate(id, updatePromoCodeDto, { new: true })
      .exec();
    
    if (!existingPromoCode) {
      throw new NotFoundException(`Promo code with ID ${id} not found`);
    }
    
    return existingPromoCode;
  }

  async remove(id: string): Promise<void> {
    const result = await this.promoCodeModel.deleteOne({ _id: id }).exec();
    
    if (result.deletedCount === 0) {
      throw new NotFoundException(`Promo code with ID ${id} not found`);
    }
  }

  async validatePromoCode(validateDto: ValidatePromoCodeDto) {
    const now = new Date();
    const promoCode = await this.promoCodeModel.findOne({
      code: validateDto.code.toUpperCase(),
      isActive: true,
      startDate: { $lte: now },
      endDate: { $gte: now },
    });

    if (!promoCode) {
      throw new BadRequestException('Invalid or expired promo code');
    }

    // Check usage limit
    if (promoCode.usageLimit > 0 && promoCode.usageCount >= promoCode.usageLimit) {
      throw new BadRequestException('Promo code has reached its usage limit');
    }

    // Check if user has already used this code
    if (validateDto.userId && promoCode.usedBy.includes(validateDto.userId)) {
      throw new BadRequestException('You have already used this promo code');
    }

    // Check if it's for first-time users only
    if (promoCode.isFirstTimeUserOnly && !validateDto.userId) {
      throw new BadRequestException('This promo code is for registered users only');
    }

    // Check minimum order amount
    if (validateDto.orderAmount && validateDto.orderAmount < promoCode.minOrderAmount) {
      throw new BadRequestException(
        `Minimum order amount of ${promoCode.minOrderAmount} is required for this promo code`,
      );
    }

    // Check if promo code is applicable to the experience
    if (
      validateDto.experienceId &&
      promoCode.applicableExperiences.length > 0 &&
      !promoCode.applicableExperiences.includes(validateDto.experienceId)
    ) {
      throw new BadRequestException('This promo code is not applicable to the selected experience');
    }

    // Calculate discount amount
    let discountAmount = 0;
    
    if (validateDto.orderAmount) {
      if (promoCode.type === PromoCodeType.PERCENTAGE) {
        discountAmount = (validateDto.orderAmount * promoCode.value) / 100;
        
        // Apply max discount if set
        if (promoCode.maxDiscountAmount && discountAmount > promoCode.maxDiscountAmount) {
          discountAmount = promoCode.maxDiscountAmount;
        }
      } else {
        // Fixed amount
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

  async applyPromoCode(userId: string, code: string) {
    const promoCode = await this.promoCodeModel.findOneAndUpdate(
      {
        code: code.toUpperCase(),
        isActive: true,
        startDate: { $lte: new Date() },
        endDate: { $gte: new Date() },
        $or: [
          { usageLimit: 0 },
          { usageLimit: { $gt: 0 }, $expr: { $lt: ['$usageCount', '$usageLimit'] } },
        ],
      },
      {
        $inc: { usageCount: 1 },
        $addToSet: { usedBy: userId },
      },
      { new: true },
    );

    if (!promoCode) {
      throw new BadRequestException('Invalid or expired promo code');
    }

    return promoCode;
  }
}
