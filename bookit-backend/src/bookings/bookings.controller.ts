import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  Put,
  Delete,
  UseGuards,
  Request,
  Query,
  UsePipes,
  ValidationPipe,
} from '@nestjs/common';
import { BookingsService } from './bookings.service';
import { CreateBookingDto } from './dto/create-booking.dto';
import { UpdateBookingDto } from './dto/update-booking.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { UserRole } from '../users/schemas/user.schema';

@Controller('bookings')
@UseGuards(JwtAuthGuard, RolesGuard)
export class BookingsController {
  constructor(private readonly bookingsService: BookingsService) {}

  @Post()
  @Roles(UserRole.USER, UserRole.ADMIN)
  @UsePipes(new ValidationPipe({ transform: true }))
  create(@Request() req, @Body() createBookingDto: CreateBookingDto) {
    // In a real app, you'd get the user ID from the JWT token
    const userId = req.user.userId;
    return this.bookingsService.create({
      ...createBookingDto,
      userId,
    });
  }

  @Get()
  @Roles(UserRole.USER, UserRole.ADMIN)
  findAll(@Request() req) {
    const userId = req.user.userId;
    return this.bookingsService.findAll(userId);
  }

  @Get(':id')
  @Roles(UserRole.USER, UserRole.ADMIN)
  findOne(@Request() req, @Param('id') id: string) {
    const userId = req.user.userId;
    return this.bookingsService.findOne(id, userId);
  }

  @Put(':id')
  @Roles(UserRole.USER, UserRole.ADMIN)
  update(
    @Request() req,
    @Param('id') id: string,
    @Body() updateBookingDto: UpdateBookingDto,
  ) {
    const userId = req.user.userId;
    return this.bookingsService.update(id, userId, updateBookingDto);
  }

  @Post(':id/cancel')
  @Roles(UserRole.USER, UserRole.ADMIN)
  cancel(
    @Request() req,
    @Param('id') id: string,
    @Body('reason') reason: string,
  ) {
    const userId = req.user.userId;
    return this.bookingsService.cancelBooking(id, userId, reason);
  }

  @Get('analytics/overview')
  @Roles(UserRole.USER, UserRole.ADMIN)
  getAnalytics(@Request() req) {
    const userId = req.user.userId;
    return this.bookingsService.getBookingAnalytics(userId);
  }
}
