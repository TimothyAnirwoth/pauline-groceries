import { DeliveryStatus, OrderStatus } from "@prisma/client";
import { z } from "zod";

export const orderListSchema = z.object({
  status: z.nativeEnum(OrderStatus).optional(),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(25),
});
export const orderStatusSchema = z.object({ status: z.nativeEnum(OrderStatus) });
export const assignRiderSchema = z.object({ riderId: z.string().min(1) });
export const deliveryStatusSchema = z.object({
  status: z.nativeEnum(DeliveryStatus),
  proofNote: z.string().trim().max(500).optional(),
});

export const createRiderSchema = z.object({
  name: z.string().trim().min(2).max(100),
  phone: z.string().trim().min(7).max(24),
});
