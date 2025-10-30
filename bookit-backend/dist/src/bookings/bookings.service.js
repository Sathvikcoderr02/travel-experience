"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.BookingsService = void 0;
const common_1 = require("@nestjs/common");
const mongoose_1 = require("@nestjs/mongoose");
const mongoose_2 = require("mongoose");
const booking_schema_1 = require("./schemas/booking.schema");
const experiences_service_1 = require("../experiences/experiences.service");
let BookingsService = class BookingsService {
    bookingModel;
    experiencesService;
    constructor(bookingModel, experiencesService) {
        this.bookingModel = bookingModel;
        this.experiencesService = experiencesService;
    }
    async create(createBookingDto) {
        const experience = await this.experiencesService.findOne(createBookingDto.experienceId);
        if (!experience.availableDates.includes(createBookingDto.date)) {
            throw new common_1.BadRequestException('Selected date is not available for booking');
        }
        const isSlotAvailable = experience.slots.some((slot) => slot.startTime === createBookingDto.slot.startTime &&
            slot.endTime === createBookingDto.slot.endTime &&
            slot.availableSeats >= createBookingDto.attendees.length);
        if (!isSlotAvailable) {
            throw new common_1.BadRequestException('Selected slot is not available');
        }
        const createdBooking = new this.bookingModel({
            ...createBookingDto,
            status: createBookingDto.status || 'pending',
        });
        return createdBooking.save();
    }
    async findAll(userId) {
        return this.bookingModel.find({ userId }).sort({ createdAt: -1 }).exec();
    }
    async findOne(id, userId) {
        const booking = await this.bookingModel.findOne({ _id: id, userId }).exec();
        if (!booking) {
            throw new common_1.NotFoundException(`Booking with ID ${id} not found`);
        }
        return booking;
    }
    async update(id, userId, updateBookingDto) {
        const existingBooking = await this.bookingModel
            .findOneAndUpdate({ _id: id, userId }, { $set: updateBookingDto }, { new: true })
            .exec();
        if (!existingBooking) {
            throw new common_1.NotFoundException(`Booking with ID ${id} not found`);
        }
        return existingBooking;
    }
    async cancelBooking(id, userId, reason) {
        const booking = await this.bookingModel.findOne({ _id: id, userId }).exec();
        if (!booking) {
            throw new common_1.NotFoundException(`Booking with ID ${id} not found`);
        }
        const bookingDate = new Date(booking.date);
        const now = new Date();
        const hoursUntilBooking = (bookingDate.getTime() - now.getTime()) / (1000 * 60 * 60);
        if (hoursUntilBooking < 24) {
            throw new common_1.BadRequestException('Bookings can only be cancelled at least 24 hours in advance');
        }
        booking.status = 'cancelled';
        booking.cancellationReason = reason;
        return booking.save();
    }
    async getBookingAnalytics(userId) {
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
};
exports.BookingsService = BookingsService;
exports.BookingsService = BookingsService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, mongoose_1.InjectModel)(booking_schema_1.Booking.name)),
    __metadata("design:paramtypes", [mongoose_2.Model,
        experiences_service_1.ExperiencesService])
], BookingsService);
//# sourceMappingURL=bookings.service.js.map