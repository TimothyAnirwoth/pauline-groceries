import type { NextFunction, Request, Response } from "express";
import jwt from "jsonwebtoken";
import { env } from "../config/env.js";
import { prisma } from "../lib/prisma.js";

export type StaffIdentity = {
  id: string;
  email: string;
  name: string;
  role: "OWNER" | "ADMIN" | "STAFF";
};

export async function requireStaff(req: Request, res: Response, next: NextFunction) {
  const authorization = req.header("authorization");
  const token = authorization?.startsWith("Bearer ")
    ? authorization.slice("Bearer ".length)
    : null;

  if (!token) {
    res.status(401).json({ error: { code: "UNAUTHORIZED", message: "Staff sign-in required." } });
    return;
  }

  try {
    const payload = jwt.verify(token, env.JWT_SECRET);
    if (typeof payload === "string" || !payload.sub) {
      res.status(401).json({ error: { code: "INVALID_TOKEN", message: "Invalid access token." } });
      return;
    }

    const user = await prisma.user.findUnique({ where: { id: payload.sub } });
    if (!user || !user.isActive) {
      res.status(401).json({ error: { code: "ACCOUNT_UNAVAILABLE", message: "This staff account is unavailable." } });
      return;
    }

    res.locals.staffUser = {
      id: user.id,
      email: user.email,
      name: user.name,
      role: user.role,
    } satisfies StaffIdentity;
    next();
  } catch {
    res.status(401).json({ error: { code: "INVALID_TOKEN", message: "Invalid or expired access token." } });
  }
}
