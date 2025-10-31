import { Request } from 'express';
import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  Put,
  UseGuards,
  UsePipes,
  ValidationPipe,
  Req,
  BadRequestException,
  NotFoundException,
} from '@nestjs/common';
import { Types } from 'mongoose';

import { BookingsService } from './bookings.service';
import { CreateBookingDto } from './dto/create-booking.dto';
import { UpdateBookingDto } from './dto/update-booking.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { UserRole } from '../users/schemas/user.schema';
import { User } from '../users/schemas/user.schema';

interface AuthenticatedRequest extends Request {
  user: User & { _id: Types.ObjectId };
}

interface AuthenticatedRequest extends Request {
  user: User & { _id: Types.ObjectId };
}

@Controller('bookings')
@UseGuards(JwtAuthGuard, RolesGuard)
export class BookingsController {
  constructor(private readonly bookingsService: BookingsService) {}

  // ✅ Create Booking
  @Post()
  @Roles(UserRole.USER, UserRole.ADMIN)
  @UsePipes(new ValidationPipe({ transform: true }))
  async create(
    @Req() req: AuthenticatedRequest,
    @Body() createBookingDto: CreateBookingDto,
  ): Promise<any> {
    if (!req.user?._id) {
      throw new BadRequestException('Invalid user data');
    }

    const userId = req.user._id.toString();
    return await this.bookingsService.create({
      ...createBookingDto,
      userId,
    });
  }

  // ✅ Fetch All Bookings
  @Get()
  @Roles(UserRole.USER, UserRole.ADMIN)
  async findAll(@Req() req: AuthenticatedRequest): Promise<any> {
    if (!req.user?._id) {
      throw new BadRequestException('Invalid user data');
    }
    const userId = req.user._id.toString();
    return await this.bookingsService.findAll(userId);
  }

  // ✅ Analytics route should come BEFORE dynamic :id routes
  @Get('analytics/overview')
  @Roles(UserRole.USER, UserRole.ADMIN)
  async getAnalytics(@Req() req: AuthenticatedRequest): Promise<any> {
    if (!req.user?._id) {
      throw new BadRequestException('Invalid user data');
    }
    const userId = req.user._id.toString();
    return await this.bookingsService.getBookingAnalytics(userId);
  }

  // ✅ Fetch One Booking
  @Get(':id')
  @Roles(UserRole.USER, UserRole.ADMIN)
  async findOne(
    @Req() req: AuthenticatedRequest,
    @Param('id') id: string,
  ): Promise<any> {
    if (!req.user?._id) {
      throw new BadRequestException('Invalid user data');
    }

    const userId = req.user._id.toString();
    const booking = await this.bookingsService.findOne(id, userId);

    if (!booking) {
      throw new NotFoundException('Booking not found');
    }

    return booking;
  }

  // ✅ Update Booking
  @Put(':id')
  @Roles(UserRole.USER, UserRole.ADMIN)
  async update(
    @Req() req: AuthenticatedRequest,
    @Param('id') id: string,
    @Body() updateBookingDto: UpdateBookingDto,
  ): Promise<any> {
    if (!req.user?._id) {
      throw new BadRequestException('Invalid user data');
    }

    const userId = req.user._id.toString();
    const updated = await this.bookingsService.update(id, userId, updateBookingDto);

    if (!updated) {
      throw new NotFoundException('Booking not found or update failed');
    }

    return updated;
  }

  // ✅ Cancel Booking
  @Post(':id/cancel')
  @Roles(UserRole.USER, UserRole.ADMIN)
  async cancel(
    @Req() req: AuthenticatedRequest,
    @Param('id') id: string,
    @Body('reason') reason: string,
  ): Promise<any> {
    if (!req.user?._id) {
      throw new BadRequestException('Invalid user data');
    }

    const userId = req.user._id.toString();
    const cancelled = await this.bookingsService.cancelBooking(id, userId, reason);

    if (!cancelled) {
      throw new NotFoundException('Booking not found or cancellation failed');
    }

    return cancelled;
  }
}
