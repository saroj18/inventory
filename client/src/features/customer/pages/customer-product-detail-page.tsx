import { useEffect, useState } from "react";
import { ArrowLeft, ShoppingCart } from "lucide-react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { toast } from "sonner";
import { ErrorState } from "@/components/common/error-state";
import { PageLoader } from "@/components/common/loading";
import { Button } from "@/components/ui/button";
import { useCart } from "@/features/customer/cart-context";
import { QuantityStepper } from "@/features/customer/components/quantity-stepper";
import { ProductDetailView } from "@/features/products/components/product-detail-view";
import {
  getProductImage,
  getProductStock,
  getWholesalerName,
} from "@/features/products/product-utils";
import { useProduct } from "@/hooks/use-products";
import { formatCurrency, getErrorMessage } from "@/lib/utils";

export function CustomerProductDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { addItem, itemCount, getQuantity } = useCart();
  const [quantity, setQuantity] = useState(1);

  const { data, isLoading, isError, error, refetch } = useProduct(id);

  useEffect(() => {
    setQuantity(1);
  }, [id]);

  if (isLoading) return <PageLoader label="Loading product…" />;

  if (isError || !data) {
    return (
      <div className="space-y-5">
        <Button variant="ghost" size="sm" onClick={() => navigate(-1)} className="-ml-2">
          <ArrowLeft />
          Back
        </Button>
        <ErrorState
          message={getErrorMessage(error, "Unable to load this product.")}
          onRetry={() => void refetch()}
        />
      </div>
    );
  }

  const stock = getProductStock(data);
  const outOfStock = stock <= 0;
  const inCart = getQuantity(data._id);

  const handleAddToCart = () => {
    if (outOfStock) {
      toast.error("This product is out of stock.");
      return;
    }
    addItem(
      {
        productId: data._id,
        name: data.name,
        sku: data.sku,
        price: data.price,
        image: getProductImage(data),
        stock,
        wholesalerId: data.wholesaler?._id ?? data.wholesalerId,
        wholesalerName: getWholesalerName(data),
      },
      quantity,
    );
    toast.success(`${quantity} × ${data.name} added to cart`);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-2">
        <Button variant="ghost" size="sm" onClick={() => navigate(-1)} className="-ml-2">
          <ArrowLeft />
          Back
        </Button>
        <Button asChild variant="outline" size="sm">
          <Link to="/customer/cart">
            <ShoppingCart />
            Cart ({itemCount})
          </Link>
        </Button>
      </div>

      <ProductDetailView
        product={data}
        actions={
          <div className="w-full space-y-3 rounded-lg border bg-muted/30 p-4">
            <div className="flex items-center justify-between gap-2">
              <span className="text-sm text-muted-foreground">Quantity</span>
              <QuantityStepper
                value={quantity}
                onChange={setQuantity}
                min={1}
                max={Math.max(1, stock)}
                disabled={outOfStock}
              />
            </div>
            <div className="flex items-center justify-between gap-2 text-sm">
              <span className="text-muted-foreground">Line total</span>
              <span className="font-semibold text-foreground">
                {formatCurrency(data.price * quantity)}
              </span>
            </div>
            <Button className="w-full" onClick={handleAddToCart} disabled={outOfStock}>
              <ShoppingCart />
              {outOfStock ? "Out of stock" : "Add to cart"}
            </Button>
            {inCart > 0 ? (
              <p className="text-center text-xs text-muted-foreground">
                {inCart} already in your cart
              </p>
            ) : null}
          </div>
        }
      />
    </div>
  );
}
