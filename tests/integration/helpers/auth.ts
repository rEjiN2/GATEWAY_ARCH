import { api } from "./request";

export interface LoginResult {
  token: string;
  userId: string;
}

export async function loginAs(
  email: string,
  password: string,
  userType: number
): Promise<LoginResult> {
  const res = await api
    .post("/auth/login")
    .send({ email, password, userType });

  if (res.status !== 200) {
    throw new Error(
      `Login failed (${res.status}): ${JSON.stringify(res.body)}`
    );
  }

  const token  = res.body?.data?.token as string;
  const userId = res.body?.data?._id   as string;

  if (!token) throw new Error(`No token in login response: ${JSON.stringify(res.body)}`);

  return { token, userId };
}
