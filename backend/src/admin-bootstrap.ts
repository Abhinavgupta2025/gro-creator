import { randomBytes, createHash } from "node:crypto";
import { hash } from "@node-rs/argon2";
import { prisma } from "./config/prisma.js";

function arg(name: string): string | null {
  const i = process.argv.indexOf(`--${name}`);
  return i > -1 ? process.argv[i + 1] ?? null : null;
}

function sha256(val: string): string {
  return createHash("sha256").update(val).digest("hex");
}

async function main() {
  const email = arg("email")?.trim().toLowerCase();
  const name = arg("name")?.trim();

  if (!email || !name) {
    console.error('Usage: npm run admin:bootstrap -- --email <email> --name "<name>"');
    process.exit(1);
  }

  const existingAdmin = await prisma.user.findFirst({
    where: { role: "ADMIN" },
  });

  if (existingAdmin) {
    console.error("A SUPER_ADMIN / ADMIN already exists. Existing admin:", existingAdmin.email);
    console.error("Invite further staff from the admin console.");
    process.exit(1);
  }

  const token = randomBytes(32).toString("base64url");
  const tokenHash = sha256(token);
  const tempPassword = randomBytes(24).toString("hex");
  const tempHash = await hash(tempPassword, {
    algorithm: 2,
    memoryCost: 19_456,
    timeCost: 2,
    parallelism: 1,
  });

  const baseUrl = process.env.APP_BASE_URL || "http://localhost:3000";

  const user = await prisma.user.upsert({
    where: { email },
    update: {
      name,
      role: "ADMIN",
    },
    create: {
      email,
      name,
      passwordHash: tempHash,
      role: "ADMIN",
    },
  });

  await prisma.authToken.create({
    data: {
      userId: user.id,
      purpose: "STAFF_INVITE",
      tokenHash,
      expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000), // 24 hours
    },
  });

  await prisma.auditLog.create({
    data: {
      action: "USER_SIGNED_UP",
      entityType: "USER",
      entityId: user.id,
      metadata: {
        userId: user.id,
        email: user.email,
        name: user.name,
        role: "ADMIN",
        note: "staff.bootstrap",
      },
    },
  });

  const link = `${baseUrl}/admin/login?invite=${token}`;
  console.log("\n=======================================================");
  console.log("One-time admin setup link (valid 24 hours).");
  console.log("Open it to access and configure the admin account:\n");
  console.log(link);
  console.log("=======================================================\n");

  await prisma.$disconnect();
}

main().catch(async (e) => {
  console.error("Bootstrap error:", e.message);
  await prisma.$disconnect();
  process.exit(1);
});
