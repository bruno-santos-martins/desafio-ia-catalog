import { Product } from "../domain/entities/Product";

export type ProductSearchQuery = {
  terms: string[];
  categories: string[];
};

export interface ProductRepositoryPort {
  create(product: Product): Promise<Product>;
  update(id: string, data: Partial<Product>): Promise<Product>;
  findById(id: string): Promise<Product | null>;
  search(query: ProductSearchQuery): Promise<Product[]>;
}
