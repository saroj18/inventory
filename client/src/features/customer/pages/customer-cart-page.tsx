import { useState } from "react";
import { ArrowRight, Receipt, ShoppingBag, Trash2 } from "lucide-react";
import { Link } from "react-router-dom";
import { ConfirmDialog } from "@/components/common/confirm-dialog";
import { EmptyState } from "@/components/common/empty-state";
import { PageHeader } from "@/components/common/page-header";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { useCart } from "@/features/customer/cart-context";
import { QuantityStepper } from "@/features/customer/components/quantity-stepper";
import { ProductThumb } from "@/features/products/components/product-thumb";
import { formatCurrency } from "@/lib/utils";

export function CustomerCartPage() {
  const { items, subtotal, itemCount, updateQuantity, removeItem, clearCart } = useCart();
  const [clearOpen, setClearOpen] = useState(false);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Your cart"
        description="Review your items before checking out."
        actions={
          <Button asChild variant="outline" size="sm">
            <Link to="/customer/products">Continue shopping</Link>
          </Button>
        }
      />

      {items.length === 0 ? (
        <EmptyState
          icon={ShoppingBag}
          title="Your cart is empty"
          description="Browse the catalog and add products to your cart."
          action={
            <Button asChild>
              <Link to="/customer/products">Shop products</Link>
            </Button>
          }
        />
      ) : (
        <div className="grid gap-6 lg:grid-cols-3">
          <div className="space-y-3 lg:col-span-2">
            {items.map((item) => (
              <Card key={item.productId} className="p-4">
                <div className="flex gap-4">
                  <Link to={`/customer/products/${item.productId}`} className="shrink-0">
                    <ProductThumb
                      src={item.image}
                      alt={item.name}
                      className="size-20 rounded-lg border"
                    />
                  </Link>
                  <div className="flex min-w-0 flex-1 flex-col gap-2">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <Link
                          to={`/customer/products/${item.productId}`}
                          className="line-clamp-2 text-sm font-semibold text-foreground hover:text-primary"
                        >
                          {item.name}
                        </Link>
                        <p className="mt-0.5 text-xs text-muted-foreground">
                          {item.sku ? `${item.sku} · ` : ""}
                          {formatCurrency(item.price)} each
                        </p>
                        {item.wholesalerName ? (
                          <p className="text-xs text-muted-foreground">{item.wholesalerName}</p>
                        ) : null}
                      </div>
                      <Button
                        variant="ghost"
                        size="icon-sm"
                        onClick={() => removeItem(item.productId)}
                        aria-label={`Remove ${item.name}`}
                        className="text-muted-foreground hover:text-destructive"
                      >
                        <Trash2 />
                      </Button>
                    </div>
                    <div className="mt-auto flex flex-wrap items-center justify-between gap-2">
                      <QuantityStepper
                        value={item.quantity}
                        onChange={(value) => updateQuantity(item.productId, value)}
                        min={1}
                        max={Math.max(1, item.stock)}
                      />
                      <span className="text-sm font-semibold text-foreground">
                        {formatCurrency(item.price * item.quantity)}
                      </span>
                    </div>
                    {item.quantity >= item.stock ? (
                      <p className="text-xs text-warning-foreground">
                        Only {item.stock} available.
                      </p>
                    ) : null}
                  </div>
                </div>
              </Card>
            ))}

            <div className="flex justify-end">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setClearOpen(true)}
                className="text-muted-foreground hover:text-destructive"
              >
                <Trash2 />
                Clear cart
              </Button>
            </div>
          </div>

          <Card className="h-fit lg:sticky lg:top-20">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Receipt className="size-4 text-muted-foreground" aria-hidden="true" />
                Order summary
              </CardTitle>
              <CardDescription>{itemCount} item{itemCount === 1 ? "" : "s"}</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between text-sm">
                <span className="text-muted-foreground">Subtotal</span>
                <span className="font-medium text-foreground">{formatCurrency(subtotal)}</span>
              </div>
              <Separator />
              <div className="flex items-center justify-between text-base">
                <span className="font-semibold text-foreground">Total</span>
                <span className="font-semibold text-foreground">{formatCurrency(subtotal)}</span>
              </div>
              <p className="text-xs text-muted-foreground">
                Final pricing and availability are confirmed at checkout.
              </p>
              <Button asChild className="w-full">
                <Link to="/customer/checkout">
                  Proceed to checkout
                  <ArrowRight />
                </Link>
              </Button>
            </CardContent>
          </Card>
        </div>
      )}

      <ConfirmDialog
        open={clearOpen}
        onOpenChange={setClearOpen}
        title="Clear cart"
        description="Remove all items from your cart? This cannot be undone."
        confirmLabel="Clear cart"
        destructive
        onConfirm={() => {
          clearCart();
          setClearOpen(false);
        }}
      />
    </div>
  );
}
