import { IsString, IsNumber, IsArray, IsDateString, IsOptional, IsBoolean, IsMongoId } from 'class-validator';

export class ExperienceDto {
  @IsString()
  title: string;

  @IsString()
  description: string;

  @IsString()
  location: string;

  @IsNumber()
  price: number;

  @IsNumber()
  duration: number; // in hours

  @IsNumber()
  maxGroupSize: number;

  @IsArray()
  images: string[];

  @IsString()
  category: string;

  @IsArray()
  @IsOptional()
  highlights?: string[];

  @IsArray()
  @IsOptional()
  included?: string[];

  @IsArray()
  @IsOptional()
  requirements?: string[];

  @IsString()
  @IsOptional()
  hostId?: string;
}

export class CreateExperienceDto extends ExperienceDto {}

export class UpdateExperienceDto extends ExperienceDto {
  @IsMongoId()
  id: string;
}

export class ExperienceAvailabilityDto {
  @IsDateString()
  date: string;

  @IsArray()
  availableSlots: string[]; // e.g., ["09:00", "11:00", "14:00"]
}

export class ExperienceResponseDto extends ExperienceDto {
  @IsMongoId()
  _id: string;

  @IsNumber()
  rating: number;

  @IsNumber()
  reviewCount: number;

  @IsDateString()
  createdAt: string;

  @IsDateString()
  updatedAt: string;

  @IsBoolean()
  isActive: boolean;
}
