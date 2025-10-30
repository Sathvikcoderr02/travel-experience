import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Experience, ExperienceDocument } from './schemas/experience.schema';
import { CreateExperienceDto } from './dto/create-experience.dto';
import { UpdateExperienceDto } from './dto/update-experience.dto';

@Injectable()
export class ExperiencesService {
  constructor(
    @InjectModel(Experience.name) private experienceModel: Model<ExperienceDocument>,
  ) {}

  async create(createExperienceDto: CreateExperienceDto): Promise<Experience> {
    const createdExperience = new this.experienceModel({
      ...createExperienceDto,
      rating: createExperienceDto.rating || 0,
      isActive: createExperienceDto.isActive ?? true,
    });
    return createdExperience.save();
  }

  async findAll(query: any = {}): Promise<Experience[]> {
    const { category, minPrice, maxPrice, rating, limit = 10, page = 1 } = query;
    
    const filter: any = { isActive: true };
    
    if (category) {
      filter.category = category;
    }
    
    if (minPrice || maxPrice) {
      filter['slots.price'] = {};
      if (minPrice) filter['slots.price'].$gte = Number(minPrice);
      if (maxPrice) filter['slots.price'].$lte = Number(maxPrice);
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

  async findOne(id: string): Promise<Experience> {
    const experience = await this.experienceModel.findById(id).lean().exec();
    if (!experience) {
      throw new NotFoundException(`Experience with ID ${id} not found`);
    }
    return experience;
  }

  async update(
    id: string,
    updateExperienceDto: UpdateExperienceDto,
  ): Promise<Experience> {
    const existingExperience = await this.experienceModel
      .findByIdAndUpdate(id, updateExperienceDto, { new: true })
      .exec();
    
    if (!existingExperience) {
      throw new NotFoundException(`Experience with ID ${id} not found`);
    }
    
    return existingExperience;
  }

  async remove(id: string): Promise<void> {
    const result = await this.experienceModel.deleteOne({ _id: id }).exec();
    if (result.deletedCount === 0) {
      throw new NotFoundException(`Experience with ID ${id} not found`);
    }
  }

  async getAvailableSlots(experienceId: string, date: string) {
    const experience = await this.experienceModel
      .findById(experienceId, { slots: 1, availableDates: 1 })
      .lean()
      .exec();

    if (!experience) {
      throw new NotFoundException(`Experience with ID ${experienceId} not found`);
    }

    if (!experience.availableDates.includes(date)) {
      return [];
    }

    return experience.slots.filter(slot => slot.availableSeats > 0);
  }

  async addReview(experienceId: string, review: any) {
    const experience = await this.experienceModel.findById(experienceId);
    if (!experience) {
      throw new NotFoundException(`Experience with ID ${experienceId} not found`);
    }

    experience.reviews.push({
      ...review,
      createdAt: new Date(),
    });

    // Recalculate average rating
    const totalRating = experience.reviews.reduce(
      (sum, r) => sum + r.rating,
      0,
    );
    experience.rating = totalRating / experience.reviews.length;

    return experience.save();
  }
}
