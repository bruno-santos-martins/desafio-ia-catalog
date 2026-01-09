import { z } from "zod";

export const CreateProductSchema = z.object({
  name: z.string().min(1, "Name is required"),
  category: z.string().min(1).optional(),
  description: z.string().optional(),
  price: z.number().optional(),
  stock: z.number().int().optional()
});

export const UpdateProductSchema = z.object({
  name: z.string().optional(),
  category: z.string().optional(),
  description: z.string().optional(),
  price: z.number().optional(),
  stock: z.number().int().optional()
});

export const SearchSchema = z.object({
  search: z.string().min(2).optional()
});
