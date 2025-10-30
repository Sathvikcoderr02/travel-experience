export declare class ExperienceDto {
    title: string;
    description: string;
    location: string;
    price: number;
    duration: number;
    maxGroupSize: number;
    images: string[];
    category: string;
    highlights?: string[];
    included?: string[];
    requirements?: string[];
    hostId?: string;
}
export declare class CreateExperienceDto extends ExperienceDto {
}
export declare class UpdateExperienceDto extends ExperienceDto {
    id: string;
}
export declare class ExperienceAvailabilityDto {
    date: string;
    availableSlots: string[];
}
export declare class ExperienceResponseDto extends ExperienceDto {
    _id: string;
    rating: number;
    reviewCount: number;
    createdAt: string;
    updatedAt: string;
    isActive: boolean;
}
