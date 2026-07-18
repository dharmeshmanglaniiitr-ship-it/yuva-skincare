export const ORDER_STATUSES = [
  "Confirmed",
  "Packed",
  "Shipped",
  "Out for delivery",
  "Delivered",
  "Cancelled",
] as const;

export type OrderStatus = (typeof ORDER_STATUSES)[number];

export type ProductVariant = {
  id: string;
  sku: string;
  name: string;
  sizeMl: number;
  pricePaise: number;
  imagePath: string;
  available: boolean;
};

export type CartItem = ProductVariant & { quantity: number };

export type CustomerDetails = {
  name: string;
  email: string;
  phone: string;
  addressLine1: string;
  addressLine2?: string;
  city: string;
  state: string;
  pinCode: string;
};

export type OrderSummary = {
  orderNumber: string;
  status: OrderStatus;
  paymentMethod: "Cash on delivery";
  totalPaise: number;
  customerName: string;
  maskedEmail?: string;
  maskedPhone?: string;
  city?: string;
  state?: string;
  pinCode?: string;
  items: Array<{
    sku: string;
    name: string;
    sizeMl: number;
    pricePaise: number;
    quantity: number;
    lineTotalPaise: number;
  }>;
  history: Array<{ status: OrderStatus; createdAt: string }>;
  createdAt: string;
  version?: number;
};
