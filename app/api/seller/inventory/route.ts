import { sellerToken } from "@/lib/session";
import { inventoryUpdateSchema } from "@/lib/validation";
import { apiSecret, jsonError, readBoundedJson, RequestError, rpc } from "@/lib/server";

export async function PATCH(request: Request) {
  const token = await sellerToken();
  if (!token) return jsonError("Unauthorized", 401);
  try {
    const parsed = inventoryUpdateSchema.safeParse(await readBoundedJson(request, 2_000));
    if (!parsed.success) return jsonError("Invalid inventory update", 400);
    const inventory = await rpc<unknown>("seller_update_inventory", {
      p_api_secret: apiSecret(), p_token: token, p_sku: parsed.data.sku, p_quantity: parsed.data.quantity, p_version: parsed.data.version,
    });
    return Response.json({ inventory });
  } catch (error) {
    if (error instanceof RequestError) return jsonError(error.message, error.status);
    return jsonError("Inventory update failed. Refresh and retry.", 409);
  }
}
