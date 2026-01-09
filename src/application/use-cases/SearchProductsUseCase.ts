import { Product } from "../../domain/entities/Product";
import { AiOrchestratorService, AiMeta } from "../services/AiOrchestratorService";
import { ProductRepositoryPort } from "../../ports/ProductRepositoryPort";

export type SearchProductsInput = {
  search?: string;
};

export type SearchProductsResult = {
  products: Product[];
  ai: AiMeta;
};

export class SearchProductsUseCase {
  constructor(private readonly repo: ProductRepositoryPort, private readonly ai: AiOrchestratorService) {}

  async execute(input: SearchProductsInput): Promise<SearchProductsResult> {
    if (!input.search) {
      const products = await this.repo.search({ terms: [], categories: [] });
      return { products, ai: { used: false, provider: null } };
    }

    const { query, ai } = await this.ai.enrichSearch(input.search);
    const products = await this.repo.search(query);
    return { products, ai };
  }
}
