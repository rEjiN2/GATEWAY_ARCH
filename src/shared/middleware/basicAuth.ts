import { Request, Response, NextFunction } from "express";
import config from "../../config/config";

const basicAuthMiddleware = (
  req: Request,
  res: Response,
  next: NextFunction
): void => {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith("Basic ")) {
    res.status(401).json({
      status: false,
      message: "Unauthorized: Basic authentication required",
    });
    return;
  }

  const base64Credentials = authHeader.split(" ")[1];
  if (!base64Credentials) {
    res.status(401).json({
      status: false,
      message: "Unauthorized: Invalid authorization header format",
    });
    return;
  }
  const credentials = Buffer.from(base64Credentials, "base64").toString(
    "ascii"
  );
  const [username, password] = credentials.split(":");

  if (
    username === config.BASIC_AUTH.username &&
    password === config.BASIC_AUTH.password
  ) {
    next();
  } else {
    res.status(401).json({
      status: false,
      message: "Unauthorized: Invalid credentials",
    });
  }
};

export { basicAuthMiddleware };
