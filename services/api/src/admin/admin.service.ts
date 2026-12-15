import { Prisma, type ProductStatus } from "@prisma/client";
import { prisma } from "../lib/prisma.js";
import type {
  CreateCategoryInput,
  CreateProductInput,
  StockAdjustmentInput,
  UpdateCategoryInput,
  UpdateProductInput,
} from "./admin.schemas.js";

export async function createCategory(input: CreateCategoryInput) {
  return prisma.category.create({ data: input });
}

export async function updateCategory(id: string, input: UpdateCategoryInput) {
  const result = await prisma.category.updateMany({ where: { id }, data: input });
  if (result.count === 0) return null;
  return prisma.category.findUnique({ where: { id } });
}

export async function createProduct(input: CreateProductInput) {
  const product = await prisma.product.create({
    data: {
      ...input,
      lowStockAt: input.lowStockAt ? new Prisma.Decimal(input.lowStockAt) : undefined,
    },
    include: { category: { select: { id: true, name: true, slug: true } } },
  });
  return { ...product, stockQuantity: product.stockQuantity.toString(), lowStockAt: product.lowStockAt.toString() };
}

export async function updateProduct(id: string, input: UpdateProductInput) {
  const data: Prisma.ProductUpdateManyMutationInput = {
    ...input,
    ...(input.lowStockAt !== undefined ? { lowStockAt: new Prisma.Decimal(input.lowStockAt) } : {}),
  };
  const result = await prisma.product.updateMany({ where: { id }, data });
  if (result.count === 0) return null;
  const product = await prisma.product.findUnique({
    where: { id },
    include: { category: { select: { id: true, name: true, slug: true } } },
  });
  if (!product) return null;
  return { ...product, stockQuantity: product.stockQuantity.toString(), lowStockAt: product.lowStockAt.toString() };
}

export async function archiveProduct(id: string) {
  const result = await prisma.product.updateMany({
    where: { id, status: { not: "ARCHIVED" as ProductStatus } },
    data: { status: "ARCHIVED" },
  });
  if (result.count === 0) return null;
  return prisma.product.findUnique({ where: { id }, select: { id: true, status: true } });
}

export async function adjustStock(productId: string, input: StockAdjustmentInput) {
  const quantity = new Prisma.Decimal(input.quantity);
  return prisma.$transaction(async (tx) => {
    const update = await tx.product.updateMany({
      where: {
        id: productId,
        ...(quantity.isNegative() ? { stockQuantity: { gte: quantity.abs() } } : {}),
      },
      data: { stockQuantity: { increment: quantity } },
    });
    if (update.count === 0) return null;

    await tx.stockMovement.create({
      data: {
        productId,
        quantity,
        reason: input.reason,
        reference: input.reference,
      },
    });

    const product = await tx.product.findUnique({
      where: { id: productId },
      select: { id: true, name: true, stockQuantity: true, lowStockAt: true },
    });
    if (!product) return null;
    return {
      ...product,
      stockQuantity: product.stockQuantity.toString(),
      lowStockAt: product.lowStockAt.toString(),
    };
  });
}
