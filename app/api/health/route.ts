import { NextResponse } from "next/server";
import { apiSecret, rpc } from "@/lib/server";

export async function GET() {
  try {
    const database = await rpc<{ ok: boolean }>("health_check", { p_api_secret: apiSecret() });
    return NextResponse.json({ status: database.ok ? "healthy" : "degraded", app: "yuva-skincare", database: database.ok ? "connected" : "unavailable" }, { status: database.ok ? 200 : 503 });
  } catch {
    return NextResponse.json({ status: "unhealthy", app: "yuva-skincare", database: "unavailable" }, { status: 503 });
  }
}
