import { Product } from "../../domain/entities/Product";
import { AppError } from "../../infrastructure/errors/AppError";
import { AiOrchestratorService, AiMeta } from "../services/AiOrchestratorService";
import { ProductRepositoryPort } from "../../ports/ProductRepositoryPort";

export type CreateProductInput = {
  name: string;
  category?: string | null;
  description?: string | null;
  price?: number | null;
  stock?: number | null;
};

export type CreateProductResult = {
  product: Product;
  ai: AiMeta;
};

export class CreateProductUseCase {
  constructor(private readonly repo: ProductRepositoryPort, private readonly ai: AiOrchestratorService) {}

  async execute(input: CreateProductInput): Promise<CreateProductResult> {
    if (!input.name.trim()) {
      throw new AppError("Name is required", 400, "VALIDATION_ERROR");
    }

    const { product: enriched, ai } = await this.ai.enrichProductOnCreate(input);

    const product = Product.create({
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
