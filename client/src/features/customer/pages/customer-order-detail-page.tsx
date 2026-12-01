import { useState } from "react";
import { ArrowLeft, XCircle } from "lucide-react";
import { useNavigate, useParams } from "react-router-dom";
import { toast } from "sonner";
import { ConfirmDialog } from "@/components/common/confirm-dialog";
import { ErrorState } from "@/components/common/error-state";
import { PageLoader } from "@/components/common/loading";
import { PageHeader } from "@/components/common/page-header";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { OrderDetailView } from "@/features/orders/components/order-detail-view";
import { getOrderReference } from "@/features/orders/order-utils";
import { useCancelOrder, useOrder } from "@/hooks/use-orders";
import { ALLOWED_STATUS_TRANSITIONS } from "@/lib/constants";
import { getErrorMessage } from "@/lib/utils";

export function CustomerOrderDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { data, isLoading, isError, error, refetch } = useOrder(id);
  const cancelOrder = useCancelOrder();
  const [confirmOpen, setConfirmOpen] = useState(false);

  if (isLoading) return <PageLoader label="Loading order…" />;

  if (isError || !data) {
    return (
      <div className="space-y-5">
        <Button variant="ghost" size="sm" onClick={() => navigate(-1)} className="-ml-2">
          <ArrowLeft />
          Back
        </Button>
        <ErrorState
          message={getErrorMessage(error, "Unable to load this order.")}
          onRetry={() => void refetch()}
        />
      </div>
    );
  }

  const canCancel = ALLOWED_STATUS_TRANSITIONS[data.status].includes("cancelled");

  const handleCancel = async () => {
    try {
      await cancelOrder.mutateAsync({ id: data._id });
      toast.success("Order cancelled");
      setConfirmOpen(false);
    } catch (cancelError) {
      toast.error(getErrorMessage(cancelError, "Unable to cancel this order."));
    }
  };

  return (
    <div className="space-y-6">
      <Button variant="ghost" size="sm" onClick={() => navigate(-1)} className="-ml-2">
        <ArrowLeft />
        Back to orders
      </Button>
      <PageHeader
        title={`Order #${getOrderReference(data)}`}
        description="Track your order and review its details."
      />
      <OrderDetailView
        order={data}
        actions={
          canCancel ? (
            <Card>
              <CardHeader>
                <CardTitle>Need to cancel?</CardTitle>
                <CardDescription>
                  You can cancel this order while it is still being prepared.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Button
                  variant="destructive"
                  className="w-full"
                  onClick={() => setConfirmOpen(true)}
                >
                  <XCircle />
                  Cancel order
                </Button>
              </CardContent>
            </Card>
          ) : null
        }
      />

      <ConfirmDialog
        open={confirmOpen}
        onOpenChange={setConfirmOpen}
        title="Cancel order"
        description="Are you sure you want to cancel this order? This action cannot be undone."
        confirmLabel="Cancel order"
        cancelLabel="Keep order"
        destructive
        isLoading={cancelOrder.isPending}
        onConfirm={() => void handleCancel()}
      />
    </div>
  );
}
