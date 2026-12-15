import { z } from "zod";

export const productListQuerySchema = z.object({
  search: z.string().trim().min(1).max(100).optional(),
  category: z.string().trim().min(1).max(80).optional(),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(50).default(20),
  sort: z.enum(["newest", "name", "price_asc", "price_desc"]).default("newest"),
});

export type ProductListQuery = z.infer<typeof productListQuerySchema>;