/**
 * MongoDB injection prevention
 * Checks for dangerous MongoDB operators and patterns
 */

/**
 * Check if a value contains MongoDB operators
 * @param value - Value to check
 * @returns True if contains MongoDB operators
 */
function containsMongoOperators(value: unknown): boolean {
  if (typeof value === "string") {
    const mongoOperators = [
      "$where",
      "$regex",
      "$ne",
      "$gt",
      "$gte",
      "$lt",
      "$lte",
      "$in",
      "$nin",
      "$exists",
      "$type",
    ];
    return mongoOperators.some((op) => value.includes(op));
  }

  if (typeof value === "object" && value !== null) {
    const keys = Object.keys(value);
    return keys.some((key) => key.startsWith("$"));
  }

  return false;
}

interface SanitizationResult {
  isValid: boolean;
  message?: string;
}

/**
 * Recursively sanitize an object
 * @param obj - Object to sanitize
 * @param path - Current path for error reporting
 * @returns Sanitization result
 */
function sanitizeObject(
  obj: unknown,
  path: string = "root"
): SanitizationResult {
  if (obj === null || obj === undefined) {
    return { isValid: true };
  }

  if (
    typeof obj === "string" ||
    typeof obj === "number" ||
    typeof obj === "boolean"
  ) {
    if (containsMongoOperators(obj)) {
      return {
        isValid: false,
        message: `Potential MongoDB injection detected at ${path}: ${JSON.stringify(
          obj
        )}`,
      };
    }
    return { isValid: true };
  }

  if (Array.isArray(obj)) {
    for (let i = 0; i < obj.length; i++) {
      const result = sanitizeObject(obj[i], `${path}[${i}]`);
      if (!result.isValid) {
        return result;
      }
    }
    return { isValid: true };
  }

  if (typeof obj === "object") {
    const keys = Object.keys(obj);

    for (const key of keys) {
      if (key.startsWith("$")) {
        return {
          isValid: false,
          message: `MongoDB operator detected in key at ${path}.${key}`,
        };
      }

      const result = sanitizeObject(
        (obj as Record<string, unknown>)[key],
        `${path}.${key}`
      );
      if (!result.isValid) {
        return result;
      }
    }

    return { isValid: true };
  }

  return { isValid: true };
}

interface MongoSanitizationResult {
  status: boolean;
  message: string;
}

/**
 * Check if MongoDB sanitization passes
 * @param data - Data to check
 * @returns Result with status and message
 */
export function isMongoSanitizationPassed(
  data: unknown
): MongoSanitizationResult {
  try {
    const result = sanitizeObject(data);

    if (result.isValid) {
      return { status: true, message: "Sanitization passed" };
    } else {
      return {
        status: false,
        message: result.message || "Sanitization failed",
      };
    }
  } catch (error) {
    const errorMessage =
      error instanceof Error ? error.message : "Unknown error";
    return {
      status: false,
      message: `Sanitization error: ${errorMessage}`,
    };
  }
}

export { containsMongoOperators, sanitizeObject };
