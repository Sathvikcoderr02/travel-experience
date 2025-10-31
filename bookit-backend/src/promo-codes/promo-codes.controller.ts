import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  Put,
  Delete,
  Query,
  UseGuards,
  Request,
  UsePipes,
  ValidationPipe,
} from '@nestjs/common';
import { PromoCodesService } from './promo-codes.service';
import { CreatePromoCodeDto } from './dto/create-promo-code.dto';
import { UpdatePromoCodeDto } from './dto/update-promo-code.dto';
import { ValidatePromoCodeDto } from './dto/validate-promo-code.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { UserRole } from '../users/schemas/user.schema';

@Controller('promo-codes')
export class PromoCodesController {
  constructor(private readonly promoCodesService: PromoCodesService) {}

  @Post()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN, UserRole.USER)
  @UsePipes(new ValidationPipe({ transform: true }))
  create(
    @Request() req: { user?: { sub?: string; userId?: string } },
    @Body() createPromoCodeDto: CreatePromoCodeDto,
  ) {
    // Add the user ID who created the promo code
    // The user ID is available in req.user.sub from the JWT payload
    if (req.user?.sub) {
      createPromoCodeDto.createdBy = req.user.sub;
    } else if (req.user?.userId) {
      // Fallback to userId if sub is not available
      createPromoCodeDto.createdBy = req.user.userId;
    }
    return this.promoCodesService.create(createPromoCodeDto);
  }

  @Get()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN)
  findAll(@Query('activeOnly') activeOnly: string) {
    return this.promoCodesService.findAll(activeOnly === 'true');
  }

  @Get(':id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN)
  findOne(@Param('id') id: string) {
    return this.promoCodesService.findOne(id);
  }

  @Put(':id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN)
  update(
    @Param('id') id: string,
    @Body() updatePromoCodeDto: UpdatePromoCodeDto,
  ) {
    return this.promoCodesService.update(id, updatePromoCodeDto);
  }

  @Delete(':id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN)
  remove(@Param('id') id: string) {
    return this.promoCodesService.remove(id);
  }

  @Post('validate')
  @UsePipes(new ValidationPipe({ transform: true }))
  validate(@Body() validateDto: ValidatePromoCodeDto) {
    return this.promoCodesService.validatePromoCode(validateDto);
  }

  @Post('apply')
  @UseGuards(JwtAuthGuard)
  async apply(
    @Request() req,
    @Body('code') code: string,
    @Body('experienceId') experienceId?: string,
    @Body('orderAmount') orderAmount?: number,
  ) {
    const userId = req.user.userId;
    const validateDto: ValidatePromoCodeDto = {
      code,
      userId,
      experienceId,
      orderAmount,
    };

    // First validate the promo code
    const validation = await this.promoCodesService.validatePromoCode(validateDto);

    // If valid, apply the promo code
    if (validation.isValid) {
      await this.promoCodesService.applyPromoCode(userId, code);
    }

    return validation;
  }
}
