import { ExperiencesService } from './experiences.service';
import { CreateExperienceDto } from './dto/create-experience.dto';
import { UpdateExperienceDto } from './dto/update-experience.dto';
export declare class ExperiencesController {
    private readonly experiencesService;
    constructor(experiencesService: ExperiencesService);
    create(createExperienceDto: CreateExperienceDto): Promise<import("./schemas/experience.schema").Experience>;
    findAll(category?: string, minPrice?: number, maxPrice?: number, rating?: number, limit?: number, page?: number): Promise<import("./schemas/experience.schema").Experience[]>;
    findOne(id: string): Promise<import("./schemas/experience.schema").Experience>;
    update(id: string, updateExperienceDto: UpdateExperienceDto): Promise<import("./schemas/experience.schema").Experience>;
    remove(id: string): Promise<void>;
    getAvailableSlots(id: string, date: string): Promise<import("mongoose").FlattenMaps<{
        startTime: string;
        endTime: string;
        availableSeats: number;
        price: number;
    }>[]>;
    addReview(id: string, review: any): Promise<import("mongoose").Document<unknown, {}, import("./schemas/experience.schema").ExperienceDocument, {}, {}> & import("./schemas/experience.schema").Experience & import("mongoose").Document<unknown, any, any, Record<string, any>, {}> & Required<{
        _id: unknown;
    }> & {
        __v: number;
    }>;
}
