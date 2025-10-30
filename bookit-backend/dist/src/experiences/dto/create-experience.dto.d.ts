declare class LocationDto {
    address: string;
    city: string;
    country: string;
    coordinates: {
        lat: number;
        lng: number;
    };
}
declare class SlotDto {
    startTime: string;
    endTime: string;
    availableSeats: number;
    price: number;
}
export declare class CreateExperienceDto {
    title: string;
    description: string;
    images: string[];
    highlights: string[];
    included: string[];
    toBring: string[];
    location: LocationDto;
    availableDates: string[];
    slots: SlotDto[];
    rating?: number;
    duration: number;
    category: string;
    isActive?: boolean;
}
export {};
