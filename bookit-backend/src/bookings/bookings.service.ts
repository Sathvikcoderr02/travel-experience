import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Booking, BookingDocument } from './schemas/booking.schema';
import { CreateBookingDto } from './dto/create-booking.dto';
import { UpdateBookingDto } from './dto/update-booking.dto';
import { ExperiencesService } from '../experiences/experiences.service';

@Injectable()
export class BookingsService {
  constructor(
    @InjectModel(Booking.name) private bookingModel: Model<BookingDocument>,
    private readonly experiencesService: ExperiencesService,
  ) {}

  async create(createBookingDto: CreateBookingDto): Promise<Booking> {
    // Check if the experience exists and the slot is available
    const experience = await this.experiencesService.findOne(createBookingDto.experienceId);
    
    // Check if the selected date is available
    if (!experience.availableDates.includes(createBookingDto.date)) {
      throw new BadRequestException('Selected date is not available for booking');
    }

    // Check if the selected slot is available
    const isSlotAvailable = experience.slots.some(
      (slot) =>
        slot.startTime === createBookingDto.slot.startTime &&
        slot.endTime === createBookingDto.slot.endTime &&
        slot.availableSeats >= createBookingDto.attendees.length,
    );

    if (!isSlotAvailable) {
      throw new BadRequestException('Selected slot is not available');
    }

    // Create the booking
    const createdBooking = new this.bookingModel({
      ...createBookingDto,
      status: createBookingDto.status || 'pending',
    });

    // In a real application, you would also update the available seats here
    // and handle the payment processing

    return createdBooking.save();
  }

  async findAll(userId: string): Promise<Booking[]> {
    return this.bookingModel.find({ userId }).sort({ createdAt: -1 }).exec();
  }

  async findOne(id: string, userId: string): Promise<Booking> {
    const booking = await this.bookingModel.findOne({ _id: id, userId }).exec();
    if (!booking) {
      throw new NotFoundException(`Booking with ID ${id} not found`);
    }
    return booking;
  }

  async update(
    id: string,
    userId: string,
    updateBookingDto: UpdateBookingDto,
  ): Promise<Booking> {
    const existingBooking = await this.bookingModel
      .findOneAndUpdate(
        { _id: id, userId },
        { $set: updateBookingDto },
        { new: true },
      )
      .exec();

    if (!existingBooking) {
      throw new NotFoundException(`Booking with ID ${id} not found`);
    }

    return existingBooking;
  }

  async cancelBooking(id: string, userId: string, reason: string): Promise<Booking> {
    const booking = await this.bookingModel.findOne({ _id: id, userId }).exec();
    
    if (!booking) {
      throw new NotFoundException(`Booking with ID ${id} not found`);
    }

    // Check if the booking can be cancelled
    const bookingDate = new Date(booking.date);
    const now = new Date();
    const hoursUntilBooking = (bookingDate.getTime() - now.getTime()) / (1000 * 60 * 60);

    // Allow cancellation up to 24 hours before the booking
    if (hoursUntilBooking < 24) {
      throw new BadRequestException('Bookings can only be cancelled at least 24 hours in advance');
    }

    // Update the booking status
    booking.status = 'cancelled';
    booking.cancellationReason = reason;
    
    // In a real application, you would also process any refunds here
    
    return booking.save();
  }

  async getBookingAnalytics(userId: string) {
    const stats = await this.bookingModel.aggregate([
      {
        $match: { userId },
      },
      {
        $group: {
          _id: null,
          totalBookings: { $sum: 1 },
          totalSpent: { $sum: '$payment.amount' },
          upcomingBookings: {
            $sum: {
              $cond: [
                { $eq: ['$status', 'confirmed'] },
                1,
                0,
              ],
            },
          },
        },
      },
    ]);

    return stats[0] || {
      totalBookings: 0,
      totalSpent: 0,
      upcomingBookings: 0,
    };
  }
}
