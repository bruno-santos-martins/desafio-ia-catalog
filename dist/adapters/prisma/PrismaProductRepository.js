"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.PrismaProductRepository = void 0;
const Product_1 = require("../../domain/entities/Product");
const prismaClient_1 = require("../../infrastructure/prismaClient");
const mapToDomain = (record) => Product_1.Product.create({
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
class PrismaProductRepository {
    async create(product) {
        const created = await prismaClient_1.prisma.product.create({ data: { ...product } });
        return mapToDomain(created);
    }
    async update(id, data) {
        const updated = await prismaClient_1.prisma.product.update({ where: { id }, data });
        return mapToDomain(updated);
    }
    async findById(id) {
        const found = await prismaClient_1.prisma.product.findUnique({ where: { id } });
        return found ? mapToDomain(found) : null;
    }
    async search(query) {
        if (!query.terms.length && !query.categories.length) {
            const all = await prismaClient_1.prisma.product.findMany({ orderBy: { createdAt: "desc" } });
            return all.map(mapToDomain);
        }
        const orConditions = [];
        for (const term of query.terms) {
            orConditions.push({ name: { contains: term, mode: "insensitive" } }, { description: { contains: term, mode: "insensitive" } });
        }
        for (const cat of query.categories) {
            orConditions.push({ category: { contains: cat, mode: "insensitive" } });
        }
        const found = await prismaClient_1.prisma.product.findMany({
            where: orConditions.length ? { OR: orConditions } : {},
            orderBy: { createdAt: "desc" }
        });
        return found.map(mapToDomain);
    }
}
exports.PrismaProductRepository = PrismaProductRepository;
//# sourceMappingURL=PrismaProductRepository.js.map