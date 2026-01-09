import { Product } from "../../domain/entities/Product";
import { ProductRepositoryPort, ProductSearchQuery } from "../../ports/ProductRepositoryPort";
import { prisma } from "../../infrastructure/prismaClient";

const mapToDomain = (record: any): Product =>
  Product.create({
    id: record.id,
    name: record.name,
    category: record.category,
    description: record.description,
    price: record.price,
    stock: record.stock,
    aiGeneratedDescription: record.aiGeneratedDescription,
    aiSuggestedCategory: record.aiSuggestedCategory,
    createdAt: record.createdAt,
    updatedAt: record.updatedAt
  });

export class PrismaProductRepository implements ProductRepositoryPort {
  async create(product: Product): Promise<Product> {
    const created = await prisma.product.create({ data: { ...product } });
    return mapToDomain(created);
  }

  async update(id: string, data: Partial<Product>): Promise<Product> {
    const updated = await prisma.product.update({ where: { id }, data });
    return mapToDomain(updated);
  }

  async findById(id: string): Promise<Product | null> {
    const found = await prisma.product.findUnique({ where: { id } });
    return found ? mapToDomain(found) : null;
  }

  async search(query: ProductSearchQuery): Promise<Product[]> {
    if (!query.terms.length && !query.categories.length) {
      const all = await prisma.product.findMany({ orderBy: { createdAt: "desc" } });
      return all.map(mapToDomain);
    }

    const orConditions: any[] = [];
    for (const term of query.terms) {
      orConditions.push(
        { name: { contains: term, mode: "insensitive" as const } },
        { description: { contains: term, mode: "insensitive" as const } }
      );
    }

    for (const cat of query.categories) {
      orConditions.push({ category: { contains: cat, mode: "insensitive" as const } });
    }

    const found = await prisma.product.findMany({
      where: orConditions.length ? { OR: orConditions } : {},
      orderBy: { createdAt: "desc" }
    });
    return found.map(mapToDomain);
  }
}
