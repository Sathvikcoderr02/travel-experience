import { IsArray, IsBoolean, IsNotEmpty, IsNumber, IsOptional, IsString, Min, Max, ValidateNested, IsDateString } from 'class-validator';
import { Type } from 'class-transformer';

class LocationDto {
  @IsString()
  @IsNotEmpty()
  address: string;

  @IsString()
  @IsNotEmpty()
  city: string;

  @IsString()
  @IsNotEmpty()
  country: string;

  @IsNotEmpty()
  coordinates: {
    lat: number;
    lng: number;
  };
}

class SlotDto {
  @IsString()
  @IsNotEmpty()
  startTime: string;

  @IsString()
  @IsNotEmpty()
  endTime: string;

  @IsNumber()
  @Min(0)
  availableSeats: number;

  @IsNumber()
  @Min(0)
  price: number;
}

export class CreateExperienceDto {
  @IsString()
  @IsNotEmpty()
  title: string;

  @IsString()
  @IsNotEmpty()
  description: string;

  @IsArray()
  @IsString({ each: true })
  @IsNotEmpty({ each: true })
  images: string[];

  @IsArray()
  @IsString({ each: true })
  @IsNotEmpty({ each: true })
  highlights: string[];

  @IsArray()
  @IsString({ each: true })
  @IsNotEmpty({ each: true })
  included: string[];

  @IsArray()
  @IsString({ each: true })
  @IsNotEmpty({ each: true })
  toBring: string[];

  @ValidateNested()
  @Type(() => LocationDto)
  location: LocationDto;

  @IsArray()
  @IsDateString({}, { each: true })
  availableDates: string[];

  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => SlotDto)
  slots: SlotDto[];

  @IsNumber()
  @Min(1)
  @Max(5)
  @IsOptional()
  rating?: number;

  @IsNumber()
  @Min(1)
  duration: number;

  @IsString()
  @IsNotEmpty()
  category: string;

  @IsBoolean()
  @IsOptional()
  isActive?: boolean;
}
