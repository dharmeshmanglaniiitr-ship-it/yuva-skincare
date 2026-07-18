import { z } from "zod";

const shortText = z.string().trim().min(1).max(100);

export const customerSchema = z.object({
  name: shortText.min(2, "Enter your full name"),
  email: z.string().trim().toLowerCase().email("Enter a valid email").max(254),
  phone: z
    .string()
    .trim()
    .regex(/^[6-9][0-9]{9}$/, "Enter a valid 10-digit Indian mobile number"),
  addressLine1: z.string().trim().min(5, "Enter a complete address").max(200),
  addressLine2: z.string().trim().max(200).optional().default(""),
  city: shortText,
  state: shortText,
  pinCode: z.string().trim().regex(/^[1-9][0-9]{5}$/, "Enter a valid six-digit PIN code"),
});

export const cartLineSchema = z.object({
  sku: z.string().trim().min(1).max(50),
  quantity: z.number().int().min(1).max(5),
});

export const orderRequestSchema = z.object({
  idempotencyKey: z.string().uuid(),
  customer: customerSchema,
  items: z.array(cartLineSchema).min(1).max(3),
  acceptedPolicies: z.literal(true),
  testOrder: z.boolean().optional().default(false),
});

export const trackRequestSchema = z.object({
  orderNumber: z.string().trim().toUpperCase().regex(/^YV-[A-F0-9]{10}$/),
  contact: z.string().trim().min(6).max(254),
});

export const sellerLoginSchema = z.object({
  email: z.string().trim().toLowerCase().email().max(254),
  password: z.string().min(12).max(200),
});

export const statusUpdateSchema = z.object({
  status: z.enum(["Packed", "Shipped", "Out for delivery", "Delivered", "Cancelled"]),
  version: z.number().int().nonnegative(),
});

export const inventoryUpdateSchema = z.object({
  sku: z.string().trim().min(1).max(50),
  quantity: z.number().int().nonnegative().max(100000),
  version: z.number().int().nonnegative(),
});

export function normalizeContact(value: string): string {
  return value.trim().toLowerCase().replace(/^\+91/, "").replace(/[\s()-]/g, "");
}
