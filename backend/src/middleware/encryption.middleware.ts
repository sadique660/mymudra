import type { Request, Response, NextFunction } from "express";
import { encryptData, decryptData } from "../shared/utils/cryptoUtils.js";

/**
 * Encryption middleware
 * - If request has header `x-encrypted: 1` and body { payload }, decrypts it to req.body
 * - If request has header `x-encrypted: 1`, it will encrypt res.json output to { payload }
 */
export function encryptionMiddleware(req: Request, res: Response, next: NextFunction) {
  const wantsEncryption = String(req.headers["x-encrypted"] || "0") === "1";

  // Decrypt incoming body if present
  if (wantsEncryption && req.body && typeof req.body === "object" && "payload" in req.body) {
    try {
      const decrypted = decryptData((req.body as any).payload);
      req.body = decrypted;
    } catch (e) {
      return res.status(400).json({ error: "Invalid encrypted payload" });
    }
  }

  if (!wantsEncryption) return next();

  // Wrap res.json to encrypt outgoing payloads
  const originalJson = res.json.bind(res);
  (res as any).json = (data: any) => {
    try {
      const encrypted = encryptData(data);
      res.setHeader("x-encrypted", "1");
      return originalJson({ payload: encrypted });
    } catch (e) {
      return originalJson({ error: "Failed to encrypt response" });
    }
  };

  next();
}
