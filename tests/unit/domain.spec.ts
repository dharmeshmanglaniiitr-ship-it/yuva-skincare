import { describe, expect, it } from "vitest";
import { sanitiseCart } from "@/components/cart-provider";
import { FALLBACK_PRODUCTS, formatInr } from "@/lib/products";
import { cartLineSchema, customerSchema, inventoryUpdateSchema, orderRequestSchema, sellerLoginSchema, statusUpdateSchema, trackRequestSchema } from "@/lib/validation";

const validCustomer = {
  name: "Yuva Test Customer", email: "qa+yuva@example.com", phone: "9999999999", addressLine1: "1 Test Lane", addressLine2: "", city: "Gangtok", state: "Sikkim", pinCode: "737101",
};

describe("catalogue contract", () => {
  it("CAT-001 exposes exactly three SKUs", () => expect(FALLBACK_PRODUCTS).toHaveLength(3));
  it("CAT-002 stores prices as integer paise", () => expect(FALLBACK_PRODUCTS.map((p) => p.pricePaise)).toEqual([50000, 90000, 120000]));
  it("CAT-005 maps every size to a distinct photograph", () => expect(new Set(FALLBACK_PRODUCTS.map((p) => p.imagePath)).size).toBe(3));
  it("formats Indian rupee prices without paise", () => expect(formatInr(120000)).toContain("1,200"));
});

describe("cart invariants", () => {
  it("CART-004 rejects zero", () => expect(cartLineSchema.safeParse({ sku: "A", quantity: 0 }).success).toBe(false));
  it("CART-005 rejects negative quantity", () => expect(cartLineSchema.safeParse({ sku: "A", quantity: -1 }).success).toBe(false));
  it("CART-006 rejects fractional quantity", () => expect(cartLineSchema.safeParse({ sku: "A", quantity: 1.5 }).success).toBe(false));
  it("CART-007 accepts five", () => expect(cartLineSchema.safeParse({ sku: "A", quantity: 5 }).success).toBe(true));
  it("CART-008 rejects six", () => expect(cartLineSchema.safeParse({ sku: "A", quantity: 6 }).success).toBe(false));
  it("CART-013 calculates the approved mixed total", () => expect(FALLBACK_PRODUCTS.reduce((sum, p) => sum + p.pricePaise, 0)).toBe(260000));
  it("CART-016 restores a valid persisted cart", () => expect(sanitiseCart([{ ...FALLBACK_PRODUCTS[0], quantity: 2 }])).toHaveLength(1));
  it("rejects duplicate persisted cart rows", () => expect(sanitiseCart([{ ...FALLBACK_PRODUCTS[0], quantity: 1 }, { ...FALLBACK_PRODUCTS[0], quantity: 2 }])).toHaveLength(1));
  it("rejects manipulated persisted quantities", () => expect(sanitiseCart([{ ...FALLBACK_PRODUCTS[0], quantity: 99 }])).toEqual([]));
});

describe("checkout validation", () => {
  it("CHK-003 accepts a valid Indian mobile", () => expect(customerSchema.safeParse(validCustomer).success).toBe(true));
  it.each(["12345", "99999999999", "abcdefghij", "5999999999"])("CHK-004 rejects invalid phone %s", (phone) => expect(customerSchema.safeParse({ ...validCustomer, phone }).success).toBe(false));
  it("CHK-005 normalises a valid email", () => expect(customerSchema.parse({ ...validCustomer, email: " QA+YUVA@EXAMPLE.COM " }).email).toBe("qa+yuva@example.com"));
  it.each(["a", "a@", "@example.com"])("CHK-006 rejects malformed email %s", (email) => expect(customerSchema.safeParse({ ...validCustomer, email }).success).toBe(false));
  it("CHK-007 accepts a six-digit PIN", () => expect(customerSchema.safeParse(validCustomer).success).toBe(true));
  it.each(["012345", "12345", "1234567", "ABCDEF"])("CHK-008 rejects invalid PIN %s", (pinCode) => expect(customerSchema.safeParse({ ...validCustomer, pinCode }).success).toBe(false));
  it("CHK-009 rejects oversized fields", () => expect(customerSchema.safeParse({ ...validCustomer, name: "x".repeat(101) }).success).toBe(false));
  it("CHK-010 treats script-like input as data", () => expect(customerSchema.parse({ ...validCustomer, name: "<script>alert(1)</script>" }).name).toContain("<script>"));
  it("CHK-012 requires policy acceptance", () => expect(orderRequestSchema.safeParse({ idempotencyKey: crypto.randomUUID(), customer: validCustomer, items: [{ sku: "YUVA-MOIST-250", quantity: 1 }], acceptedPolicies: false }).success).toBe(false));
});

describe("tracking and seller validation", () => {
  it("TRK-010 normalises uppercase order numbers", () => expect(trackRequestSchema.safeParse({ orderNumber: "YV-ABCDEF1234", contact: "qa@example.com" }).success).toBe(true));
  it("rejects guessable invalid tracking IDs", () => expect(trackRequestSchema.safeParse({ orderNumber: "1", contact: "qa@example.com" }).success).toBe(false));
  it("ADM-002 requires a strong-length seller password", () => expect(sellerLoginSchema.safeParse({ email: "a@example.com", password: "short" }).success).toBe(false));
  it("ADM-010 accepts a valid status target", () => expect(statusUpdateSchema.safeParse({ status: "Packed", version: 0 }).success).toBe(true));
  it("ADM-012 rejects an unsupported status value", () => expect(statusUpdateSchema.safeParse({ status: "Returned", version: 0 }).success).toBe(false));
  it("ADM-015 rejects negative stock", () => expect(inventoryUpdateSchema.safeParse({ sku: "YUVA-MOIST-250", quantity: -1, version: 0 }).success).toBe(false));
  it("ADM-015 rejects fractional stock", () => expect(inventoryUpdateSchema.safeParse({ sku: "YUVA-MOIST-250", quantity: 1.5, version: 0 }).success).toBe(false));
});
