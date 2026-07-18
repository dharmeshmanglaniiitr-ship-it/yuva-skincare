import { sellerToken } from "@/lib/session";
import { apiSecret, rpc } from "@/lib/server";

export async function GET() {
  const token = await sellerToken();
  if (!token) return Response.json({ authenticated: false }, { status: 401 });
  try {
    const result = await rpc<{ valid: boolean }>("seller_session_valid", { p_api_secret: apiSecret(), p_token: token });
    return Response.json({ authenticated: result.valid }, { status: result.valid ? 200 : 401 });
  } catch {
    return Response.json({ authenticated: false }, { status: 401 });
  }
}
