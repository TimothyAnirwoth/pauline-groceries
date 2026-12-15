import "dotenv/config";
import bcrypt from "bcryptjs";
import { prisma } from "../lib/prisma.js";

const email = process.env.STAFF_EMAIL?.trim().toLowerCase();
const name = process.env.STAFF_NAME?.trim();
const password = process.env.STAFF_PASSWORD;
const role = process.env.STAFF_ROLE ?? "OWNER";

if (!email || !name || !password || password.length < 12) {
  console.error("Set STAFF_EMAIL, STAFF_NAME and STAFF_PASSWORD (at least 12 characters).");
  process.exitCode = 1;
} else if (!["OWNER", "ADMIN", "STAFF"].includes(role)) {
  console.error("STAFF_ROLE must be OWNER, ADMIN or STAFF.");
  process.exitCode = 1;
} else {
  try {
    const passwordHash = await bcrypt.hash(password, 12);
    const user = await prisma.user.create({
      data: { email, name, passwordHash, role: role as "OWNER" | "ADMIN" | "STAFF" },
      select: { id: true, email: true, name: true, role: true },
    });
    console.info("Staff account created:", user);
  } catch (error) {
    console.error("Could not create staff account. The email may already exist.", error);
    process.exitCode = 1;
  } finally {
    await prisma.$disconnect();
  }
}
