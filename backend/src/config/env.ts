import dotenv from "dotenv";
import { getDatabaseUrl } from "./databaseUrl.js";

dotenv.config();

export const ENV = {
    PORT: process.env.PORT ?? "8000",
    NODE_ENV: process.env.NODE_ENV ?? "development",
    DATABASE_URL: getDatabaseUrl(),
    FRONTEND_URL: process.env.FRONTEND_URL ?? "http://localhost:3000",
    ADMIN_EMAIL: process.env.ADMIN_EMAIL ?? "admin@example.com",
    ADMIN_NAME: process.env.ADMIN_NAME ?? "Admin",
    ADMIN_PHONE: process.env.ADMIN_PHONE ?? 9876543210,
    ADMIN_PASSWORD: process.env.ADMIN_PASSWORD ?? "admin123",
    ADMIN_DOB: process.env.ADMIN_DOB ?? "1990-01-01",
    JWT_SECRET: process.env.JWT_SECRET ?? "a-very-long-random-secret-change-me",
    JWT_REFRESH_SECRET: process.env.JWT_REFRESH_SECRET ?? "random-secret-key",
    ACCESS_TOKEN_EXPIRES_IN: process.env.ACCESS_TOKEN_EXPIRES_IN ?? "15m",         // access token lifetime
    REFRESH_TOKEN_EXPIRES_DAYS: process.env.REFRESH_TOKEN_EXPIRES_DAYS ?? "30",       // refresh lifetime in days
    REFRESH_TOKEN_COOKIE_NAME: process.env.REFRESH_TOKEN_COOKIE_NAME ?? "refresh_token",
    COOKIE_DOMAIN: process.env.COOKIE_DOMAIN ?? "",                      // optional
    COOKIE_SECURE: process.env.COOKIE_SECURE ?? (process.env.NODE_ENV === "production" ? "true" : "false"),
    // CORS
    CORS_ANY: process.env.CORS_ANY ?? (process.env.NODE_ENV === "development" ? "true" : "false"),
    CORS_ORIGIN: process.env.CORS_ORIGIN ?? "",

    ENCRYPTION_SECRET: process.env.ENCRYPTION_SECRET ?? "9dd72b2be898956760c38d3b313cb4069594bfdc7fa66cb4dabcd23e83697056",
    MOBILE_ENCRYPTION_ENABLED: process.env.MOBILE_ENCRYPTION_ENABLED ?? "true",

    HARD_DELETE_LEADS: process.env.HARD_DELETE_LEADS ?? "false",
}
