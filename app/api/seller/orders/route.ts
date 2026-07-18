import { sellerToken } from "@/lib/session";
import { apiSecret, jsonError, rpc } from "@/lib/server";

export async function GET() {
  const token = await sellerToken();
  if (!token) return jsonError("Unauthorized", 401);
  try {
    const data = await rpc<unknown>("seller_dashboard", { p_api_secret: apiSecret(), p_token: token });
    return Response.json(data);
  } catch {
    return jsonError("Unauthorized", 401);
  }
}
