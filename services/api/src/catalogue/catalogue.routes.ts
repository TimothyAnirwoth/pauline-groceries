import { Router } from "express";
import { productListQuerySchema } from "./catalogue.schemas.js";
import { getProductBySlug, listCategories, listProducts } from "./catalogue.service.js";

export const catalogueRouter = Router();

catalogueRouter.get("/categories", async (_req, res) => {
  const categories = await listCategories();
  res.json({ data: categories });
});

catalogueRouter.get("/products", async (req, res) => {
  const parsed = productListQuerySchema.safeParse(req.query);

  if (!parsed.success) {
    res.status(400).json({
      error: {
        code: "VALIDATION_ERROR",
        message: "Invalid product query parameters.",
        details: parsed.error.flatten().fieldErrors,
      },
    });
    return;
  }

  const result = await listProducts(parsed.data);
  res.json(result);
});

catalogueRouter.get("/products/:slug", async (req, res) => {
  const product = await getProductBySlug(req.params.slug);

  if (!product) {
    res.status(404).json({
      error: { code: "PRODUCT_NOT_FOUND", message: "Product not found." },
    });
    return;
  }

  res.json({ data: product });
});