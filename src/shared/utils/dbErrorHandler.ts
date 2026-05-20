interface DBError {
  name?: string;
  code?: number;
  message: string;
  keyPattern?: Record<string, number>;
  errors?: Record<string, { message: string }>;
  isMongooseError?: boolean;
  stack?: string;
}

const isDBError = (error: unknown): error is DBError => {
  if (!error || typeof error !== "object") return false;
  const err = error as DBError;
  return (
    err.name === "MongoError" ||
    err.name === "MongoServerError" ||
    err.isMongooseError === true
  );
};

const getDBErrorMessage = (error: unknown): string | null => {
  if (!isDBError(error)) return null;

  try {
    const { code, message, keyPattern, errors } = error;

    switch (code) {
      case 11000: {
        const duplicateField = keyPattern
          ? Object.keys(keyPattern)[0]
          : "field";
        return `Duplicate entry. This ${duplicateField} already exists!`;
      }

      default:
        if (error.name === "ValidationError") {
          const fields = Object.values(errors || {}).map((e) => e.message);
          return fields.length ? fields.join(", ") : "Validation failed!";
        }

        return message || "A database error occurred!";
    }
  } catch (err) {
    return "An unexpected database error occurred!";
  }
};

export { isDBError, getDBErrorMessage };
