import { Transform } from 'class-transformer';
import {
  IsArray,
  IsBoolean,
  IsDateString,
  IsEnum,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
  Min,
} from 'class-validator';
import { PromoCodeType } from '../schemas/promo-code.schema';

export class CreatePromoCodeDto {
  @IsString()
  @IsNotEmpty()
  @Transform(({ value }: { value: string }) => value.toUpperCase())
  code: string;

  @IsEnum(PromoCodeType)
  @IsNotEmpty()
  type: PromoCodeType;

  @IsNumber()
  @Min(0)
  value: number;

  @IsString()
  @IsNotEmpty()
  description: string;

  @IsNumber()
  @Min(0)
  minOrderAmount: number;

  @IsNumber()
  @Min(0)
  @IsOptional()
  maxDiscountAmount?: number;

  @IsDateString()
  @IsNotEmpty()
  startDate: string;

  @IsDateString()
  @IsNotEmpty()
  endDate: string;

  @IsBoolean()
  @IsOptional()
  isActive?: boolean;

  @IsNumber()
  @Min(0)
  @IsOptional()
  usageLimit?: number;

  @IsArray()
  @IsString({ each: true })
  @IsOptional()
  applicableExperiences?: string[];

  @IsBoolean()
  @IsOptional()
  isFirstTimeUserOnly?: boolean;

  @IsString()
  @IsOptional()
  createdBy?: string;
}
