import jwt from "jsonwebtoken";
import config from "@config/config";

export class TokenService {
  generateAuthToken(email: string, deviceId: string): string {
    return jwt.sign(
      { email, deviceId },
      config.jwt.secret,
      { expiresIn: `${config.jwt.accessExpirationMinutes}m` }
    );
  }
}

export const tokenService = new TokenService();
