"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.SearchSchema = exports.UpdateProductSchema = exports.CreateProductSchema = void 0;
const zod_1 = require("zod");
exports.CreateProductSchema = zod_1.z.object({
    name: zod_1.z.string().min(1, "Name is required"),
    category: zod_1.z.string().min(1).optional(),
    description: zod_1.z.string().optional(),
    price: zod_1.z.number().optional(),
    stock: zod_1.z.number().int().optional()
});
exports.UpdateProductSchema = zod_1.z.object({
    name: zod_1.z.string().optional(),
    category: zod_1.z.string().optional(),
    description: zod_1.z.string().optional(),
    price: zod_1.z.number().optional(),
    stock: zod_1.z.number().int().optional()
});
exports.SearchSchema = zod_1.z.object({
    search: zod_1.z.string().min(2).optional()
});
//# sourceMappingURL=ProductValidators.js.map