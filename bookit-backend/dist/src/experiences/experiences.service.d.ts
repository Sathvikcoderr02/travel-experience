import { Model } from 'mongoose';
import { Experience, ExperienceDocument } from './schemas/experience.schema';
import { CreateExperienceDto } from './dto/create-experience.dto';
import { UpdateExperienceDto } from './dto/update-experience.dto';
export declare class ExperiencesService {
    private experienceModel;
    constructor(experienceModel: Model<ExperienceDocument>);
    create(createExperienceDto: CreateExperienceDto): Promise<Experience>;
    findAll(query?: any): Promise<Experience[]>;
    findOne(id: string): Promise<Experience>;
    update(id: string, updateExperienceDto: UpdateExperienceDto): Promise<Experience>;
    remove(id: string): Promise<void>;
    getAvailableSlots(experienceId: string, date: string): Promise<import("mongoose").FlattenMaps<{
        startTime: string;
        endTime: string;
        availableSeats: number;
        price: number;
    }>[]>;
    addReview(experienceId: string, review: any): Promise<import("mongoose").Document<unknown, {}, ExperienceDocument, {}, {}> & Experience & import("mongoose").Document<unknown, any, any, Record<string, any>, {}> & Required<{
        _id: unknown;
    }> & {
        __v: number;
    }>;
}
