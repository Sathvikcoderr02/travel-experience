import { Request } from 'express';
import { Types } from 'mongoose';
import { BookingsService } from './bookings.service';
import { CreateBookingDto } from './dto/create-booking.dto';
import { UpdateBookingDto } from './dto/update-booking.dto';
import { User } from '../users/schemas/user.schema';
interface AuthenticatedRequest extends Request {
    user: User & {
        _id: Types.ObjectId;
    };
}
interface AuthenticatedRequest extends Request {
    user: User & {
        _id: Types.ObjectId;
    };
}
export declare class BookingsController {
    private readonly bookingsService;
    constructor(bookingsService: BookingsService);
    create(req: AuthenticatedRequest, createBookingDto: CreateBookingDto): Promise<any>;
    findAll(req: AuthenticatedRequest): Promise<any>;
    getAnalytics(req: AuthenticatedRequest): Promise<any>;
    findOne(req: AuthenticatedRequest, id: string): Promise<any>;
    update(req: AuthenticatedRequest, id: string, updateBookingDto: UpdateBookingDto): Promise<any>;
    cancel(req: AuthenticatedRequest, id: string, reason: string): Promise<any>;
}
export {};
