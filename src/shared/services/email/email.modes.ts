import type { EmailModes, ModeResult } from "./email.types";

export const modes: EmailModes = {
  register: (to: string, name: string, otp: string): ModeResult => ({
    id: "d-d0437a51b0284c4b909c8938b8039654",
    subject: `OTP: ${otp} - Account Verification For Al Qaryah Auctions`,
    body: `OTP: ${otp}, Dear ${name}, Welcome to Al Qaryah Auctions! Verify your contact number by using the above Verification Code (OTP).`,
    message: `Registration email has been sent successfully to: ${to}`,
    simple: false,
    template: true,
    sms: true,
  }),
};
