import { FindOne, FindOneWithKey } from "@core/database";
import { logger } from "@core/logger";
import { DOCUMENT_PREFIXES } from "@shared/constants";
import { ContactUs, IContactUs } from "../../models/Contact-us";
import { Order } from "../../models/Order";
import { User } from "../../models/User";
import { Voucher } from "../../models/Voucher";

interface PrefixedNumberParts {
  prefix: string;
  number: number;
}

interface UniqueVoucherNumberParams {
  name: string;
  prefix: string;
  latestDocumentNumber?: string | null;
}

export const extractStringAndNumber = (
  input: string,
): PrefixedNumberParts => {
  const match = input.trim().match(/^([A-Z]+)(\d+)$/);

  if (!match) {
    throw new Error(`Invalid unique number format: ${input}`);
  }

  const extractedPrefix = match[1];
  const extractedNumber = match[2];

  if (!extractedPrefix || !extractedNumber) {
    throw new Error(`Invalid unique number format: ${input}`);
  }

  return {
    prefix: extractedPrefix,
    number: Number.parseInt(extractedNumber, 10),
  };
};

export const getUniqueVoucherNo = async ({
  name,
  prefix,
  latestDocumentNumber,
}: UniqueVoucherNumberParams): Promise<string> => {
  try {
    const voucher = await Voucher.findOne({ name });

    const documentValue = latestDocumentNumber
      ? (() => {
          const parsedValue = extractStringAndNumber(latestDocumentNumber);
          return parsedValue.prefix === prefix ? parsedValue.number : 0;
        })()
      : 0;

    const currentValue = Math.max(voucher?.value ?? 0, documentValue);
    const nextValue = currentValue + 1;
    const uniqueNo = `${prefix}${nextValue}`;

    await Voucher.findOneAndUpdate(
      { name },
      {
        name,
        prefix,
        value: nextValue,
        uniqueNo,
      },
      {
        new: true,
        upsert: true,
        setDefaultsOnInsert: true,
      },
    );

    return uniqueNo;
  } catch (error) {
    logger.error(error);
    throw error;
  }
};

export const getContactTicketNo = async (): Promise<string> => {
  const latestTicketDocument = await FindOne<IContactUs>(
    ContactUs,
    {
      ticketNo: {
        $exists: true,
        $nin: ["", null],
      },
    },
    { ticketNo: 1 },
    { createdAt: -1, _id: -1 },
  );
  return getUniqueVoucherNo({
    name: "contact-ticket",
    prefix: DOCUMENT_PREFIXES.CONTACT_TICKET,
    latestDocumentNumber: latestTicketDocument?.ticketNo ?? null,
  });
};

export const getSellerNo = async (): Promise<string> => {
  let latestDoc: string | null = null;
  try {
    latestDoc = await FindOneWithKey(
      User,
      { uniqueIdentifier: { $exists: true, $nin: ["", null] }, userType: { $in: [2, 3] } },
      "uniqueIdentifier",
      { createdAt: -1 },
    );
  } catch {
    latestDoc = null;
  }
  return getUniqueVoucherNo({
    name: "seller",
    prefix: DOCUMENT_PREFIXES.SELLER,
    latestDocumentNumber: latestDoc,
  });
};

export const getOrderNo = async (): Promise<string> => {
  let latestDoc: string | null = null;
  try {
    latestDoc = await FindOneWithKey(
      Order,
      { orderNo: { $exists: true, $nin: ["", null] } },
      "orderNo",
      { createdAt: -1 },
    );
  } catch {
    latestDoc = null;
  }
  return getUniqueVoucherNo({
    name: "order",
    prefix: DOCUMENT_PREFIXES.ORDER,
    latestDocumentNumber: latestDoc,
  });
};

export const getBuyerNo = async (): Promise<string> => {
  let latestDoc: string | null = null;
  try {
    latestDoc = await FindOneWithKey(
      User,
      { uniqueIdentifier: { $exists: true, $nin: ["", null] }, userType: { $in: [4, 5] } },
      "uniqueIdentifier",
      { createdAt: -1 },
    );
  } catch {
    latestDoc = null;
  }
  return getUniqueVoucherNo({
    name: "buyer",
    prefix: DOCUMENT_PREFIXES.BUYER,
    latestDocumentNumber: latestDoc,
  });
};
