import { NextResponse } from "next/server";
import { SESSION_COOKIE, sellerToken } from "@/lib/session";
import { apiSecret, rpc } from "@/lib/server";

export async function POST() {
  const token = await sellerToken();
  if (token) await rpc("seller_logout", { p_api_secret: apiSecret(), p_token: token }).catch(() => undefined);
  const response = NextResponse.json({ ok: true });
  response.cookies.set(SESSION_COOKIE, "", { httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "strict", path: "/", maxAge: 0 });
  return response;
}
