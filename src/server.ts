import express from "express";
import swaggerUi from "swagger-ui-express";
import { env } from "./infrastructure/env";
import { logger } from "./infrastructure/logger";
import { swaggerSpec } from "./infrastructure/swagger";
import { errorHandler } from "./infrastructure/errors/errorHandler";
import { buildProductRouter } from "./adapters/http/routes/productRoutes";
import { PrismaProductRepository } from "./adapters/prisma/PrismaProductRepository";
import { CreateProductUseCase } from "./application/use-cases/CreateProductUseCase";
import { UpdateProductUseCase } from "./application/use-cases/UpdateProductUseCase";
import { SearchProductsUseCase } from "./application/use-cases/SearchProductsUseCase";
import { GetProductUseCase } from "./application/use-cases/GetProductUseCase";
import { AiOrchestratorService } from "./application/services/AiOrchestratorService";
import { buildAiProvider } from "./adapters/ai/AiProviderFactory";
import { ProductController } from "./adapters/http/controllers/ProductController";

class ProductControllerFactory {
  constructor(private repo: PrismaProductRepository, private ai: AiOrchestratorService) {}

  create() {
    const createProduct = new CreateProductUseCase(this.repo, this.ai);
    const updateProduct = new UpdateProductUseCase(this.repo, this.ai);
    const searchProducts = new SearchProductsUseCase(this.repo, this.ai);
    const getProduct = new GetProductUseCase(this.repo);
    return new ProductController(createProduct, updateProduct, searchProducts, getProduct);
  }
}

const app = express();
app.use(express.json());

// Swagger Documentation
app.use("/api-docs", swaggerUi.serve, swaggerUi.setup(swaggerSpec, {
  customCss: '.swagger-ui .topbar { display: none }',
  customSiteTitle: "Catálogo de Produtos API"
}));

const aiProvider = buildAiProvider();
const aiService = new AiOrchestratorService(aiProvider);
const productRepo = new PrismaProductRepository();

const controller = new ProductControllerFactory(productRepo, aiService).create();
app.use("/api", buildProductRouter(controller));

app.use(errorHandler);

app.listen(env.port, () => {
  logger.info(`Server running on port ${env.port}`);
  logger.info(`Swagger documentation available at http://localhost:${env.port}/api-docs`);
});
