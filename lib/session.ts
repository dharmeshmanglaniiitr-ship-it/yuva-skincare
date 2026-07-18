import { cookies } from "next/headers";

export const SESSION_COOKIE = "yuva_seller_session";

export async function sellerToken(): Promise<string | null> {
  return (await cookies()).get(SESSION_COOKIE)?.value ?? null;
}
