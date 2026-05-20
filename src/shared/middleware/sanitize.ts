import xss from "xss";
import { Request, Response, NextFunction } from "express";

const sanitizeData = (req: Request, _res: Response, next: NextFunction): void => {
  const sanitize = (value: any, key?: string): any => {
    // Skip sanitization for encrypted data fields (they are base64 and will be decrypted)
    if (key && (key === "alphaXyz" || key === "sigmaBlt" || key === "kappaRmn")) {
      return value; // Don't sanitize encrypted data
    }
    
    if (typeof value === "string") {
      return xss(value);
    } else if (typeof value === "object" && value !== null) {
      // Create a new object to avoid mutating read-only properties
      const sanitized: any = Array.isArray(value) ? [] : {};
      for (const key in value) {
        if (value.hasOwnProperty(key)) {
          sanitized[key] = sanitize(value[key], key);
        }
      }
      return sanitized;
    }
    return value;
  };

  // Sanitize body (mutable)
  if (req.body) {
    req.body = sanitize(req.body);
  }

  // Sanitize params (mutable)
  if (req.params) {
    req.params = sanitize(req.params) as typeof req.params;
  }

  // Note: req.query is read-only in Express 5, so we cannot sanitize it directly
  // Query parameters are typically URL-encoded and less vulnerable to XSS
  // If query sanitization is needed, it should be handled at the route level
  // or by using a custom query parser middleware

  next();
};

export default sanitizeData;