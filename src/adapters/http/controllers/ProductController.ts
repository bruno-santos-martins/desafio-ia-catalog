import { Request, Response } from "express";
import { CreateProductUseCase } from "../../../application/use-cases/CreateProductUseCase";
import { UpdateProductUseCase } from "../../../application/use-cases/UpdateProductUseCase";
import { SearchProductsUseCase } from "../../../application/use-cases/SearchProductsUseCase";
import { GetProductUseCase } from "../../../application/use-cases/GetProductUseCase";
import { CreateProductSchema, UpdateProductSchema, SearchSchema } from "../validators/ProductValidators";
import { AppError } from "../../../infrastructure/errors/AppError";

export class ProductController {
  constructor(
    private readonly createProduct: CreateProductUseCase,
    private readonly updateProduct: UpdateProductUseCase,
    private readonly searchProducts: SearchProductsUseCase,
    private readonly getProduct: GetProductUseCase
  ) {}

  create = async (req: Request, res: Response) => {
    const parsed = CreateProductSchema.safeParse(req.body);
    if (!parsed.success) {
      throw new AppError("Invalid payload", 400, "VALIDATION_ERROR", parsed.error.flatten());
    }

    const result = await this.createProduct.execute(parsed.data);
    return res.status(201).json({ product: result.product, ai: result.ai });
  };

  update = async (req: Request, res: Response) => {
    const parsed = UpdateProductSchema.safeParse(req.body);
    if (!parsed.success) {
      throw new AppError("Invalid payload", 400, "VALIDATION_ERROR", parsed.error.flatten());
    }

    const result = await this.updateProduct.execute({ id: req.params.id, ...parsed.data });
    return res.json({ product: result.product, ai: result.ai });
  };

  search = async (req: Request, res: Response) => {
    const parsed = SearchSchema.safeParse(req.query);
    if (!parsed.success) {
      throw new AppError("Invalid query", 400, "VALIDATION_ERROR", parsed.error.flatten());
    }

    const result = await this.searchProducts.execute({ search: parsed.data.search as string | undefined });
    return res.json({ products: result.products, ai: result.ai });
  };

  getById = async (req: Request, res: Response) => {
    const product = await this.getProduct.execute(req.params.id);
    return res.json({ product, ai: { used: false, provider: null } });
  };
}
