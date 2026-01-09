"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.GetProductUseCase = void 0;
const AppError_1 = require("../../infrastructure/errors/AppError");
class GetProductUseCase {
    constructor(repo) {
        this.repo = repo;
    }
    async execute(id) {
        const product = await this.repo.findById(id);
        if (!product) {
            throw new AppError_1.AppError("Product not found", 404, "NOT_FOUND");
        }
        return product;
    }
}
exports.GetProductUseCase = GetProductUseCase;
//# sourceMappingURL=GetProductUseCase.js.map