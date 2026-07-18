import type { ProductVariant } from "./types";

export const FALLBACK_PRODUCTS: ProductVariant[] = [
  {
    id: "00000000-0000-0000-0000-000000000250",
    sku: "YUVA-MOIST-250",
    name: "Organic Moisturizer",
    sizeMl: 250,
    pricePaise: 50000,
    imagePath: "/images/yuva-250ml.jpg",
    available: true,
  },
  {
    id: "00000000-0000-0000-0000-000000000500",
    sku: "YUVA-MOIST-500",
    name: "Organic Moisturizer",
    sizeMl: 500,
    pricePaise: 90000,
    imagePath: "/images/yuva-500ml.jpg",
    available: true,
  },
  {
    id: "00000000-0000-0000-0000-000000000750",
    sku: "YUVA-MOIST-750",
    name: "Organic Moisturizer",
    sizeMl: 750,
    pricePaise: 120000,
    imagePath: "/images/yuva-750ml.jpg",
    available: true,
  },
];

export function formatInr(paise: number): string {
  const rupees = Math.trunc(paise / 100).toString();
  const lastThree = rupees.slice(-3);
  const leading = rupees.slice(0, -3);
  const grouped = leading
    ? `${leading.replace(/\B(?=(\d{2})+(?!\d))/g, ",")},${lastThree}`
    : lastThree;
  return `₹${grouped}`;
}
