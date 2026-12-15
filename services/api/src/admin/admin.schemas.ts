import { ProductStatus, SellingUnit } from "@prisma/client";
import { z } from "zod";

const slugSchema = z.string().trim().min(2).max(100).regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/);
const optionalUrl = z.string().url().max(2048).nullable().optional();
const quantitySchema = z.string().regex(/^\d{1,9}(?:\.\d{1,3})?$/);

export const createCategorySchema = z.object({
  name: z.string().trim().min(2).max(80),
  slug: slugSchema,
  imageUrl: optionalUrl,
});

export const updateCategorySchema = createCategorySchema.partial().extend({
  isActive: z.boolean().optional(),
});

export const createProductSchema = z.object({
  name: z.string().trim().min(2).max(120),
  slug: slugSchema,
  description: z.string().trim().max(2000).nullable().optional(),
  imageUrl: optionalUrl,
  unit: z.nativeEnum(SellingUnit).default("ITEM"),
  priceMinor: z.number().int().min(0).max(2_000_000_000),
  categoryId: z.string().min(1),
  lowStockAt: quantitySchema.optional(),
  status: z.nativeEnum(ProductStatus).default("DRAFT"),
});

export const updateProductSchema = createProductSchema.partial();

export const stockAdjustmentSchema = z.object({
  quantity: z.string().regex(/^-?\d{1,9}(?:\.\d{1,3})?$/).refine((value) => Number(value) !== 0, "Quantity cannot be zero."),
  reason: z.string().trim().min(3).max(160),
  reference: z.string().trim().max(120).optional(),
});

export type CreateCategoryInput = z.infer<typeof createCategorySchema>;
export type UpdateCategoryInput = z.infer<typeof updateCategorySchema>;
export type CreateProductInput = z.infer<typeof createProductSchema>;
export type UpdateProductInput = z.infer<typeof updateProductSchema>;
export type StockAdjustmentInput = z.infer<typeof stockAdjustmentSchema>;
