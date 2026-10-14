import type { Request, Response, NextFunction } from 'express';
import { randomBytes, createCipheriv, createDecipheriv } from 'crypto';
import { ENV } from '../config/env.js';

// AES-256-GCM config
const ALGORITHM = 'aes-256-gcm';
const VERSION = '1';
const HEADER_NAME = 'x-app-enc';
const HEADER_VALUE = 'aes-gcm-v1';

// ENCRYPTION_SECRET is a hex string (32 bytes -> 64 hex chars)
const key = Buffer.from(ENV.ENCRYPTION_SECRET, 'hex');
const encryptionEnabled = (ENV.MOBILE_ENCRYPTION_ENABLED ?? 'true') === 'true';

if (key.length !== 32) {
  // eslint-disable-next-line no-console
  console.warn('[mobileEncryption] ENCRYPTION_SECRET must be 32 bytes (64 hex chars). Current length:', key.length);
}

interface EncryptedEnvelope {
  v: string;
  iv: string; // base64
  ciphertext: string; // base64 of cipher + authTag
}

export function encryptJson(payload: unknown): EncryptedEnvelope {
  const iv = randomBytes(12); // recommended IV size for GCM
  const cipher = createCipheriv(ALGORITHM, key, iv);

  const json = JSON.stringify(payload);
  const encrypted = Buffer.concat([cipher.update(json, 'utf8'), cipher.final()]);
  const authTag = cipher.getAuthTag();

  const combined = Buffer.concat([encrypted, authTag]);

  return {
    v: VERSION,
    iv: iv.toString('base64'),
    ciphertext: combined.toString('base64'),
  };
}

export function decryptJson(envelope: EncryptedEnvelope): any {
  const { iv, ciphertext } = envelope;
  const ivBuf = Buffer.from(iv, 'base64');
  const combined = Buffer.from(ciphertext, 'base64');

  // Last 16 bytes are authTag
  const authTag = combined.subarray(combined.length - 16);
  const encrypted = combined.subarray(0, combined.length - 16);

  const decipher = createDecipheriv(ALGORITHM, key, ivBuf);
  decipher.setAuthTag(authTag);

  const decrypted = Buffer.concat([decipher.update(encrypted), decipher.final()]);
  const json = decrypted.toString('utf8');
  return JSON.parse(json);
}

// Decrypt request body for encrypted mobile requests
export function decryptMobileBody(req: Request, res: Response, next: NextFunction) {
  try {
    if (!encryptionEnabled) {
      return next();
    }

    // Do not attempt to decrypt GET requests; they typically have no body and
    // we only care about encrypting their responses.
    if (req.method === 'GET') {
      return next();
    }

    const encHeader = req.headers[HEADER_NAME] as string | undefined;
    const isEncrypted = encHeader === HEADER_VALUE;

    if (!isEncrypted) {
      return next();
    }

    if (!req.body || typeof req.body !== 'object') {
      return res.status(400).json({ error: 'Invalid encrypted payload' });
    }

    const envelope = req.body as Partial<EncryptedEnvelope>;
    if (!envelope.ciphertext || !envelope.iv) {
      return res.status(400).json({ error: 'Missing encryption fields' });
    }

    const decrypted = decryptJson(envelope as EncryptedEnvelope);
    (req as any).mobileEncrypted = true;
    req.body = decrypted;

    return next();
  } catch (error) {
    // eslint-disable-next-line no-console
    console.error('[mobileEncryption] Failed to decrypt request:', error);
    return res.status(400).json({ error: 'Failed to decrypt request' });
  }
}

// Encrypt JSON responses for encrypted mobile requests
export function encryptMobileResponse(req: Request, res: Response, next: NextFunction) {
  const originalJson = res.json.bind(res);

  (res as any).json = (body: any) => {
    try {
      if (!encryptionEnabled) {
        return originalJson(body);
      }
      const encHeader = req.headers[HEADER_NAME] as string | undefined;
      const wasEncrypted = encHeader === HEADER_VALUE || (req as any).mobileEncrypted;

      if (!wasEncrypted) {
        return originalJson(body);
      }

      const envelope = encryptJson(body);
      res.setHeader(HEADER_NAME, HEADER_VALUE);
      return originalJson(envelope);
    } catch (error) {
      // eslint-disable-next-line no-console
      console.error('[mobileEncryption] Failed to encrypt response:', error);
      return originalJson({ error: 'Failed to encrypt response' });
    }
  };

  next();
}
