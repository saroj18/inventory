import { LOW_STOCK_DEFAULT } from "@/lib/constants";
import type { Product } from "@/types/product";

export function getProductImage(product: Product | null | undefined): string | undefined {
  if (!product) return undefined;
  return product.images?.find((image) => Boolean(image)) ?? product.imageUrl;
}

export function getProductStock(product: Product | null | undefined): number {
  if (!product) return 0;
  return product.stock ?? product.availableStock ?? 0;
}

export function getLowStockThreshold(product: Product | null | undefined): number {
  return product?.lowStockThreshold ?? LOW_STOCK_DEFAULT;
}

export function isLowStock(product: Product | null | undefined): boolean {
  const stock = getProductStock(product);
  return stock > 0 && stock <= getLowStockThreshold(product);
}

export function isOutOfStock(product: Product | null | undefined): boolean {
  return getProductStock(product) <= 0;
}

export function getWholesalerName(product: Product | null | undefined): string {
  if (!product) return "—";
  return product.wholesaler?.businessName ?? product.wholesaler?.name ?? "—";
}
