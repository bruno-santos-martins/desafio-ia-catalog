"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.buildProductRouter = void 0;
const express_1 = require("express");
const asyncHandler_1 = require("../middlewares/asyncHandler");
/**
 * @swagger
 * /api/v1/products:
 *   post:
 *     tags:
 *       - Products
 *     summary: Criar um novo produto
 *     description: Cria um novo produto no catálogo. A IA pode enriquecer automaticamente o nome, categoria e descrição se configurada.
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/CreateProductInput'
 *           examples:
 *             freio:
 *               summary: Produto de freio
 *               value:
 *                 name: "freio abs"
 *                 category: "Freios"
 *                 price: 599.90
 *                 stock: 50
 *             motor:
 *               summary: Produto de motor
 *               value:
 *                 name: "oleo motor sintetico"
 *                 description: "Óleo sintético de alta performance para motores modernos"
 *                 category: "Lubrificantes"
 *                 price: 89.90
 *                 stock: 100
 *     responses:
 *       201:
 *         description: Produto criado com sucesso
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 product:
 *                   $ref: '#/components/schemas/Product'
 *                 ai:
 *                   type: object
 *                   properties:
 *                     used:
 *                       type: boolean
 *                     provider:
 *                       type: string
 *                     suggestions:
 *                       type: object
 *       400:
 *         description: Dados inválidos
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *
 *   get:
 *     tags:
 *       - Products
 *     summary: Buscar produtos
 *     description: Lista produtos com filtros opcionais. A IA pode expandir termos de busca se configurada.
 *     parameters:
 *       - in: query
 *         name: name
 *         schema:
 *           type: string
 *         description: Filtrar por nome do produto
 *         example: "freio"
 *       - in: query
 *         name: category
 *         schema:
 *           type: string
 *         description: Filtrar por categoria
 *         example: "Sistema de Freios"
 *       - in: query
 *         name: minPrice
 *         schema:
 *           type: number
 *         description: Preço mínimo
 *         example: 100
 *       - in: query
 *         name: maxPrice
 *         schema:
 *           type: number
 *         description: Preço máximo
 *         example: 1000
 *       - in: query
 *         name: inStock
 *         schema:
 *           type: boolean
 *         description: Apenas produtos em estoque
 *         example: true
 *     responses:
 *       200:
 *         description: Lista de produtos
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ProductListResponse'
 *
 * /api/v1/products/{id}:
 *   get:
 *     tags:
 *       - Products
 *     summary: Obter produto por ID
 *     description: Retorna os detalhes de um produto específico
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *         description: ID do produto
 *         example: "550e8400-e29b-41d4-a716-446655440000"
 *     responses:
 *       200:
 *         description: Produto encontrado
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Product'
 *       404:
 *         description: Produto não encontrado
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *
 *   patch:
 *     tags:
 *       - Products
 *     summary: Atualizar produto
 *     description: Atualiza parcialmente um produto existente. A IA pode enriquecer campos alterados se configurada.
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *         description: ID do produto
 *         example: "550e8400-e29b-41d4-a716-446655440000"
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/UpdateProductInput'
 *           example:
 *             price: 649.90
 *             stock: 45
 *             description: "Sistema de freio ABS de alta performance com tecnologia avançada"
 *     responses:
 *       200:
 *         description: Produto atualizado com sucesso
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 product:
 *                   $ref: '#/components/schemas/Product'
 *                 ai:
 *                   type: object
 *       404:
 *         description: Produto não encontrado
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       400:
 *         description: Dados inválidos
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */
const buildProductRouter = (controller) => {
    const router = (0, express_1.Router)();
    router.post("/v1/products", (0, asyncHandler_1.asyncHandler)(controller.create));
    router.patch("/v1/products/:id", (0, asyncHandler_1.asyncHandler)(controller.update));
    router.get("/v1/products", (0, asyncHandler_1.asyncHandler)(controller.search));
    router.get("/v1/products/:id", (0, asyncHandler_1.asyncHandler)(controller.getById));
    return router;
};
exports.buildProductRouter = buildProductRouter;
//# sourceMappingURL=productRoutes.js.map