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
exports.PromoCodeSchema = exports.PromoCode = exports.PromoCodeType = void 0;
const mongoose_1 = require("@nestjs/mongoose");
const mongoose_2 = require("mongoose");
var PromoCodeType;
(function (PromoCodeType) {
    PromoCodeType["PERCENTAGE"] = "percentage";
    PromoCodeType["FIXED_AMOUNT"] = "fixed_amount";
})(PromoCodeType || (exports.PromoCodeType = PromoCodeType = {}));
let PromoCode = class PromoCode {
    code;
    type;
    value;
    description;
    minOrderAmount;
    maxDiscountAmount;
    startDate;
    endDate;
    isActive;
    usageLimit;
    usageCount;
    usedBy;
    applicableExperiences;
    isFirstTimeUserOnly;
};
exports.PromoCode = PromoCode;
__decorate([
    (0, mongoose_1.Prop)({ required: true, unique: true, uppercase: true }),
    __metadata("design:type", String)
], PromoCode.prototype, "code", void 0);
__decorate([
    (0, mongoose_1.Prop)({ required: true, enum: PromoCodeType }),
    __metadata("design:type", String)
], PromoCode.prototype, "type", void 0);
__decorate([
    (0, mongoose_1.Prop)({ required: true }),
    __metadata("design:type", Number)
], PromoCode.prototype, "value", void 0);
__decorate([
    (0, mongoose_1.Prop)({ required: true }),
    __metadata("design:type", String)
], PromoCode.prototype, "description", void 0);
__decorate([
    (0, mongoose_1.Prop)({ required: true }),
    __metadata("design:type", Number)
], PromoCode.prototype, "minOrderAmount", void 0);
__decorate([
    (0, mongoose_1.Prop)(),
    __metadata("design:type", Number)
], PromoCode.prototype, "maxDiscountAmount", void 0);
__decorate([
    (0, mongoose_1.Prop)({ required: true }),
    __metadata("design:type", Date)
], PromoCode.prototype, "startDate", void 0);
__decorate([
    (0, mongoose_1.Prop)({ required: true }),
    __metadata("design:type", Date)
], PromoCode.prototype, "endDate", void 0);
__decorate([
    (0, mongoose_1.Prop)({ default: true }),
    __metadata("design:type", Boolean)
], PromoCode.prototype, "isActive", void 0);
__decorate([
    (0, mongoose_1.Prop)({ default: 0 }),
    __metadata("design:type", Number)
], PromoCode.prototype, "usageLimit", void 0);
__decorate([
    (0, mongoose_1.Prop)({ default: 0 }),
    __metadata("design:type", Number)
], PromoCode.prototype, "usageCount", void 0);
__decorate([
    (0, mongoose_1.Prop)({ type: [mongoose_2.Schema.Types.ObjectId], default: [] }),
    __metadata("design:type", Array)
], PromoCode.prototype, "usedBy", void 0);
__decorate([
    (0, mongoose_1.Prop)({ type: [mongoose_2.Schema.Types.ObjectId], default: [] }),
    __metadata("design:type", Array)
], PromoCode.prototype, "applicableExperiences", void 0);
__decorate([
    (0, mongoose_1.Prop)({ default: false }),
    __metadata("design:type", Boolean)
], PromoCode.prototype, "isFirstTimeUserOnly", void 0);
exports.PromoCode = PromoCode = __decorate([
    (0, mongoose_1.Schema)({ timestamps: true })
], PromoCode);
exports.PromoCodeSchema = mongoose_1.SchemaFactory.createForClass(PromoCode);
//# sourceMappingURL=promo-code.schema.js.map