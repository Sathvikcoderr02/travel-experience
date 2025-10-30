import { Type } from 'class-transformer';
import { IsArray, IsDateString, IsNotEmpty, IsNumber, IsOptional, IsString, ValidateNested, IsEmail, IsPhoneNumber, IsIn } from 'class-validator';

class AttendeeDto {
  @IsString()
  @IsNotEmpty()
  name: string;

  @IsEmail()
  email: string;

  @IsString()
  @IsNotEmpty()
  @IsPhoneNumber()
  phone: string;
}

class PaymentDetailsDto {
  @IsNumber()
  @IsNotEmpty()
  amount: number;

  @IsString()
  @IsNotEmpty()
  currency: string;

  @IsString()
  @IsIn(['pending', 'completed', 'failed', 'refunded'])
  status: string;

  @IsString()
  @IsOptional()
  transactionId?: string;

  @IsString()
  @IsOptional()
  paymentMethod?: string;
}

export class CreateBookingDto {
  @IsString()
  @IsNotEmpty()
  experienceId: string;

  @IsString()
  @IsNotEmpty()
  experienceTitle: string;

  @IsString()
  @IsNotEmpty()
  userId: string;

  @IsDateString()
  @IsNotEmpty()
  date: string;

  @IsNotEmpty()
  slot: {
    startTime: string;
    endTime: string;
    price: number;
  };

  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => AttendeeDto)
  attendees: AttendeeDto[];

  @ValidateNested()
  @Type(() => PaymentDetailsDto)
  payment: PaymentDetailsDto;

  @IsString()
  @IsOptional()
  promoCode?: string;

  @IsNumber()
  @IsOptional()
  discountAmount?: number;

  @IsString()
  @IsIn(['pending', 'confirmed', 'cancelled', 'completed'])
  @IsOptional()
  status?: 'pending' | 'confirmed' | 'cancelled' | 'completed';

  @IsString()
  @IsOptional()
  specialRequests?: string;
}
