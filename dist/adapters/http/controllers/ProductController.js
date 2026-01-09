"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ProductController = void 0;
const ProductValidators_1 = require("../validators/ProductValidators");
const AppError_1 = require("../../../infrastructure/errors/AppError");
class ProductController {
    constructor(createProduct, updateProduct, searchProducts, getProduct) {
        this.createProduct = createProduct;
        this.updateProduct = updateProduct;
        this.searchProducts = searchProducts;
        this.getProduct = getProduct;
        this.create = async (req, res) => {
            const parsed = ProductValidators_1.CreateProductSchema.safeParse(req.body);
            if (!parsed.success) {
                throw new AppError_1.AppError("Invalid payload", 400, "VALIDATION_ERROR", parsed.error.flatten());
            }
            const result = await this.createProduct.execute(parsed.data);
            return res.status(201).json({ product: result.product, ai: result.ai });
        };
        this.update = async (req, res) => {
            const parsed = ProductValidators_1.UpdateProductSchema.safeParse(req.body);
            if (!parsed.success) {
                throw new AppError_1.AppError("Invalid payload", 400, "VALIDATION_ERROR", parsed.error.flatten());
            }
            const result = await this.updateProduct.execute({ id: req.params.id, ...parsed.data });
            return res.json({ product: result.product, ai: result.ai });
        };
        this.search = async (req, res) => {
            const parsed = ProductValidators_1.SearchSchema.safeParse(req.query);
            if (!parsed.success) {
                throw new AppError_1.AppError("Invalid query", 400, "VALIDATION_ERROR", parsed.error.flatten());
            }
            const result = await this.searchProducts.execute({ search: parsed.data.search });
            return res.json({ products: result.products, ai: result.ai });
        };
        this.getById = async (req, res) => {
            const product = await this.getProduct.execute(req.params.id);
            return res.json({ product, ai: { used: false, provider: null } });
        };
    }
}
exports.ProductController = ProductController;
//# sourceMappingURL=ProductController.js.map