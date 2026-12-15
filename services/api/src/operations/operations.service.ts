import { DeliveryStatus, OrderStatus, Prisma } from "@prisma/client";
import { prisma } from "../lib/prisma.js";

const orderInclude = {
  customer: { select: { id: true, name: true, phone: true } },
  address: { select: { recipient: true, phone: true, line1: true, line2: true, area: true, city: true, instructions: true } },
  items: { select: { id: true, productName: true, unit: true, quantity: true, unitPriceMinor: true, lineTotalMinor: true } },
  delivery: { include: { rider: { select: { id: true, name: true, phone: true } } } },
} satisfies Prisma.OrderInclude;

export async function getDashboardOverview() {
  const start = new Date();
  start.setHours(0, 0, 0, 0);
  const [ordersToday, newOrders, activeFulfilment, outForDelivery, stockRows, revenue] = await Promise.all([
    prisma.order.count({ where: { createdAt: { gte: start } } }),
    prisma.order.count({ where: { status: "PLACED" } }),
    prisma.order.count({ where: { status: { in: ["CONFIRMED", "PICKING", "PACKED"] } } }),
    prisma.order.count({ where: { status: "OUT_FOR_DELIVERY" } }),
    prisma.product.findMany({ where: { status: "ACTIVE" }, select: { stockQuantity: true, lowStockAt: true } }),
    prisma.order.aggregate({
      where: { createdAt: { gte: start }, paymentStatus: "PAID", status: { not: "CANCELLED" } },
      _sum: { totalMinor: true },
    }),
  ]);
  return {
    ordersToday,
    newOrders,
    activeFulfilment,
    outForDelivery,
    lowStockProducts: stockRows.filter((product) => product.stockQuantity.lessThanOrEqualTo(product.lowStockAt)).length,
    paidRevenueTodayMinor: revenue._sum.totalMinor ?? 0,
    currency: "UGX",
  };
}

export async function listOrders(status: OrderStatus | undefined, page: number, limit: number) {
  const where = status ? { status } : {};
  const [items, total] = await prisma.$transaction([
    prisma.order.findMany({
      where, include: orderInclude, orderBy: { createdAt: "desc" },
      skip: (page - 1) * limit, take: limit,
    }),
    prisma.order.count({ where }),
  ]);
  return {
    items: items.map((order) => ({
      ...order,
      items: order.items.map((item) => ({ ...item, quantity: item.quantity.toString() })),
    })),
    pagination: { page, limit, total, totalPages: Math.ceil(total / limit) },
  };
}

export async function getOrder(id: string) {
  const order = await prisma.order.findUnique({ where: { id }, include: orderInclude });
  if (!order) return null;
  return { ...order, items: order.items.map((item) => ({ ...item, quantity: item.quantity.toString() })) };
}

const allowedTransitions: Record<OrderStatus, OrderStatus[]> = {
  PLACED: ["CONFIRMED", "CANCELLED"],
  CONFIRMED: ["PICKING", "CANCELLED"],
  PICKING: ["PACKED"],
  PACKED: ["OUT_FOR_DELIVERY"],
  OUT_FOR_DELIVERY: ["DELIVERED"],
  DELIVERED: [],
  CANCELLED: [],
};

export async function changeOrderStatus(id: string, nextStatus: OrderStatus) {
  return prisma.$transaction(async (tx) => {
    const order = await tx.order.findUnique({ where: { id } });
    if (!order) return { kind: "NOT_FOUND" as const };
    if (!allowedTransitions[order.status].includes(nextStatus)) {
      return { kind: "INVALID_TRANSITION" as const, currentStatus: order.status };
    }

    const now = new Date();
    const updated = await tx.order.update({
      where: { id },
      data: {
        status: nextStatus,
        ...(nextStatus === "CONFIRMED" ? { confirmedAt: now } : {}),
        ...(nextStatus === "DELIVERED" ? { deliveredAt: now } : {}),
        ...(nextStatus === "CANCELLED" ? { cancelledAt: now } : {}),
      },
    });

    if (nextStatus === "PACKED") {
      await tx.delivery.upsert({
        where: { orderId: id },
        create: { orderId: id },
        update: {},
      });
    }
    if (nextStatus === "DELIVERED") {
      await tx.delivery.updateMany({
        where: { orderId: id },
        data: { status: "DELIVERED", deliveredAt: now },
      });
    }
    return { kind: "OK" as const, order: updated };
  });
}


export async function listRiders() {
  return prisma.rider.findMany({
    where: { isActive: true },
    select: { id: true, name: true, phone: true, isActive: true },
    orderBy: { name: "asc" },
  });
}

export async function createRider(input: { name: string; phone: string }) {
  return prisma.rider.create({ data: input, select: { id: true, name: true, phone: true, isActive: true } });
}

export async function listDeliveries(status?: DeliveryStatus) {
  return prisma.delivery.findMany({
    where: status ? { status } : {},
    include: {
      order: {
        select: {
          id: true, orderNumber: true, status: true, totalMinor: true, currency: true,
          customer: { select: { name: true, phone: true } },
          address: { select: { recipient: true, phone: true, line1: true, line2: true, area: true, city: true, instructions: true } },
        },
      },
      rider: { select: { id: true, name: true, phone: true } },
    },
    orderBy: { createdAt: "desc" },
  });
}

export async function assignRider(orderId: string, riderId: string, staffId: string) {
  return prisma.$transaction(async (tx) => {
    const order = await tx.order.findUnique({ where: { id: orderId } });
    if (!order) return { kind: "ORDER_NOT_FOUND" as const };
    if (order.status !== "PACKED") return { kind: "ORDER_NOT_READY" as const };
    const rider = await tx.rider.findFirst({ where: { id: riderId, isActive: true } });
    if (!rider) return { kind: "RIDER_NOT_AVAILABLE" as const };
    const delivery = await tx.delivery.upsert({
      where: { orderId },
      create: { orderId, riderId, assignedById: staffId, status: "ASSIGNED", assignedAt: new Date() },
      update: { riderId, assignedById: staffId, status: "ASSIGNED", assignedAt: new Date() },
      include: { rider: { select: { id: true, name: true, phone: true } } },
    });
    return { kind: "OK" as const, delivery };
  });
}

export async function changeDeliveryStatus(id: string, status: DeliveryStatus, proofNote?: string) {
  return prisma.$transaction(async (tx) => {
    const delivery = await tx.delivery.findUnique({ where: { id } });
    if (!delivery) return { kind: "NOT_FOUND" as const };
    const allowed: Record<DeliveryStatus, DeliveryStatus[]> = {
      PENDING: ["ASSIGNED"],
      ASSIGNED: ["PICKED_UP", "FAILED"],
      PICKED_UP: ["DELIVERED", "FAILED"],
      DELIVERED: [],
      FAILED: ["ASSIGNED"],
    };
    if (!allowed[delivery.status].includes(status)) {
      return { kind: "INVALID_TRANSITION" as const, currentStatus: delivery.status };
    }
    const now = new Date();
    const updated = await tx.delivery.update({
      where: { id },
      data: {
        status,
        ...(status === "PICKED_UP" ? { pickedUpAt: now } : {}),
        ...(status === "DELIVERED" ? { deliveredAt: now, proofNote } : {}),
        ...(status === "FAILED" ? { proofNote } : {}),
      },
    });
    if (status === "PICKED_UP") {
      await tx.order.update({ where: { id: delivery.orderId }, data: { status: "OUT_FOR_DELIVERY" } });
    }
    if (status === "DELIVERED") {
      await tx.order.update({ where: { id: delivery.orderId }, data: { status: "DELIVERED", deliveredAt: now } });
    }
    return { kind: "OK" as const, delivery: updated };
  });
}
