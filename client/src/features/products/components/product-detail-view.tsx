import { useState, type ReactNode } from "react";
import { DetailField, DetailGrid } from "@/components/common/detail-field";
import { StockBadge } from "@/components/common/status-badge";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { ProductThumb } from "@/features/products/components/product-thumb";
import {
  getLowStockThreshold,
  getProductImage,
  getProductStock,
  getWholesalerName,
} from "@/features/products/product-utils";
import { formatCurrency, formatDate } from "@/lib/utils";
import type { Product } from "@/types/product";

interface ProductDetailViewProps {
  product: Product;
  actions?: ReactNode;
}

export function ProductDetailView({ product, actions }: ProductDetailViewProps) {
  const images = (product.images?.filter(Boolean) ?? []) as string[];
  const fallbackImage = getProductImage(product);
  const gallery = images.length > 0 ? images : fallbackImage ? [fallbackImage] : [];
  const [selectedImage, setSelectedImage] = useState<string | undefined>();
  const activeImage =
    selectedImage && gallery.includes(selectedImage) ? selectedImage : gallery[0];

  return (
    <div className="grid gap-8 lg:grid-cols-2">
      <div className="space-y-3">
        <div className="overflow-hidden rounded-xl border bg-muted">
          <ProductThumb
            src={activeImage}
            alt={product.name}
            className="aspect-square w-full"
            iconClassName="size-16"
          />
        </div>
        {gallery.length > 1 ? (
          <div className="flex flex-wrap gap-2">
            {gallery.map((image) => (
              <button
                key={image}
                type="button"
                onClick={() => setSelectedImage(image)}
                className={
                  activeImage === image
                    ? "overflow-hidden rounded-lg border-2 border-primary"
                    : "overflow-hidden rounded-lg border opacity-70 transition-opacity hover:opacity-100"
                }
                aria-label={`View image for ${product.name}`}
              >
                <ProductThumb src={image} alt="" className="size-16" />
              </button>
            ))}
          </div>
        ) : null}
      </div>

      <div className="space-y-5">
        <div className="space-y-2">
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="secondary">{product.category}</Badge>
            <StockBadge
              stock={getProductStock(product)}
              threshold={getLowStockThreshold(product)}
            />
            {product.isActive === false ? <Badge variant="outline">Inactive</Badge> : null}
          </div>
          <h1 className="text-2xl font-semibold tracking-tight text-foreground">{product.name}</h1>
          <p className="text-sm text-muted-foreground">
            SKU: <span className="font-medium text-foreground">{product.sku}</span>
            {product.wholesaler || product.wholesalerId ? (
              <> · Sold by <span className="font-medium text-foreground">{getWholesalerName(product)}</span></>
            ) : null}
          </p>
        </div>

        <p className="text-3xl font-semibold tracking-tight text-foreground">
          {formatCurrency(product.price)}
        </p>

        <Separator />

        <div className="space-y-2">
          <h2 className="text-sm font-semibold text-foreground">Description</h2>
          <p className="text-sm leading-relaxed text-muted-foreground">
            {product.description?.trim() || "No description provided for this product."}
          </p>
        </div>

        <Separator />

        <DetailGrid>
          <DetailField label="Available stock">{getProductStock(product)}</DetailField>
          <DetailField label="Low-stock threshold">{getLowStockThreshold(product)}</DetailField>
          <DetailField label="Added">{formatDate(product.createdAt)}</DetailField>
          <DetailField label="Last updated">{formatDate(product.updatedAt)}</DetailField>
        </DetailGrid>

        {actions ? <div className="flex flex-wrap gap-2 pt-2">{actions}</div> : null}
      </div>
    </div>
  );
}
