/**
 * Integration tests: PATCH /api/user/update
 *
 * Required env vars (set in .env.test or shell):
 *   TEST_SELLER_EMAIL     default: seller.corporate@test.com
 *   TEST_SELLER_PASSWORD  plaintext password for seller test user
 *   TEST_BUYER_EMAIL      default: buyer.individual@test.com
 *   TEST_BUYER_PASSWORD   plaintext password for buyer test user
 */
import { describe, it, expect, beforeAll } from "vitest";
import { api }     from "../helpers/request";
import { loginAs } from "../helpers/auth";

const SELLER_EMAIL    = process.env["TEST_SELLER_EMAIL"]    ?? "seller.corporate@test.com";
const SELLER_PASSWORD = process.env["TEST_SELLER_PASSWORD"] ?? "";
const BUYER_EMAIL     = process.env["TEST_BUYER_EMAIL"]     ?? "buyer.individual@test.com";
const BUYER_PASSWORD  = process.env["TEST_BUYER_PASSWORD"]  ?? "";

const UPDATE = "/api/user/update";

// ─── Seller suite ────────────────────────────────────────────────────────────

describe("PATCH /api/user/update — seller (userType=3, status=0)", () => {
  let token = "";

  beforeAll(async () => {
    if (!SELLER_PASSWORD) {
      console.warn("TEST_SELLER_PASSWORD not set — seller tests will be skipped");
      return;
    }
    const result = await loginAs(SELLER_EMAIL, SELLER_PASSWORD, 3);
    token = result.token;
  });

  it("401 — no token", async () => {
    const res = await api.patch(UPDATE).send({ name: "No Auth" });
    expect(res.status).toBe(401);
  });

  it("200 — update name", async () => {
    if (!token) return;
    const res = await api.withToken(token).patch(UPDATE).send({ name: "Al Noor Auto LLC Updated" });
    expect(res.status).toBe(200);
    expect(res.body.status).toBe(true);
    expect(res.body.data.name).toBe("Al Noor Auto LLC Updated");
  });

  it("200 — update displayName (valid)", async () => {
    if (!token) return;
    const res = await api.withToken(token).patch(UPDATE).send({ displayName: "Al Noor Motors" });
    expect(res.status).toBe(200);
    expect(res.body.data.displayName).toBe("Al Noor Motors");
  });

  it("400 — reserved displayName keyword", async () => {
    if (!token) return;
    const res = await api.withToken(token).patch(UPDATE).send({ displayName: "ACA Motors" });
    expect(res.status).toBe(400);
  });

  it("200 — update secondary contact", async () => {
    if (!token) return;
    const res = await api.withToken(token).patch(UPDATE).send({
      secondaryPhone      : "501112233",
      secondaryCountryCode: "+971",
      secondaryCountryIso : "AE",
    });
    expect(res.status).toBe(200);
    expect(res.body.data.secondaryPhone).toBe("501112233");
  });

  it("200 — update document URLs", async () => {
    if (!token) return;
    const res = await api.withToken(token).patch(UPDATE).send({
      trnCertificate    : "https://example.com/trn-new.jpg",
      tradeLicense      : "https://example.com/trade-new.jpg",
      eidCertificate    : "https://example.com/eid-new.jpg",
      eidBackCertificate: "https://example.com/eid-back-new.jpg",
      commercialAgreement: "https://example.com/agreement-new.jpg",
    });
    expect(res.status).toBe(200);
    expect(res.body.data.trnCertificate).toBe("https://example.com/trn-new.jpg");
  });

  it("200 — add new bank (no clientId → auto-generates clientId)", async () => {
    if (!token) return;
    const res = await api.withToken(token).patch(UPDATE).send({
      banks: [{
        bankName     : "FAB",
        accountName  : "Al Noor Auto LLC",
        accountNumber: "1122334455",
        ibanNumber   : "AE070030000001122334455",
        ibanLetter   : "https://example.com/iban-fab.pdf",
        isDefault    : false,
      }],
    });
    expect(res.status).toBe(200);
    const newBank = res.body.data.banks.find((b: any) => b.bankName === "FAB");
    expect(newBank).toBeDefined();
    expect(newBank.clientId).toBeTruthy();
  });

  it("200 — update existing bank by clientId", async () => {
    if (!token) return;
    const res = await api.withToken(token).patch(UPDATE).send({
      banks: [{
        clientId     : "6a0ad87293b8aa085c9a9e18",
        bankName     : "ADCB",
        accountName  : "Al Noor Auto LLC",
        accountNumber: "9876543210",
        ibanNumber   : "AE220030000009876543210",
        ibanLetter   : "https://example.com/iban-updated.pdf",
        isDefault    : true,
      }],
    });
    expect(res.status).toBe(200);
    const updated = res.body.data.banks.find((b: any) => b.clientId === "6a0ad87293b8aa085c9a9e18");
    expect(updated?.ibanLetter).toBe("https://example.com/iban-updated.pdf");
  });

  it("200 — delete bank by clientId", async () => {
    if (!token) return;
    const before = await api.withToken(token).patch(UPDATE).send({
      banks: [{
        bankName     : "Temp Bank",
        accountName  : "Al Noor",
        accountNumber: "0000000001",
        ibanNumber   : "AE000000000000000000001",
        isDefault    : false,
      }],
    });
    expect(before.status).toBe(200);
    const tempBank = before.body.data.banks.find((b: any) => b.bankName === "Temp Bank");
    expect(tempBank).toBeDefined();

    const res = await api.withToken(token).patch(UPDATE).send({
      deletedBankIds: [tempBank.clientId],
    });
    expect(res.status).toBe(200);
    const stillExists = res.body.data.banks.find((b: any) => b.clientId === tempBank.clientId);
    expect(stillExists).toBeUndefined();
  });

  it("200 — add bank + delete old simultaneously", async () => {
    if (!token) return;
    const res = await api.withToken(token).patch(UPDATE).send({
      deletedBankIds: ["6a0ad87293b8aa085c9a9e18"],
      banks: [{
        bankName     : "Emirates NBD",
        accountName  : "Al Noor Auto LLC",
        accountNumber: "7788990011",
        ibanNumber   : "AE330260001234567890123",
        ibanLetter   : "https://example.com/iban-enbd.pdf",
        isDefault    : true,
      }],
    });
    expect(res.status).toBe(200);
    const oldBank = res.body.data.banks.find((b: any) => b.clientId === "6a0ad87293b8aa085c9a9e18");
    const newBank = res.body.data.banks.find((b: any) => b.bankName === "Emirates NBD");
    expect(oldBank).toBeUndefined();
    expect(newBank).toBeDefined();
  });

  it("200 — company details + trade licence no", async () => {
    if (!token) return;
    const res = await api.withToken(token).patch(UPDATE).send({
      tradeLicenceNo: "TL-2024-98765",
      companyDetails: { registeredCity: "Dubai", registrationYear: 2019 },
    });
    expect(res.status).toBe(200);
    expect(res.body.data.tradeLicenceNo).toBe("TL-2024-98765");
  });

  it("200 — mark profile completed", async () => {
    if (!token) return;
    const res = await api.withToken(token).patch(UPDATE).send({ isProfileCompleted: true });
    expect(res.status).toBe(200);
    expect(res.body.data.isProfileCompleted).toBe(true);
  });

  it("400 — empty payload", async () => {
    if (!token) return;
    const res = await api.withToken(token).patch(UPDATE).send({});
    expect(res.status).toBe(400);
  });

  it("400 — same email as current (stripped → empty update)", async () => {
    if (!token) return;
    const res = await api.withToken(token).patch(UPDATE).send({ email: SELLER_EMAIL });
    expect(res.status).toBe(400);
  });

  it("200 — immutable fields silently stripped, only mutable field saved", async () => {
    if (!token) return;
    const res = await api.withToken(token).patch(UPDATE).send({
      userType        : 1,
      uniqueIdentifier: "HACKED001",
      creditLimit     : 99999,
      walletAmount    : 50000,
      isEmailVerified : true,
      name            : "Immutable Strip Test",
    });
    expect(res.status).toBe(200);
    expect(res.body.data.name).toBe("Immutable Strip Test");
    expect(res.body.data.userType).toBe(3);
    expect(res.body.data.creditLimit).toBe(0);
  });

  it("409 — email already used by another user", async () => {
    if (!token) return;
    const res = await api.withToken(token).patch(UPDATE).send({ email: BUYER_EMAIL });
    expect(res.status).toBe(409);
  });
});

// ─── Buyer suite ─────────────────────────────────────────────────────────────

describe("PATCH /api/user/update — buyer (userType=4, status=0)", () => {
  let token = "";

  beforeAll(async () => {
    if (!BUYER_PASSWORD) {
      console.warn("TEST_BUYER_PASSWORD not set — buyer tests will be skipped");
      return;
    }
    const result = await loginAs(BUYER_EMAIL, BUYER_PASSWORD, 4);
    token = result.token;
  });

  it("200 — update name", async () => {
    if (!token) return;
    const res = await api.withToken(token).patch(UPDATE).send({ name: "Ahmed Al Rashid Updated" });
    expect(res.status).toBe(200);
    expect(res.body.data.name).toBe("Ahmed Al Rashid Updated");
  });

  it("200 — update display photo + address", async () => {
    if (!token) return;
    const res = await api.withToken(token).patch(UPDATE).send({
      displayPhoto: "https://example.com/avatar-new.jpg",
      address     : "Villa 12, Jumeirah 1, Dubai, UAE",
    });
    expect(res.status).toBe(200);
    expect(res.body.data.displayPhoto).toBe("https://example.com/avatar-new.jpg");
  });

  it("200 — update EID documents", async () => {
    if (!token) return;
    const res = await api.withToken(token).patch(UPDATE).send({
      eidCertificate    : "https://example.com/buyer-eid.jpg",
      eidBackCertificate: "https://example.com/buyer-eid-back.jpg",
    });
    expect(res.status).toBe(200);
    expect(res.body.data.eidCertificate).toBe("https://example.com/buyer-eid.jpg");
  });

  it("200 — add first bank for buyer", async () => {
    if (!token) return;
    const res = await api.withToken(token).patch(UPDATE).send({
      banks: [{
        bankName     : "Mashreq",
        accountName  : "Ahmed Al Rashid",
        accountNumber: "3344556677",
        ibanNumber   : "AE060330000003344556677",
        ibanLetter   : "https://example.com/iban-mashreq.pdf",
        isDefault    : true,
      }],
    });
    expect(res.status).toBe(200);
    const bank = res.body.data.banks.find((b: any) => b.bankName === "Mashreq");
    expect(bank).toBeDefined();
    expect(bank.isDefault).toBe(true);
  });

  it("400 — empty payload", async () => {
    if (!token) return;
    const res = await api.withToken(token).patch(UPDATE).send({});
    expect(res.status).toBe(400);
  });

  it("400 — reserved displayName", async () => {
    if (!token) return;
    const res = await api.withToken(token).patch(UPDATE).send({ displayName: "AQA Buyer" });
    expect(res.status).toBe(400);
  });
});
