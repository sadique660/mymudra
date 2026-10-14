import * as CryptoES from "crypto-es";

const SECRET_KEY = process.env.ENCRYPTION_SECRET || "9dd72b2be898956760c38d3b313cb4069594bfdc7fa66cb4dabcd23e83697056";

export function encryptData<T = any>(data: T): string {
  try {
    const jsonString = JSON.stringify(data);
    const encrypted = CryptoES.AES.encrypt(jsonString, SECRET_KEY).toString();
    return encrypted;
  } catch (error) {
    console.error("Encryption error:", error);
    throw new Error("Failed to encrypt data");
  }
}

export function decryptData<T = any>(encryptedData: string): T {
  try {
    const bytes = CryptoES.AES.decrypt(encryptedData, SECRET_KEY);
    const decryptedString = bytes.toString((CryptoES as any).enc.Utf8);
    return JSON.parse(decryptedString) as T;
  } catch (error) {
    console.error("Decryption error:", error);
    throw new Error("Failed to decrypt data");
  }
}
