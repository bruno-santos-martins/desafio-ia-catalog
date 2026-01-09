"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.UpdateProductUseCase = void 0;
const AppError_1 = require("../../infrastructure/errors/AppError");
const AiOrchestratorService_1 = require("../services/AiOrchestratorService");
class UpdateProductUseCase {
    constructor(repo, ai) {
        this.repo = repo;
        this.ai = ai;
    }
    async execute(input) {
        const existing = await this.repo.findById(input.id);
        if (!existing) {
            throw new AppError_1.AppError("Product not found", 404, "NOT_FOUND");
        }
        const changedName = Boolean(input.name && input.name.trim() !== existing.name);
        const changedCategory = Boolean(input.category !== undefined && (input.category ?? null) !== (existing.category ?? null));
        const weakDescription = AiOrchestratorService_1.utils.isWeakDescription(input.description ?? existing.description);
        const { updates, ai } = await this.ai.enrichProductOnUpdate({
            existing,
            updates: input,
            changedName,
            changedCategory,
            weakDescription
        });
        const merged = {
            name: updates.name ?? existing.name,
            category: updates.category ?? (input.category !== undefined ? input.category : existing.category),
            description: updates.description ?? (input.description !== undefined ? input.description : existing.description),
            price: updates.price ?? (input.price !== undefined ? input.price : existing.price),
            stock: updates.stock ?? (input.stock !== undefined ? input.stock : existing.stock),
            aiGeneratedDescription: updates.aiGeneratedDescription ?? existing.aiGeneratedDescription,
            aiSuggestedCategory: updates.aiSuggestedCategory ?? existing.aiSuggestedCategory
        };
        const updated = await this.repo.update(input.id, merged);
        return { product: updated, ai };
    }
}
exports.UpdateProductUseCase = UpdateProductUseCase;
//# sourceMappingURL=UpdateProductUseCase.js.map