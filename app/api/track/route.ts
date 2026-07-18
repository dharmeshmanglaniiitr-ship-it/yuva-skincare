import { trackRequestSchema, normalizeContact } from "@/lib/validation";
import { apiSecret, jsonError, readBoundedJson, requestFingerprint, RequestError, rpc, safeLogError, sha256 } from "@/lib/server";
import type { OrderSummary } from "@/lib/types";

export async function POST(request: Request) {
  try {
    const parsed = trackRequestSchema.safeParse(await readBoundedJson(request, 4_000));
    if (!parsed.success) return jsonError("Order not found", 404);
    const result = await rpc<OrderSummary | null>("track_order", {
      p_api_secret: apiSecret(),
      p_order_number: parsed.data.orderNumber,
      p_contact: normalizeContact(parsed.data.contact),
      p_ip_hash: await sha256(requestFingerprint(request)),
    });
    if (!result) return jsonError("Order not found", 404);
    return Response.json({ order: result });
  } catch (error) {
    if (error instanceof RequestError) return jsonError(error.message, error.status);
    safeLogError("track", error);
    const message = error instanceof Error ? error.message : "";
    if (message.includes("RATE_LIMIT")) return jsonError("Too many attempts. Please try again later.", 429);
    return jsonError("Order not found", 404);
  }
}
