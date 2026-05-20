const crypto = require("crypto");
import config from "@config/config";
import { AWS_BUCKET, DATE_FORMATS, EMAIL_CONFIG } from "@shared/constants";
import axios from "axios";
import mongoose from "mongoose";
import { format }from "date-fns/format";

/**
 * Common utility functions
 */

/**
 * Check if an array has length (is not empty)
 * @param arr - Array to check
 * @returns true if array exists and has length > 0
 */

export const isArrayWithLength = (arr: any[] | undefined): boolean => {
  return Array.isArray(arr) && arr.length > 0;
};

export const formatToSpecifiedTimezone = (date: Date, timezone: string) => {
  try {
    const formatter = new Intl.DateTimeFormat("sv-SE", {
      timeZone: timezone,
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
      hour12: false,
    });
    const isoDate = formatter.format(date).replace(" ", "T");
    return { formattedTime: formatter.format(date), isoFormattedTime: isoDate };
  } catch (error) {
    return { formattedTime: "", isoFormattedTime: ""};
  }
};

export const generateUniqueId = (byteSize = 32) => {
  return crypto.randomBytes(byteSize).toString("hex");
};

export const getMessageID = (messageId: string) => {
  return `<${messageId}@${config.EMAIL_DOMAIN}>`;
};

export const downloadFileFromURL = async (fileUrl : string) => {
  try {
    if(fileUrl.includes(config.MEDIA_PATH) && fileUrl.includes(AWS_BUCKET.FILE_URL)){
      const response = await axios.get(fileUrl, { responseType: "arraybuffer", timeout: 10000 });
      const buffer = Buffer.from(response.data, "binary");
      return buffer.toString("base64");
    }else{
      throw new Error("Invalid file URL format");
    }
  } catch (error) {
    throw new Error("Failed to download file")
  }
}

export const todayDate = (formate : string = DATE_FORMATS.ISO8601) => {
  const date = new Date();
  const formattedDate = format(date, formate);
  return formattedDate;
}

export const isUndefined = (value : any) => value === undefined;

export const isNull = (value : any) => value === null;

export const isBoolean = (value : any) => typeof value === "boolean";

export const isEmptyString = (value: any) => typeof value === "string" && value.trim() === "";

export const isEmptyArray = (value: any) => Array.isArray(value) && value.length === 0;

export const isEmptyObject = (value: any) => value && typeof value === "object" && !Array.isArray(value) && Object.keys(value).length === 0 && !(value instanceof mongoose.Types.ObjectId);

export const checkRequiredArguments =( ...args: any[]): boolean => {
 return args.every((arg)=> !isUndefined(arg) && !isNull(arg) && !isEmptyString(arg) && !isEmptyArray(arg) && !isEmptyObject(arg));
}

export const isValidEmail = (email : string) => {
  if (!checkRequiredArguments(email)) return;
  const regex = /^[a-zA-Z0-9._-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,4}$/;
  return regex.test(email);
};

export const isEmailDomainAllowed = (email: string) => {
  const domain = email.split("@")[1];
  return !EMAIL_CONFIG.restrictedEmailDomains.includes(`@${domain}`);
};
