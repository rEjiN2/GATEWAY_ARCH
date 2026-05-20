export type EmailAddress = string;

export type EmailAttachment = {
  content: string;
  filename: string;
  type?: string;
  disposition?: "attachment" | "inline";
  contentId?: string;
};

export type SendEmailInput = {
  to: EmailAddress | EmailAddress[];
  from: EmailAddress;
  cc?: EmailAddress | EmailAddress[] | null;
  bcc?: EmailAddress | EmailAddress[] | null;
  subject: string;
  body: string;
  message: string;
};

export type SendEmailMeta = {
  messageId?: string;
  attachments?: EmailAttachment[];
};

export type ModeResult = {
  id?: string;
  subject: string;
  body?: string;
  message: string;
  simple?: boolean;
  template?: boolean;
  attachment?: boolean;
  reply?: boolean;
  bcc?: string | string[];
  sms?: boolean;
};

export type ModeHandler = (to: string, ...args: any[]) => ModeResult;

export type EmailModes = Record<string, ModeHandler>;

export type ReceiverInput = { to: string; cc?: string; bcc?: string; from?: string };

