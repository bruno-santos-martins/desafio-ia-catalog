"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.CreateProductUseCase = void 0;
const Product_1 = require("../../domain/entities/Product");
const AppError_1 = require("../../infrastructure/errors/AppError");
class CreateProductUseCase {
    constructor(repo, ai) {
        this.repo = repo;
        this.ai = ai;
    }
    async execute(input) {
        if (!input.name.trim()) {
            throw new AppError_1.AppError("Name is required", 400, "VALIDATION_ERROR");
        }
        const { product: enriched, ai } = await this.ai.enrichProductOnCreate(input);
        const product = Product_1.Product.create({
            name: enriched.name,
            category: enriched.category,
            description: enriched.description,
            price: enriched.price,
            stock: enriched.stock,
            aiGeneratedDescription: enriched.aiGeneratedDescription,
            aiSuggestedCategory: enriched.aiSuggestedCategory
        });
        const created = await this.repo.create(product);
        return { product: created, ai };
    }
}
exports.CreateProductUseCase = CreateProductUseCase;
//# sourceMappingURL=CreateProductUseCase.js.map