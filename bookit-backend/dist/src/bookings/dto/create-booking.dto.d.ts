declare class AttendeeDto {
    name: string;
    email: string;
    phone: string;
}
declare class PaymentDetailsDto {
    amount: number;
    currency: string;
    status: string;
    transactionId?: string;
    paymentMethod?: string;
}
export declare class CreateBookingDto {
    experienceId: string;
    experienceTitle: string;
    userId: string;
    date: string;
    slot: {
        startTime: string;
        endTime: string;
        price: number;
    };
    attendees: AttendeeDto[];
    payment: PaymentDetailsDto;
    promoCode?: string;
    discountAmount?: number;
    status?: 'pending' | 'confirmed' | 'cancelled' | 'completed';
    specialRequests?: string;
}
export {};
