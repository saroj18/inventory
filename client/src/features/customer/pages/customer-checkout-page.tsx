import { useState } from "react";
import { ShoppingBag } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { EmptyState } from "@/components/common/empty-state";
import { Spinner } from "@/components/common/loading";
import { PageHeader } from "@/components/common/page-header";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Textarea } from "@/components/ui/textarea";
import { useCart } from "@/features/customer/cart-context";
import { useCreateOrder } from "@/hooks/use-orders";
import { formatCurrency, getErrorMessage } from "@/lib/utils";

export function CustomerCheckoutPage() {
  const navigate = useNavigate();
  const { items, subtotal, clearCart } = useCart();
  const createOrder = useCreateOrder();

  const [notes, setNotes] = useState("");

  const handlePlaceOrder = async () => {
    if (items.length === 0) return;

    try {
      const order = await createOrder.mutateAsync({
        items: items.map((item) => ({
          productId: item.productId,
          quantity: item.quantity,
        })),
        notes: notes.trim() || undefined,
      });
      clearCart();
      toast.success("Order placed successfully");
      navigate(`/customer/orders/${order._id}`);
    } catch (orderError) {
      toast.error(getErrorMessage(orderError, "Unable to place your order."));
    }
  };

  if (items.length === 0) {
    return (
      <div className="space-y-6">
        <PageHeader title="Checkout" description="Complete your order." />
        <EmptyState
          icon={ShoppingBag}
          title="Your cart is empty"
          description="Add products to your cart before checking out."
          action={
            <Button asChild>
              <Link to="/customer/products">Shop products</Link>
            </Button>
          }
        />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Checkout"
        description="Review your items and place your order."
        actions={
          <Button asChild variant="outline" size="sm">
            <Link to="/customer/cart">Back to cart</Link>
          </Button>
        }
      />

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          <Card>
            <CardHeader>
              <CardTitle>Order notes</CardTitle>
              <CardDescription>Optional notes for the wholesaler.</CardDescription>
            </CardHeader>
            <CardContent>
              <Textarea
                rows={3}
                value={notes}
                onChange={(event) => setNotes(event.target.value)}
                placeholder="Add a note for the wholesaler…"
                aria-label="Order notes"
              />
            </CardContent>
          </Card>
        </div>

        <Card className="h-fit lg:sticky lg:top-20">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <ShoppingBag className="size-4 text-muted-foreground" aria-hidden="true" />
              Order summary
            </CardTitle>
            <CardDescription>{items.length} product line(s)</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <ul className="space-y-2">
              {items.map((item) => (
                <li
                  key={item.productId}
                  className="flex items-center justify-between gap-2 text-sm"
                >
                  <span className="min-w-0 truncate text-muted-foreground">
                    {item.quantity} × {item.name}
                  </span>
                  <span className="shrink-0 font-medium text-foreground">
                    {formatCurrency(item.price * item.quantity)}
                  </span>
                </li>
              ))}
            </ul>
            <Separator />
            <div className="flex items-center justify-between text-base">
              <span className="font-semibold text-foreground">Total</span>
              <span className="font-semibold text-foreground">{formatCurrency(subtotal)}</span>
            </div>
            <Button
              className="w-full"
              onClick={() => void handlePlaceOrder()}
              disabled={createOrder.isPending}
            >
              {createOrder.isPending ? <Spinner /> : null}
              Place order
            </Button>
            <p className="text-center text-xs text-muted-foreground">
              By placing the order you agree to the wholesaler's terms.
            </p>
          </CardContent>
        </Card>
      </div>

    </div>
  );
}
