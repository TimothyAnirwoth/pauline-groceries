import { Prisma } from "@prisma/client";
import { Router } from "express";
import { requireStaff } from "../auth/auth.middleware.js";
import { authorizeRoles } from "../auth/authorization.middleware.js";
import {
  createCategorySchema,
  createProductSchema,
  stockAdjustmentSchema,
  updateCategorySchema,
  updateProductSchema,
} from "./admin.schemas.js";
import {
  adjustStock,
  archiveProduct,
  createCategory,
  createProduct,
  updateCategory,
  updateProduct,
} from "./admin.service.js";

export const adminRouter = Router();
adminRouter.use(requireStaff);

function sendWriteError(error: unknown, res: Parameters<Parameters<typeof adminRouter.post>[1]>[1]) {
  if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") {
    res.status(409).json({ error: { code: "DUPLICATE_RESOURCE", message: "A record with that name or slug already exists." } });
    return;
  }
  if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2003") {
    res.status(400).json({ error: { code: "INVALID_RELATION", message: "The selected category does not exist." } });
    return;
  }
  throw error;
}

adminRouter.post("/categories", authorizeRoles("OWNER", "ADMIN"), async (req, res) => {
  const parsed = createCategorySchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: { code: "VALIDATION_ERROR", details: parsed.error.flatten().fieldErrors } });
    return;
  }
  try {
    res.status(201).json({ data: await createCategory(parsed.data) });
  } catch (error) {
    sendWriteError(error, res);
  }
});

adminRouter.patch("/categories/:id", authorizeRoles("OWNER", "ADMIN"), async (req, res) => {
  const parsed = updateCategorySchema.safeParse(req.body);
  if (!parsed.success || Object.keys(req.body ?? {}).length === 0) {
    res.status(400).json({ error: { code: "VALIDATION_ERROR", message: "Provide valid category fields to update." } });
    return;
  }
  try {
    const category = await updateCategory(req.params.id, parsed.data);
    if (!category) {
      res.status(404).json({ error: { code: "CATEGORY_NOT_FOUND", message: "Category not found." } });
      return;
    }
    res.json({ data: category });
  } catch (error) {
    sendWriteError(error, res);
  }
});

adminRouter.post("/products", authorizeRoles("OWNER", "ADMIN"), async (req, res) => {
  const parsed = createProductSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: { code: "VALIDATION_ERROR", details: parsed.error.flatten().fieldErrors } });
    return;
  }
  try {
    res.status(201).json({ data: await createProduct(parsed.data) });
  } catch (error) {
    sendWriteError(error, res);
  }
});

adminRouter.patch("/products/:id", authorizeRoles("OWNER", "ADMIN"), async (req, res) => {
  const parsed = updateProductSchema.safeParse(req.body);
  if (!parsed.success || Object.keys(req.body ?? {}).length === 0) {
    res.status(400).json({ error: { code: "VALIDATION_ERROR", message: "Provide valid product fields to update." } });
    return;
  }
  try {
    const product = await updateProduct(req.params.id, parsed.data);
    if (!product) {
      res.status(404).json({ error: { code: "PRODUCT_NOT_FOUND", message: "Product not found." } });
      return;
    }
    res.json({ data: product });
  } catch (error) {
    sendWriteError(error, res);
  }
});

adminRouter.post("/products/:id/archive", authorizeRoles("OWNER", "ADMIN"), async (req, res) => {
  const product = await archiveProduct(req.params.id);
  if (!product) {
    res.status(404).json({ error: { code: "PRODUCT_NOT_FOUND", message: "Product not found or already archived." } });
    return;
  }
  res.json({ data: product });
});

adminRouter.post("/products/:id/stock-adjustments", authorizeRoles("OWNER", "ADMIN", "STAFF"), async (req, res) => {
  const parsed = stockAdjustmentSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: { code: "VALIDATION_ERROR", details: parsed.error.flatten().fieldErrors } });
    return;
  }
  const product = await adjustStock(req.params.id, parsed.data);
  if (!product) {
    res.status(404).json({ error: { code: "PRODUCT_NOT_FOUND_OR_INSUFFICIENT_STOCK", message: "Product not found or adjustment would make stock negative." } });
    return;
  }
  res.json({ data: product });
});
