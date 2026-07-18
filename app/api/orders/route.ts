import { NextResponse } from "next/server";
import { orderRequestSchema } from "@/lib/validation";
import { apiSecret, jsonError, readBoundedJson, requestFingerprint, RequestError, rpc, safeLogError, sha256 } from "@/lib/server";
import type { OrderSummary } from "@/lib/types";

function sameOrigin(request: Request): boolean {
  const origin = request.headers.get("origin");
  if (!origin) return true;
  const originUrl = new URL(origin);
  const requestHost = request.headers.get("x-forwarded-host") ?? request.headers.get("host") ?? new URL(request.url).host;
  if (process.env.NODE_ENV !== "production" && ["localhost", "127.0.0.1"].includes(originUrl.hostname)) return true;
  return originUrl.host === requestHost;
}

export async function POST(request: Request) {
  if (!sameOrigin(request)) return jsonError("Cross-origin request denied", 403);
  try {
    const parsed = orderRequestSchema.safeParse(await readBoundedJson(request));
    if (!parsed.success) return jsonError("Check your order details", 400, parsed.error.flatten());
    const ipHash = await sha256(requestFingerprint(request));
    const order = await rpc<OrderSummary>("create_order", {
      p_api_secret: apiSecret(),
      p_idempotency_key: parsed.data.idempotencyKey,
      p_customer: parsed.data.customer,
      p_items: parsed.data.items,
      p_ip_hash: ipHash,
      p_test_order: parsed.data.testOrder || parsed.data.customer.email.endsWith("@example.com"),
    });
    return NextResponse.json({ order }, { status: 201 });
  } catch (error) {
    if (error instanceof RequestError) return jsonError(error.message, error.status);
    const message = error instanceof Error ? error.message : "Order could not be placed";
    safeLogError("orders", error);
    if (message.includes("RATE_LIMIT")) return jsonError("Too many attempts. Please try again later.", 429);
    if (message.includes("IDEMPOTENCY_CONFLICT")) return jsonError("This order request conflicts with an earlier request", 409);
    if (message.includes("OUT_OF_STOCK") || message.includes("INVALID_CART")) return jsonError("One or more items are unavailable. Refresh your cart.", 409);
    return jsonError("Order could not be placed. No payment was taken.", 503);
  }
}

export function GET() {
  return NextResponse.json({ error: "Method not allowed" }, { status: 405, headers: { Allow: "POST" } });
}
