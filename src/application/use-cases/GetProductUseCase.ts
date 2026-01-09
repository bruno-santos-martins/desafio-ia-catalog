import { Product } from "../../domain/entities/Product";
import { AppError } from "../../infrastructure/errors/AppError";
import { ProductRepositoryPort } from "../../ports/ProductRepositoryPort";

export class GetProductUseCase {
  constructor(private readonly repo: ProductRepositoryPort) {}

  async execute(id: string): Promise<Product> {
    const product = await this.repo.findById(id);
    if (!product) {
      throw new AppError("Product not found", 404, "NOT_FOUND");
    }
    return product;
  }
}
