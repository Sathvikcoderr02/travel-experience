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
Object.defineProperty(exports, "__esModule", { value: true });
exports.ExperienceResponseDto = exports.ExperienceAvailabilityDto = exports.UpdateExperienceDto = exports.CreateExperienceDto = exports.ExperienceDto = void 0;
const class_validator_1 = require("class-validator");
class ExperienceDto {
    title;
    description;
    location;
    price;
    duration;
    maxGroupSize;
    images;
    category;
    highlights;
    included;
    requirements;
    hostId;
}
exports.ExperienceDto = ExperienceDto;
__decorate([
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], ExperienceDto.prototype, "title", void 0);
__decorate([
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], ExperienceDto.prototype, "description", void 0);
__decorate([
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], ExperienceDto.prototype, "location", void 0);
__decorate([
    (0, class_validator_1.IsNumber)(),
    __metadata("design:type", Number)
], ExperienceDto.prototype, "price", void 0);
__decorate([
    (0, class_validator_1.IsNumber)(),
    __metadata("design:type", Number)
], ExperienceDto.prototype, "duration", void 0);
__decorate([
    (0, class_validator_1.IsNumber)(),
    __metadata("design:type", Number)
], ExperienceDto.prototype, "maxGroupSize", void 0);
__decorate([
    (0, class_validator_1.IsArray)(),
    __metadata("design:type", Array)
], ExperienceDto.prototype, "images", void 0);
__decorate([
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], ExperienceDto.prototype, "category", void 0);
__decorate([
    (0, class_validator_1.IsArray)(),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", Array)
], ExperienceDto.prototype, "highlights", void 0);
__decorate([
    (0, class_validator_1.IsArray)(),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", Array)
], ExperienceDto.prototype, "included", void 0);
__decorate([
    (0, class_validator_1.IsArray)(),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", Array)
], ExperienceDto.prototype, "requirements", void 0);
__decorate([
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", String)
], ExperienceDto.prototype, "hostId", void 0);
class CreateExperienceDto extends ExperienceDto {
}
exports.CreateExperienceDto = CreateExperienceDto;
class UpdateExperienceDto extends ExperienceDto {
    id;
}
exports.UpdateExperienceDto = UpdateExperienceDto;
__decorate([
    (0, class_validator_1.IsMongoId)(),
    __metadata("design:type", String)
], UpdateExperienceDto.prototype, "id", void 0);
class ExperienceAvailabilityDto {
    date;
    availableSlots;
}
exports.ExperienceAvailabilityDto = ExperienceAvailabilityDto;
__decorate([
    (0, class_validator_1.IsDateString)(),
    __metadata("design:type", String)
], ExperienceAvailabilityDto.prototype, "date", void 0);
__decorate([
    (0, class_validator_1.IsArray)(),
    __metadata("design:type", Array)
], ExperienceAvailabilityDto.prototype, "availableSlots", void 0);
class ExperienceResponseDto extends ExperienceDto {
    _id;
    rating;
    reviewCount;
    createdAt;
    updatedAt;
    isActive;
}
exports.ExperienceResponseDto = ExperienceResponseDto;
__decorate([
    (0, class_validator_1.IsMongoId)(),
    __metadata("design:type", String)
], ExperienceResponseDto.prototype, "_id", void 0);
__decorate([
    (0, class_validator_1.IsNumber)(),
    __metadata("design:type", Number)
], ExperienceResponseDto.prototype, "rating", void 0);
__decorate([
    (0, class_validator_1.IsNumber)(),
    __metadata("design:type", Number)
], ExperienceResponseDto.prototype, "reviewCount", void 0);
__decorate([
    (0, class_validator_1.IsDateString)(),
    __metadata("design:type", String)
], ExperienceResponseDto.prototype, "createdAt", void 0);
__decorate([
    (0, class_validator_1.IsDateString)(),
    __metadata("design:type", String)
], ExperienceResponseDto.prototype, "updatedAt", void 0);
__decorate([
    (0, class_validator_1.IsBoolean)(),
    __metadata("design:type", Boolean)
], ExperienceResponseDto.prototype, "isActive", void 0);
//# sourceMappingURL=experience.dto.js.map