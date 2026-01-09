"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const swagger_ui_express_1 = __importDefault(require("swagger-ui-express"));
const env_1 = require("./infrastructure/env");
const logger_1 = require("./infrastructure/logger");
const swagger_1 = require("./infrastructure/swagger");
const errorHandler_1 = require("./infrastructure/errors/errorHandler");
const productRoutes_1 = require("./adapters/http/routes/productRoutes");
const PrismaProductRepository_1 = require("./adapters/prisma/PrismaProductRepository");
const CreateProductUseCase_1 = require("./application/use-cases/CreateProductUseCase");
const UpdateProductUseCase_1 = require("./application/use-cases/UpdateProductUseCase");
const SearchProductsUseCase_1 = require("./application/use-cases/SearchProductsUseCase");
const GetProductUseCase_1 = require("./application/use-cases/GetProductUseCase");
const AiOrchestratorService_1 = require("./application/services/AiOrchestratorService");
const AiProviderFactory_1 = require("./adapters/ai/AiProviderFactory");
const ProductController_1 = require("./adapters/http/controllers/ProductController");
class ProductControllerFactory {
    constructor(repo, ai) {
        this.repo = repo;
        this.ai = ai;
    }
    create() {
        const createProduct = new CreateProductUseCase_1.CreateProductUseCase(this.repo, this.ai);
        const updateProduct = new UpdateProductUseCase_1.UpdateProductUseCase(this.repo, this.ai);
        const searchProducts = new SearchProductsUseCase_1.SearchProductsUseCase(this.repo, this.ai);
        const getProduct = new GetProductUseCase_1.GetProductUseCase(this.repo);
        return new ProductController_1.ProductController(createProduct, updateProduct, searchProducts, getProduct);
    }
}
const app = (0, express_1.default)();
app.use(express_1.default.json());
// Swagger Documentation
app.use("/api-docs", swagger_ui_express_1.default.serve, swagger_ui_express_1.default.setup(swagger_1.swaggerSpec, {
    customCss: '.swagger-ui .topbar { display: none }',
    customSiteTitle: "Catálogo de Produtos API"
}));
const aiProvider = (0, AiProviderFactory_1.buildAiProvider)();
const aiService = new AiOrchestratorService_1.AiOrchestratorService(aiProvider);
const productRepo = new PrismaProductRepository_1.PrismaProductRepository();
const controller = new ProductControllerFactory(productRepo, aiService).create();
app.use("/api", (0, productRoutes_1.buildProductRouter)(controller));
app.use(errorHandler_1.errorHandler);
app.listen(env_1.env.port, () => {
    logger_1.logger.info(`Server running on port ${env_1.env.port}`);
    logger_1.logger.info(`Swagger documentation available at http://localhost:${env_1.env.port}/api-docs`);
});
//# sourceMappingURL=server.js.map