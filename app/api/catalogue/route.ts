import { NextResponse } from "next/server";
import { FALLBACK_PRODUCTS } from "@/lib/products";
import { rpc, safeLogError } from "@/lib/server";
import type { ProductVariant } from "@/lib/types";

export async function GET() {
  try {
    const rows = await rpc<Array<{
      id: string; sku: string; name: string; size_ml: number; price_paise: number; image_path: string; available: boolean;
    }>>("get_catalogue", {});
    const products: ProductVariant[] = rows.map((row) => ({
      id: row.id,
      sku: row.sku,
      name: row.name,
      sizeMl: row.size_ml,
      pricePaise: row.price_paise,
      imagePath: row.image_path,
      available: row.available,
    }));
    return NextResponse.json({ products }, { headers: { "Cache-Control": "public, max-age=30, s-maxage=60" } });
  } catch (error) {
    safeLogError("catalogue", error);
    return NextResponse.json({ products: FALLBACK_PRODUCTS, degraded: true }, { status: 503 });
  }
}

export function POST() {
  return NextResponse.json({ error: "Method not allowed" }, { status: 405, headers: { Allow: "GET" } });
}
