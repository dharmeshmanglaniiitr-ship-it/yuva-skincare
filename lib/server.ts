import { NextResponse } from "next/server";

type RpcError = { message?: string; details?: string; hint?: string; code?: string };

function requireEnv(name: "SUPABASE_URL" | "SUPABASE_PUBLISHABLE_KEY" | "YUVA_API_SECRET"): string {
  const value = process.env[name];
  if (!value) throw new Error(`Missing required server configuration: ${name}`);
  return value;
}

export async function rpc<T>(functionName: string, body: Record<string, unknown>): Promise<T> {
  const url = requireEnv("SUPABASE_URL");
  const key = requireEnv("SUPABASE_PUBLISHABLE_KEY");
  const response = await fetch(`${url}/rest/v1/rpc/${functionName}`, {
    method: "POST",
    headers: {
      apikey: key,
      Authorization: `Bearer ${key}`,
      "Content-Type": "application/json",
      Accept: "application/json",
    },
    body: JSON.stringify(body),
    cache: "no-store",
  });

  if (!response.ok) {
    const error = (await response.json().catch(() => ({}))) as RpcError;
    const safeMessage = error.message?.includes("YUVA_") ? error.message : "Database request failed";
    throw new Error(safeMessage);
  }
  return (await response.json()) as T;
}

export function apiSecret(): string {
  return requireEnv("YUVA_API_SECRET");
}

export function requestFingerprint(request: Request): string {
  const cfIp = request.headers.get("cf-connecting-ip") ?? "local";
  const agent = request.headers.get("user-agent")?.slice(0, 120) ?? "unknown";
  return `${cfIp}|${agent}`;
}

export async function sha256(value: string): Promise<string> {
  const bytes = new TextEncoder().encode(value);
  const digest = await crypto.subtle.digest("SHA-256", bytes);
  return Array.from(new Uint8Array(digest), (byte) => byte.toString(16).padStart(2, "0")).join("");
}

export function jsonError(message: string, status: number, details?: unknown) {
  return NextResponse.json({ error: message, details }, { status });
}

export async function readBoundedJson(request: Request, maxBytes = 20_000): Promise<unknown> {
  if (!request.headers.get("content-type")?.startsWith("application/json")) {
    throw new RequestError("Content-Type must be application/json", 415);
  }
  const length = Number(request.headers.get("content-length") ?? "0");
  if (length > maxBytes) throw new RequestError("Request is too large", 413);
  const text = await request.text();
  if (new TextEncoder().encode(text).byteLength > maxBytes) {
    throw new RequestError("Request is too large", 413);
  }
  try {
    return JSON.parse(text) as unknown;
  } catch {
    throw new RequestError("Invalid JSON", 400);
  }
}

export class RequestError extends Error {
  constructor(message: string, readonly status: number) {
    super(message);
  }
}

export function safeLogError(route: string, error: unknown): void {
  console.error(
    JSON.stringify({
      message: "request_failed",
      route,
      error: error instanceof Error ? error.message : "unknown",
    }),
  );
}
