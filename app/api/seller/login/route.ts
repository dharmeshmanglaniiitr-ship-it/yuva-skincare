import { NextResponse } from "next/server";
import { SESSION_COOKIE } from "@/lib/session";
import { sellerLoginSchema } from "@/lib/validation";
import { apiSecret, jsonError, readBoundedJson, requestFingerprint, RequestError, rpc, safeLogError, sha256 } from "@/lib/server";

export async function POST(request: Request) {
  try {
    const parsed = sellerLoginSchema.safeParse(await readBoundedJson(request, 4_000));
    if (!parsed.success) return jsonError("Invalid email or password", 401);
    const result = await rpc<{ ok: boolean; rateLimited?: boolean; token?: string; expiresAt?: string }>("seller_login", {
      p_api_secret: apiSecret(),
      p_email: parsed.data.email,
      p_password: parsed.data.password,
      p_ip_hash: await sha256(requestFingerprint(request)),
    });
    if (!result.ok || !result.token || !result.expiresAt) {
      return jsonError(result.rateLimited ? "Too many attempts. Try again later." : "Invalid email or password", result.rateLimited ? 429 : 401);
    }
    const secureRequest = request.headers.get("x-forwarded-proto") === "https" || new URL(request.url).protocol === "https:";
    const response = NextResponse.json({ ok: true });
    response.cookies.set(SESSION_COOKIE, result.token, {
      httpOnly: true,
      secure: secureRequest,
      sameSite: "strict",
      path: "/",
      expires: new Date(result.expiresAt),
    });
    return response;
  } catch (error) {
    if (error instanceof RequestError) return jsonError(error.message, error.status);
    safeLogError("seller_login", error);
    const message = error instanceof Error ? error.message : "";
    if (message.includes("RATE_LIMIT")) return jsonError("Too many attempts. Try again later.", 429);
    return jsonError("Invalid email or password", 401);
  }
}
