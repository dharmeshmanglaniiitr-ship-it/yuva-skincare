import { sellerToken } from "@/lib/session";
import { statusUpdateSchema } from "@/lib/validation";
import { apiSecret, jsonError, readBoundedJson, RequestError, rpc, safeLogError } from "@/lib/server";

export async function PATCH(request: Request, context: { params: Promise<{ orderNumber: string }> }) {
  const token = await sellerToken();
  if (!token) return jsonError("Unauthorized", 401);
  try {
    const parsed = statusUpdateSchema.safeParse(await readBoundedJson(request, 2_000));
    if (!parsed.success) return jsonError("Invalid status update", 400);
    const { orderNumber } = await context.params;
    const order = await rpc<unknown>("seller_update_status", {
      p_api_secret: apiSecret(), p_token: token, p_order_number: orderNumber.toUpperCase(), p_new_status: parsed.data.status, p_version: parsed.data.version,
    });
    return Response.json({ order });
  } catch (error) {
    if (error instanceof RequestError) return jsonError(error.message, error.status);
    safeLogError("seller_status", error);
    const message = error instanceof Error ? error.message : "";
    if (message.includes("CONFLICT")) return jsonError("Order changed in another session. Refresh and retry.", 409);
    if (message.includes("INVALID_TRANSITION")) return jsonError("That status change is not allowed", 409);
    return jsonError("Status update failed", 400);
  }
}
