import type { Request, Response, NextFunction } from "express";
import { logger } from "../shared/utils/logger.js";

export function errorHandler(err: any, _req: Request, res: Response, _next: NextFunction) {
    logger.error(err);
    const status = err?.status || 500;
    const message = err?.message || "Internal server error";
    res.status(status).json({ error: message });
}
