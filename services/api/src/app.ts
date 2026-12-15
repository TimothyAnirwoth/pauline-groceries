import cors from "cors";
import express, { type ErrorRequestHandler } from "express";
import helmet from "helmet";
import { env } from "./config/env.js";
import { catalogueRouter } from "./catalogue/catalogue.routes.js";
import { authRouter } from "./auth/auth.routes.js";
import { healthRouter } from "./routes/health.routes.js";
import { adminRouter } from "./admin/admin.routes.js";
import { operationsRouter } from "./operations/operations.routes.js";

export const app = express();

app.disable("x-powered-by");
app.use(helmet());
app.use(cors({ origin: env.CORS_ORIGIN.split(",").map((origin) => origin.trim()) }));
app.use(express.json({ limit: "1mb" }));

app.get("/", (_req, res) => {
  res.json({
    name: "Pauline Groceries API",
    version: "0.1.0",
    documentation: "API documentation will be added with the first business endpoints.",
  });
});

app.use("/api/v1/health", healthRouter);
app.use("/api/v1/auth", authRouter);
app.use("/api/v1/catalogue", catalogueRouter);
app.use("/api/v1/admin", adminRouter);
app.use("/api/v1/admin/operations", operationsRouter);

app.use((_req, res) => {
  res.status(404).json({ error: { code: "NOT_FOUND", message: "Route not found." } });
});

const errorHandler: ErrorRequestHandler = (error, _req, res, _next) => {
  console.error(error);
  res.status(500).json({
    error: { code: "INTERNAL_SERVER_ERROR", message: "An unexpected error occurred." },
  });
};

app.use(errorHandler);