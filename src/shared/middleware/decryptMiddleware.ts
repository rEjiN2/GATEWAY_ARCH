import CryptoJS from "crypto-js";
import NodeRSA from "node-rsa";
import { Request, Response, NextFunction } from "express";
import { getPrivateKey } from "@utils/keyManager";
import { isMongoSanitizationPassed } from "./mongoSanitize";
import { returnError, returnServerError } from "@utils/response.utils";
import { encryptionScheme } from "@config/crypto";

let rsa: NodeRSA;

try {
  rsa = new NodeRSA(getPrivateKey());
  rsa.setOptions({ environment: "browser" });
  rsa.setOptions({ encryptionScheme });
  console.log("✅ RSA initialized for decryption");
} catch (error) {
  const message = error instanceof Error ? error.message : String(error);
  console.error("❌ Failed to initialize RSA:", message);
  throw error;
}

interface DecryptRequestBody {
  alphaXyz?: string;
  sigmaBlt?: string;
  kappaRmn?: string;
}

interface DecryptionInfo {
  decryptedAt: Date;
  processingTime: number;
}

declare global {
  namespace Express {
    interface Request {
      decryptionInfo?: DecryptionInfo;
    }
  }
}

const decryptMiddleware = (
  req: Request<unknown, unknown, DecryptRequestBody>,
  res: Response,
  next: NextFunction
): void => {
  if (req.method === "GET") {
    return next();
  }

  // If no body or body doesn't have encrypted fields, pass through without decryption
  if (!req.body || typeof req.body !== "object") {
    return next();
  }

  const { alphaXyz, sigmaBlt, kappaRmn } = req.body;

  // If encrypted fields are missing, pass through without decryption
  if (!alphaXyz || !sigmaBlt || !kappaRmn) {
    return next();
  }

  const startTime = Date.now();

  try {

    console.log("🔓 Decrypting RSA components...");

    let aesKeyBase64: string | null = null;
    let aesIvBase64: string | null = null;

    try {
      if (!rsa) {
        throw new Error("RSA instance is not initialized");
      }

      aesKeyBase64 = rsa.decrypt(alphaXyz, "utf8");
      aesIvBase64 = rsa.decrypt(sigmaBlt, "utf8");
    } catch (rsaError) {
      const message = rsaError instanceof Error ? rsaError.message : String(rsaError);
      console.error("❌ RSA decryption failed:", message);
      return returnError(
        res,
        "Failed to decrypt encryption keys. Invalid RSA encrypted data",
        400
      );
    }

    if (!aesKeyBase64 || !aesIvBase64) {
      console.error("❌ Decrypted keys are empty");
      return returnError(
        res,
        "Failed to decrypt encryption keys. Decrypted keys are empty",
        400
      );
    }

    let aesKey: CryptoJS.lib.WordArray;
    let aesIv: CryptoJS.lib.WordArray;

    try {
      aesKey = CryptoJS.enc.Base64.parse(aesKeyBase64);
      aesIv = CryptoJS.enc.Base64.parse(aesIvBase64);
    } catch (error) {
      const message = error instanceof Error ? error.message : "Unknown error";
      console.error("❌ Failed to parse AES key/IV:", message);
      return returnError(
        res,
        "Invalid encryption key format Failed to parse AES key or IV",
        400
      );
    }

    console.log("🔓 Decrypting AES data...");

    let decryptedData: string;

    try {
      const bytes = CryptoJS.AES.decrypt(kappaRmn as string, aesKey, {
        iv: aesIv,
        mode: CryptoJS.mode.CBC,
        padding: CryptoJS.pad.Pkcs7,
      });
      decryptedData = bytes.toString(CryptoJS.enc.Utf8);
    } catch (error) {
      const message = error instanceof Error ? error.message : "Unknown error";
      console.error("❌ AES decryption failed:", message);
      return returnError(
        res,
        "Failed to decrypt data AES decryption failed.",
        400
      );
    }

    if (!decryptedData) {
      console.error("❌ Decrypted data is empty");
      return returnError(
        res,
        "Decryption resulted in empty data.The decrypted content is empty or invalid",
        400
      );
    }

    let parsedData: unknown;

    try {
      parsedData = JSON.parse(decryptedData);
    } catch (error) {
      const message = error instanceof Error ? error.message : "Unknown error";
      console.error("❌ JSON parsing failed:", message);
      return returnError(
        res,
        "Invalid decrypted data format. Decrypted data is not valid JSON",
        400
      );
    }

    console.log("🛡️  Running MongoDB sanitization...");
    const sanitizationResult = isMongoSanitizationPassed(parsedData);

    if (!sanitizationResult.status) {
      console.warn("⚠️ MongoDB sanitization failed:", sanitizationResult.message);
      return returnError(
        res,
        `Security validation failed. ${sanitizationResult.message}`,
        400
      );
    }

    req.body = parsedData as Record<string, unknown>;
    req.decryptionInfo = {
      decryptedAt: new Date(),
      processingTime: Date.now() - startTime,
    };

    console.log(`✅ Decryption successful (${Date.now() - startTime}ms)`);

    next();
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unknown error";
    console.error("❌ Unexpected decryption error:", error);
    return returnServerError(res, "Internal decryption error", message);
  }
};

export default decryptMiddleware;