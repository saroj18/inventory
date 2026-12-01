import { ShoppingCart } from "lucide-react";
import { Link } from "react-router-dom";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { useCart } from "@/features/customer/cart-context";
import { ProductThumb } from "@/features/products/components/product-thumb";
import {
  getProductImage,
  getProductStock,
  getWholesalerName,
} from "@/features/products/product-utils";
import { formatCurrency } from "@/lib/utils";
import type { Product } from "@/types/product";

export function ProductCard({ product }: { product: Product }) {
  const { addItem, getQuantity } = useCart();
  const stock = getProductStock(product);
  const inCart = getQuantity(product._id);
  const outOfStock = stock <= 0;

  const handleAdd = () => {
    addItem(
      {
        productId: product._id,
        name: product.name,
        sku: product.sku,
        price: product.price,
        image: getProductImage(product),
        stock,
        wholesalerId: product.wholesaler?._id ?? product.wholesalerId,
        wholesalerName: getWholesalerName(product),
      },
      1,
    );
    toast.success(`${product.name} added to cart`);
  };

  return (
    <Card className="group gap-0 overflow-hidden p-0">
      <Link
        to={`/customer/products/${product._id}`}
        className="relative block aspect-[4/3] overflow-hidden bg-muted"
      >
        <ProductThumb
          src={getProductImage(product)}
          alt={product.name}
          className="size-full transition-transform duration-300 group-hover:scale-105"
        />
        {outOfStock ? (
          <span className="absolute inset-0 flex items-center justify-center bg-background/70 text-xs font-semibold text-destructive">
            Out of stock
          </span>
        ) : null}
      </Link>

      <div className="flex flex-1 flex-col gap-1.5 p-4">
        <div className="flex items-center justify-between gap-2">
          <span className="truncate text-xs font-medium text-muted-foreground">
            {product.category}
          </span>
          <span
            className={
              outOfStock
                ? "text-xs font-medium text-destructive"
                : "text-xs font-medium text-success"
            }
          >
            {outOfStock ? "Unavailable" : `${stock} available`}
          </span>
        </div>

        <Link to={`/customer/products/${product._id}`}>
          <h3 className="line-clamp-2 text-sm font-semibold text-foreground transition-colors hover:text-primary">
            {product.name}
          </h3>
        </Link>

        <p className="truncate text-xs text-muted-foreground">{getWholesalerName(product)}</p>

        <div className="mt-auto flex items-center justify-between gap-2 pt-3">
          <span className="text-base font-semibold text-foreground">
            {formatCurrency(product.price)}
          </span>
          <Button size="sm" onClick={handleAdd} disabled={outOfStock}>
            <ShoppingCart />
            Add to cart
          </Button>
        </div>
        {inCart > 0 ? (
          <p className="text-xs text-muted-foreground">{inCart} in cart</p>
        ) : null}
      </div>
    </Card>
  );
}
