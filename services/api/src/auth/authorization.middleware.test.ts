import assert from "node:assert/strict";
import test from "node:test";
import type { Request, Response } from "express";
import { authorizeRoles } from "./authorization.middleware.js";

function runAuthorization(role: "OWNER" | "ADMIN" | "STAFF" | undefined, allowed: ("OWNER" | "ADMIN" | "STAFF")[]) {
  let statusCode = 200;
  let responseBody: unknown;
  let nextCalled = false;

  const res = {
    locals: role ? { staffUser: { id: "staff-1", email: "staff@example.com", name: "Staff", role } } : {},
    status(code: number) {
      statusCode = code;
      return this;
    },
    json(body: unknown) {
      responseBody = body;
      return this;
    },
  } as unknown as Response;

  authorizeRoles(...allowed)({} as Request, res, (() => { nextCalled = true; }) as never);

  return { statusCode, responseBody, nextCalled };
}

test("allows a role explicitly listed", () => {
  assert.equal(runAuthorization("ADMIN", ["OWNER", "ADMIN"]).nextCalled, true);
});

test("rejects a role not listed", () => {
  const result = runAuthorization("STAFF", ["OWNER", "ADMIN"]);
  assert.equal(result.statusCode, 403);
  assert.equal(result.nextCalled, false);
});

test("rejects requests without an authenticated staff identity", () => {
  const result = runAuthorization(undefined, ["OWNER"]);
  assert.equal(result.statusCode, 401);
  assert.equal(result.nextCalled, false);
});
