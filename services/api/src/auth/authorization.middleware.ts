import type { NextFunction, Request, Response } from "express";
import type { StaffIdentity } from "./auth.middleware.js";

export type StaffRole = StaffIdentity["role"];

export function authorizeRoles(...allowedRoles: StaffRole[]) {
  return (_req: Request, res: Response, next: NextFunction) => {
    const staffUser = res.locals.staffUser as StaffIdentity | undefined;

    if (!staffUser) {
      res.status(401).json({
        error: { code: "UNAUTHORIZED", message: "Staff sign-in required." },
      });
      return;
    }

    if (!allowedRoles.includes(staffUser.role)) {
      res.status(403).json({
        error: { code: "FORBIDDEN", message: "You do not have permission to perform this action." },
      });
      return;
    }

    next();
  };
}
