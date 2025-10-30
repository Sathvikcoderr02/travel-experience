import { IsString, IsNumber, IsOptional } from 'class-validator';

export class ValidatePromoDto {
  @IsString()
  code: string;

  @IsNumber()
  amount: number;

  @IsOptional()
  @IsString()
  experienceId?: string;

  @IsOptional()
  @IsString()
  userId?: string;
}
