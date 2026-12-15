import { DeliveryStatus } from "@prisma/client";
import { Router } from "express";
import { requireStaff } from "../auth/auth.middleware.js";
import { authorizeRoles } from "../auth/authorization.middleware.js";
import {
  assignRiderSchema, createRiderSchema, deliveryStatusSchema, orderListSchema, orderStatusSchema,
} from "./operations.schemas.js";
import {
  assignRider, changeDeliveryStatus, changeOrderStatus, createRider, getDashboardOverview,
  getOrder, listDeliveries, listOrders, listRiders,
} from "./operations.service.js";

export const operationsRouter = Router();
operationsRouter.use(requireStaff);

operationsRouter.get("/overview", authorizeRoles("OWNER", "ADMIN", "STAFF"), async (_req, res) => {
  res.json({ data: await getDashboardOverview() });
});

operationsRouter.get("/orders", authorizeRoles("OWNER", "ADMIN", "STAFF"), async (req, res) => {
  const parsed = orderListSchema.safeParse(req.query);
  if (!parsed.success) {
    res.status(400).json({ error: { code: "VALIDATION_ERROR", details: parsed.error.flatten().fieldErrors } });
    return;
  }
  res.json(await listOrders(parsed.data.status, parsed.data.page, parsed.data.limit));
});

operationsRouter.get("/orders/:id", authorizeRoles("OWNER", "ADMIN", "STAFF"), async (req, res) => {
  const order = await getOrder(req.params.id);
  if (!order) {
    res.status(404).json({ error: { code: "ORDER_NOT_FOUND", message: "Order not found." } });
    return;
  }
  res.json({ data: order });
});

operationsRouter.patch("/orders/:id/status", authorizeRoles("OWNER", "ADMIN", "STAFF"), async (req, res) => {
  const parsed = orderStatusSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: { code: "VALIDATION_ERROR", details: parsed.error.flatten().fieldErrors } });
    return;
  }
  const result = await changeOrderStatus(req.params.id, parsed.data.status);
  if (result.kind === "NOT_FOUND") {
    res.status(404).json({ error: { code: "ORDER_NOT_FOUND", message: "Order not found." } });
    return;
  }
  if (result.kind === "INVALID_TRANSITION") {
    res.status(409).json({ error: { code: "INVALID_STATUS_TRANSITION", message: `Cannot move order from ${result.currentStatus} to ${parsed.data.status}.` } });
    return;
  }
  res.json({ data: result.order });
});

operationsRouter.get("/riders", authorizeRoles("OWNER", "ADMIN", "STAFF"), async (_req, res) => {
  res.json({ data: await listRiders() });
});

operationsRouter.post("/riders", authorizeRoles("OWNER", "ADMIN"), async (req, res) => {
  const parsed = createRiderSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: { code: "VALIDATION_ERROR", details: parsed.error.flatten().fieldErrors } });
    return;
  }
  try {
    res.status(201).json({ data: await createRider(parsed.data) });
  } catch (error) {
    if (error instanceof Error && "code" in error && error.code === "P2002") {
      res.status(409).json({ error: { code: "DUPLICATE_RIDER_PHONE", message: "A rider with this phone number already exists." } });
      return;
    }
    throw error;
  }
});

operationsRouter.get("/deliveries", authorizeRoles("OWNER", "ADMIN", "STAFF"), async (req, res) => {
  const status = req.query.status;
  if (status !== undefined && (typeof status !== "string" || !Object.values(DeliveryStatus).includes(status as DeliveryStatus))) {
    res.status(400).json({ error: { code: "VALIDATION_ERROR", message: "Invalid delivery status." } });
    return;
  }
  res.json({ data: await listDeliveries(status as DeliveryStatus | undefined) });
});

operationsRouter.post("/orders/:id/assign-rider", authorizeRoles("OWNER", "ADMIN"), async (req, res) => {
  const parsed = assignRiderSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: { code: "VALIDATION_ERROR", details: parsed.error.flatten().fieldErrors } });
    return;
  }
  const staff = res.locals.staffUser as { id: string };
  const result = await assignRider(req.params.id, parsed.data.riderId, staff.id);
  if (result.kind !== "OK") {
    const messages = {
      ORDER_NOT_FOUND: [404, "ORDER_NOT_FOUND", "Order not found."],
      ORDER_NOT_READY: [409, "ORDER_NOT_READY", "Only packed orders can be assigned for delivery."],
      RIDER_NOT_AVAILABLE: [404, "RIDER_NOT_AVAILABLE", "Active rider not found."],
    } as const;
    const [status, code, message] = messages[result.kind];
    res.status(status).json({ error: { code, message } });
    return;
  }
  res.json({ data: result.delivery });
});

operationsRouter.patch("/deliveries/:id/status", authorizeRoles("OWNER", "ADMIN", "STAFF"), async (req, res) => {
  const parsed = deliveryStatusSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: { code: "VALIDATION_ERROR", details: parsed.error.flatten().fieldErrors } });
    return;
  }
  const result = await changeDeliveryStatus(req.params.id, parsed.data.status, parsed.data.proofNote);
  if (result.kind === "NOT_FOUND") {
    res.status(404).json({ error: { code: "DELIVERY_NOT_FOUND", message: "Delivery not found." } });
    return;
  }
  if (result.kind === "INVALID_TRANSITION") {
    res.status(409).json({ error: { code: "INVALID_DELIVERY_TRANSITION", message: `Cannot move delivery from ${result.currentStatus} to ${parsed.data.status}.` } });
    return;
  }
  res.json({ data: result.delivery });
});
