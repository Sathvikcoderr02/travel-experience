import { Controller, Post, Body, UsePipes, ValidationPipe } from '@nestjs/common';
import { PromoCodesService } from './promo-codes.service';
import { ValidatePromoDto } from './dto/validate-promo.dto';

@Controller('promo')
export class PromoValidateController {
  constructor(private readonly promoCodesService: PromoCodesService) {}

  @Post('validate')
  @UsePipes(new ValidationPipe({ transform: true }))
  async validate(@Body() validatePromoDto: ValidatePromoDto) {
    return this.promoCodesService.validatePromoCode(validatePromoDto);
  }
}
