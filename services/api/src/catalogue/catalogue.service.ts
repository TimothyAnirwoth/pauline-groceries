import { Prisma, type ProductStatus } from "@prisma/client";
import { prisma } from "../lib/prisma.js";
import type { ProductListQuery } from "./catalogue.schemas.js";

const activeProduct: ProductStatus = "ACTIVE";

export async function listCategories() {
  const categories = await prisma.category.findMany({
    where: {
      isActive: true,
      products: { some: { status: activeProduct } },
    },
    orderBy: { name: "asc" },
    select: {
      id: true,
      name: true,
      slug: true,
      imageUrl: true,
      _count: { select: { products: { where: { status: activeProduct } } } },
    },
  });

  return categories.map(({ _count, ...category }) => ({
    ...category,
    productCount: _count.products,
  }));
}

export async function listProducts(query: ProductListQuery) {
  const where: Prisma.ProductWhereInput = {
    status: activeProduct,
    category: query.category ? { slug: query.category, isActive: true } : { isActive: true },
    ...(query.search
      ? { name: { contains: query.search, mode: "insensitive" } }
      : {}),
  };

  const orderBy: Prisma.ProductOrderByWithRelationInput =
    query.sort === "name"
      ? { name: "asc" }
      : query.sort === "price_asc"
        ? { priceMinor: "asc" }
        : query.sort === "price_desc"
          ? { priceMinor: "desc" }
          : { createdAt: "desc" };

  const skip = (query.page - 1) * query.limit;

  const [products, total] = await prisma.$transaction([
    prisma.product.findMany({
      where,
      orderBy,
      skip,
      take: query.limit,
      include: {
        category: { select: { id: true, name: true, slug: true } },
      },
    }),
    prisma.product.count({ where }),
  ]);

  return {
    items: products.map((product) => ({
      ...product,
      stockQuantity: product.stockQuantity.toString(),
      lowStockAt: product.lowStockAt.toString(),
      inStock: product.stockQuantity.greaterThan(0),
    })),
    pagination: {
      page: query.page,
      limit: query.limit,
      total,
      totalPages: Math.ceil(total / query.limit),
    },
  };
}

export async function getProductBySlug(slug: string) {
  const product = await prisma.product.findFirst({
    where: {
      slug,
      status: activeProduct,
      category: { isActive: true },
    },
    include: {
      category: { select: { id: true, name: true, slug: true } },
    },
  });

  if (!product) return null;

  return {
    ...product,
    stockQuantity: product.stockQuantity.toString(),
    lowStockAt: product.lowStockAt.toString(),
    inStock: product.stockQuantity.greaterThan(0),
  };
}