import { Model } from 'mongoose';
import { Booking, BookingDocument } from './schemas/booking.schema';
import { CreateBookingDto } from './dto/create-booking.dto';
import { UpdateBookingDto } from './dto/update-booking.dto';
import { ExperiencesService } from '../experiences/experiences.service';
export declare class BookingsService {
    private bookingModel;
    private readonly experiencesService;
    constructor(bookingModel: Model<BookingDocument>, experiencesService: ExperiencesService);
    create(createBookingDto: CreateBookingDto): Promise<Booking>;
    findAll(userId: string): Promise<Booking[]>;
    findOne(id: string, userId: string): Promise<Booking>;
    update(id: string, userId: string, updateBookingDto: UpdateBookingDto): Promise<Booking>;
    cancelBooking(id: string, userId: string, reason: string): Promise<Booking>;
    getBookingAnalytics(userId: string): Promise<any>;
}
