"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.UpdatePromoCodeDto = void 0;
const mapped_types_1 = require("@nestjs/mapped-types");
const create_promo_code_dto_1 = require("./create-promo-code.dto");
class UpdatePromoCodeDto extends (0, mapped_types_1.PartialType)(create_promo_code_dto_1.CreatePromoCodeDto) {
}
exports.UpdatePromoCodeDto = UpdatePromoCodeDto;
//# sourceMappingURL=update-promo-code.dto.js.map