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
exports.ExperiencesService = void 0;
const common_1 = require("@nestjs/common");
const mongoose_1 = require("@nestjs/mongoose");
const mongoose_2 = require("mongoose");
const experience_schema_1 = require("./schemas/experience.schema");
let ExperiencesService = class ExperiencesService {
    experienceModel;
    constructor(experienceModel) {
        this.experienceModel = experienceModel;
    }
    async create(createExperienceDto) {
        const createdExperience = new this.experienceModel({
            ...createExperienceDto,
            rating: createExperienceDto.rating || 0,
            isActive: createExperienceDto.isActive ?? true,
        });
        return createdExperience.save();
    }
    async findAll(query = {}) {
        const { category, minPrice, maxPrice, rating, limit = 10, page = 1 } = query;
        const filter = { isActive: true };
        if (category) {
            filter.category = category;
        }
        if (minPrice || maxPrice) {
            filter['slots.price'] = {};
            if (minPrice)
                filter['slots.price'].$gte = Number(minPrice);
            if (maxPrice)
                filter['slots.price'].$lte = Number(maxPrice);
        }
        if (rating) {
            filter.rating = { $gte: Number(rating) };
        }
        const skip = (page - 1) * limit;
        return this.experienceModel
            .find(filter)
            .skip(skip)
            .limit(Number(limit))
            .lean()
            .exec();
    }
    async findOne(id) {
        const experience = await this.experienceModel.findById(id).lean().exec();
        if (!experience) {
            throw new common_1.NotFoundException(`Experience with ID ${id} not found`);
        }
        return experience;
    }
    async update(id, updateExperienceDto) {
        const existingExperience = await this.experienceModel
            .findByIdAndUpdate(id, updateExperienceDto, { new: true })
            .exec();
        if (!existingExperience) {
            throw new common_1.NotFoundException(`Experience with ID ${id} not found`);
        }
        return existingExperience;
    }
    async remove(id) {
        const result = await this.experienceModel.deleteOne({ _id: id }).exec();
        if (result.deletedCount === 0) {
            throw new common_1.NotFoundException(`Experience with ID ${id} not found`);
        }
    }
    async getAvailableSlots(experienceId, date) {
        const experience = await this.experienceModel
            .findById(experienceId, { slots: 1, availableDates: 1 })
            .lean()
            .exec();
        if (!experience) {
            throw new common_1.NotFoundException(`Experience with ID ${experienceId} not found`);
        }
        if (!experience.availableDates.includes(date)) {
            return [];
        }
        return experience.slots.filter(slot => slot.availableSeats > 0);
    }
    async addReview(experienceId, review) {
        const experience = await this.experienceModel.findById(experienceId);
        if (!experience) {
            throw new common_1.NotFoundException(`Experience with ID ${experienceId} not found`);
        }
        experience.reviews.push({
            ...review,
            createdAt: new Date(),
        });
        const totalRating = experience.reviews.reduce((sum, r) => sum + r.rating, 0);
        experience.rating = totalRating / experience.reviews.length;
        return experience.save();
    }
};
exports.ExperiencesService = ExperiencesService;
exports.ExperiencesService = ExperiencesService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, mongoose_1.InjectModel)(experience_schema_1.Experience.name)),
    __metadata("design:paramtypes", [mongoose_2.Model])
], ExperiencesService);
//# sourceMappingURL=experiences.service.js.map