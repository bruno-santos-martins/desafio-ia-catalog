import { Product } from "../../domain/entities/Product";
import { AppError } from "../../infrastructure/errors/AppError";
import { AiOrchestratorService, AiMeta, utils } from "../services/AiOrchestratorService";
import { ProductRepositoryPort } from "../../ports/ProductRepositoryPort";

export type UpdateProductInput = {
  id: string;
  name?: string;
  category?: string | null;
  description?: string | null;
  price?: number | null;
  stock?: number | null;
};

export type UpdateProductResult = {
  product: Product;
  ai: AiMeta;
};

export class UpdateProductUseCase {
  constructor(private readonly repo: ProductRepositoryPort, private readonly ai: AiOrchestratorService) {}

  async execute(input: UpdateProductInput): Promise<UpdateProductResult> {
    const existing = await this.repo.findById(input.id);
    if (!existing) {
      throw new AppError("Product not found", 404, "NOT_FOUND");
    }

    const changedName = Boolean(input.name && input.name.trim() !== existing.name);
    const changedCategory = Boolean(input.category !== undefined && (input.category ?? null) !== (existing.category ?? null));
    const weakDescription = utils.isWeakDescription(input.description ?? existing.description);

    const { updates, ai } = await this.ai.enrichProductOnUpdate({
      existing,
      updates: input,
      changedName,
      changedCategory,
      weakDescription
    });

    const merged: Partial<Product> = {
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
