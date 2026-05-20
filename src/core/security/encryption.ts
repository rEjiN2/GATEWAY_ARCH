import crypto from "crypto";
import config from "@config/config";

const CAPTCHA_ENCRYPTION_ALGO = "aes-256-cbc";

const getCaptchaSecret = (): string => {
  if (!config.SECRET_SVG) {
    throw new Error("SECRET_SVG_KEY is not configured");
  }

  return config.SECRET_SVG;
};

const getCaptchaKeyAndIv = (secret: string): { key: Buffer; iv: Buffer } => {
  const key = crypto.createHash("sha256").update(secret).digest();
  const iv = crypto.createHash("md5").update(secret).digest();

  return { key, iv };
};

export const encryptCaptcha = (text: string, timestamp: number): string => {
  const data = `${text}|${timestamp}`;
  const { key, iv } = getCaptchaKeyAndIv(getCaptchaSecret());

  const cipher = crypto.createCipheriv(CAPTCHA_ENCRYPTION_ALGO, key, iv);
  let encrypted = cipher.update(data, "utf8", "hex");
  encrypted += cipher.final("hex");

  return encrypted;
};
