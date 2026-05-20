type AuthUser = import("../../models/User").IUser;

declare global {
  namespace Express {
    interface Request {
      user?: AuthUser;
      userId?: string;
      decoded?: string | object;
    }
  }
}

export {};
