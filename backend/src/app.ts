import express from "express";
import cors from "cors";
import helmet from "helmet";
import morgan from "morgan";
import cookieParser from "cookie-parser";
import { ENV } from "./config/env.js";
import { PrismaClient } from "@prisma/client";
import { getISTDate } from "./shared/utils/timezone.js";
import { errorHandler } from "./middleware/error.middleware.js";
import { requestLogger } from "./middleware/requestLogger.js";
import { jwtAuth } from "./middleware/jwtAuth.js";
// import { encryptionMiddleware } from './middleware/encryption.middleware.js';
import {
  decryptMobileBody,
  encryptMobileResponse,
} from "./middleware/mobileEncryption.js";
import { authLimiter, generalLimiter } from "./middleware/rateLimit.js";
// Import route modules here as they are created
import authWebRoutes from "./modules/auth/web/routes.js";
import authMobileRoutes from "./modules/auth/mobile/routes.js";
import usersWebRoutes from "./modules/users/web/routes.js";
import usersMobileRoutes from "./modules/users/mobile/routes.js";
import leadsWebRoutes from "./modules/leads/web/routes.js";
import leadsMobileRoutes from "./modules/leads/mobile/routes.js";
import rolesWebRoutes from "./modules/roles/web/routes.js";
import rolesMobileRoutes from "./modules/roles/mobile/routes.js";
import clientLoginsWebRoutes from "./modules/client-logins/web/routes.js";
import clientLoginsMobileRoutes from "./modules/client-logins/mobile/clientLoginsMobile.routes.js";
import attendanceWebRoutes from "./modules/attendance/web/routes.js";
import attendanceMobileRoutes from "./modules/attendance/mobile/routes.js";
import reportsRoutes from "./modules/reports/reports.routes.js";
import webReportsRoutes from "./modules/reports/web/routes.js";
import adminRoutes from "./modules/admin/admin.routes.js";
import dashboardRoutes from "./modules/dashboard/dashboard.routes.js";
import galleryRoutes from "./modules/gallery/web/routes.js";
import fieldVisitsWebRoutes from "./modules/field-visits/web/fieldVisitsWeb.routes.js";
import fieldVisitsMobileRoutes from "./modules/field-visits/mobile/fieldVisitsMobile.routes.js";
import importsRoutes from "./modules/imports/imports.routes.js";
import loanTypesWebRoutes from "./modules/loan-types/web/routes.js";
import loanTypesMobileRoutes from "./modules/loan-types/mobile/routes.js";
import workLocationsRoutes from "./modules/work-locations/workLocations.routes.js";
import locationsWebRoutes from "./modules/locations/web/routes.js";
import locationsMobileRoutes from "./modules/locations/mobile/routes.js";
import logsRoutes from "./modules/logs/logs.routes.js";
import partnerBanksWebRoutes from "./modules/partner-banks/web/routes.js";
import partnerBanksMobileRoutes from "./modules/partner-banks/mobile/routes.js";
import smsWebRoutes from "./modules/sms/web/routes.js";
import smsMobileRoutes from "./modules/sms/mobile/routes.js";
import interestedClientsRoutes from "./modules/interested-clients/web/routes.js";
import conversionReportsRoutes from "./modules/conversion-reports/mobile/conversionReports.routes.js";
import { setupPasswordRoutes } from "./modules/password-update/web/index.js";
import contactFormRoutes from "./modules/contact-form/contact-form.routes.js";
// etc.

const app = express();

const prisma = new PrismaClient();

// Security middlewares
app.use(
  helmet({
    // Allow static assets like images to be loaded from other origins (e.g. frontend at localhost:3000)
    crossOriginResourcePolicy: { policy: "cross-origin" },
  })
);

// CORS configuration
const corsOptions = {
  origin: true, // Allow all origins
  credentials: true,
  exposedHeaders: ["x-app-enc"],
};
app.use(cors(corsOptions));

// Body parsing
app.use(express.json({ limit: "10mb" }));
app.use(express.urlencoded({ extended: true, limit: "10mb" }));
app.use(cookieParser());

// Encryption middleware (application-level) for mobile APIs will be applied only on /api/mobile/*

// Logging
app.use(morgan("combined"));
app.use(requestLogger);

// API routes
app.get("/health", (req, res) => {
  res.status(200).json({ status: "OK", timestamp: getISTDate().toISOString() });
});
app.get("/", (req, res) => {
  res.status(200).json({
    message: "Backend API is running",
    version: "1.0.0",
  });
});

// Serve static uploads with full CORS support
app.use(
  "/uploads",
  (req, res, next) => {
    const requestOrigin = req.headers.origin as string | undefined;
    if (requestOrigin) {
      res.header("Access-Control-Allow-Origin", requestOrigin);
      res.header("Vary", "Origin");
    } else {
      res.header("Access-Control-Allow-Origin", "*");
    }
    res.header("Access-Control-Allow-Methods", "GET, OPTIONS");
    res.header("Access-Control-Allow-Headers", "Content-Type, Authorization");
    res.header("Access-Control-Expose-Headers", "Content-Length");

    // Set proper content type for images
    if (req.path.endsWith(".avif")) {
      res.type("image/avif");
    }

    next();
  },
  express.static("uploads")
);

// Mount module routes here
// Apply mobile encryption only for /api/mobile/* routes
app.use("/api/mobile", decryptMobileBody, encryptMobileResponse);

app.use("/api/auth", authLimiter, authWebRoutes);
app.use("/api/mobile/auth", authLimiter, authMobileRoutes);
app.use("/api/users", generalLimiter, usersWebRoutes);
app.use("/api/mobile/users", generalLimiter, usersMobileRoutes);
// Public leads endpoint has a stricter rate limit to prevent abuse (e.g. bots hitting contact form)
app.use("/api/leads", leadsWebRoutes);
app.use("/api/mobile/leads", generalLimiter, leadsMobileRoutes);
app.use("/api/roles", generalLimiter, rolesWebRoutes);
app.use("/api/mobile/roles", generalLimiter, rolesMobileRoutes);
app.use("/api/client-logins", clientLoginsWebRoutes);
app.use("/api/mobile/client-logins", authLimiter, clientLoginsMobileRoutes);
app.use("/api/web/attendance", generalLimiter, attendanceWebRoutes);
app.use("/api/mobile/attendance", generalLimiter, attendanceMobileRoutes);
app.use("/api/reports", generalLimiter, reportsRoutes);
app.use("/api/web/reports", generalLimiter, webReportsRoutes);
app.use("/api/work-locations", generalLimiter, workLocationsRoutes);
app.use("/api/admin", generalLimiter, adminRoutes);
app.use("/api/dashboard", generalLimiter, dashboardRoutes);
app.use("/api/gallery", generalLimiter, galleryRoutes);
app.use("/api/field-visits", generalLimiter, fieldVisitsWebRoutes);
app.use("/api/mobile/field-visits", generalLimiter, fieldVisitsMobileRoutes);
app.use("/api/imports", generalLimiter, importsRoutes);
app.use("/api/loan-types", generalLimiter, loanTypesWebRoutes);
app.use("/api/mobile/loan-types", generalLimiter, loanTypesMobileRoutes);
app.use("/api/locations", generalLimiter, locationsWebRoutes);
app.use("/api/mobile/locations", generalLimiter, locationsMobileRoutes);
app.use("/api/logs", generalLimiter, logsRoutes);
app.use("/api/partner-banks", generalLimiter, partnerBanksWebRoutes);
app.use("/api/mobile/partner-banks", generalLimiter, partnerBanksMobileRoutes);
app.use("/api/sms", generalLimiter, smsWebRoutes);
app.use("/api/mobile/sms", generalLimiter, smsMobileRoutes);
app.use("/api/interested-clients", generalLimiter, interestedClientsRoutes);
app.use(
  "/api/mobile/conversion-reports",
  generalLimiter,
  conversionReportsRoutes
);
app.use("/api/password", generalLimiter, setupPasswordRoutes(prisma));
app.use("/api/contact-form", contactFormRoutes);
// etc.

// Error handling (must be last)
app.use(errorHandler);

// 404 handler (catch-all)
app.use((req, res) => {
  res.status(404).json({ message: "Route not found" });
});

export default app;
