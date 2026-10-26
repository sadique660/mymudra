import { PrismaClient } from "@prisma/client";
import { ENV } from "../../config/env.js";

const globalForPrisma = global as unknown as { prisma: PrismaClient };

export const prisma =
  globalForPrisma.prisma ||
  new PrismaClient({
    log: ["query", "error", "warn"], // helpful for dev
    datasources: {
      db: {
        url: ENV.DATABASE_URL,
      },
    },
  });

if (process.env.NODE_ENV !== "production") globalForPrisma.prisma = prisma;

// Ensure connection is established
prisma.$connect()
  .then(() => {
    console.log("✅ Database connected successfully");
  })
  .catch((error: any) => {
    console.error("❌ Failed to connect to database:", error);
    console.error("Database URL:", process.env.DATABASE_URL ? "Set" : "Not set");
  });
