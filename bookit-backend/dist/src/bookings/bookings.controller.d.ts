import { BookingsService } from './bookings.service';
import { CreateBookingDto } from './dto/create-booking.dto';
import { UpdateBookingDto } from './dto/update-booking.dto';
export declare class BookingsController {
    private readonly bookingsService;
    constructor(bookingsService: BookingsService);
    create(req: any, createBookingDto: CreateBookingDto): Promise<import("./schemas/booking.schema").Booking>;
    findAll(req: any): Promise<import("./schemas/booking.schema").Booking[]>;
    findOne(req: any, id: string): Promise<import("./schemas/booking.schema").Booking>;
    update(req: any, id: string, updateBookingDto: UpdateBookingDto): Promise<import("./schemas/booking.schema").Booking>;
    cancel(req: any, id: string, reason: string): Promise<import("./schemas/booking.schema").Booking>;
    getAnalytics(req: any): Promise<any>;
}
