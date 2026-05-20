import { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";
import config from "@config/config";

export const clientOptionalAuth = async (
    req: Request,
    _res: Response,
    next: NextFunction
) => {
    try {
        const authHeader = req.headers.authorization;

        if (authHeader?.startsWith("Bearer ")) {
            const token = authHeader.substring(7);
            if (token) {
                try {
                    if (!config.jwt.secret) {
                        throw new Error("JWT secret not configured");
                    }
                    const secret = config.jwt.secret;
                    (req as any).user = jwt.verify(token, secret);
                } catch (err) {
                    // Token is invalid, but we proceed as unauthenticated
                }
            }
        }
        next();
    } catch (error) {
        next();
    }
};
