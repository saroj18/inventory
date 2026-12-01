import { useState } from "react";
import { ArrowLeft } from "lucide-react";
import { useNavigate, useParams } from "react-router-dom";
import { toast } from "sonner";
import { ErrorState } from "@/components/common/error-state";
import { FilterSelect } from "@/components/common/filter-select";
import { PageLoader, Spinner } from "@/components/common/loading";
import { PageHeader } from "@/components/common/page-header";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { OrderDetailView } from "@/features/orders/components/order-detail-view";
import { getOrderReference } from "@/features/orders/order-utils";
import { useOrder, useUpdateOrderStatus } from "@/hooks/use-orders";
import { ALLOWED_STATUS_TRANSITIONS, ORDER_STATUS_META } from "@/lib/constants";
import { getErrorMessage } from "@/lib/utils";
import type { Order, OrderStatus } from "@/types/order";

function OrderStatusCard({ order }: { order: Order }) {
  const transitions = ALLOWED_STATUS_TRANSITIONS[order.status];
  const [nextStatus, setNextStatus] = useState<OrderStatus | "">(transitions[0] ?? "");
  const [note, setNote] = useState("");
  const updateStatus = useUpdateOrderStatus();

  const options = transitions.map((status) => ({
    value: status,
    label: ORDER_STATUS_META[status].label,
  }));

  const handleUpdate = async () => {
    if (!nextStatus) return;
    try {
      await updateStatus.mutateAsync({
        id: order._id,
        input: { status: nextStatus, note: note.trim() || undefined },
      });
      toast.success(`Order marked as ${ORDER_STATUS_META[nextStatus].label.toLowerCase()}`);
    } catch (updateError) {
      toast.error(getErrorMessage(updateError, "Unable to update order status."));
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Update status</CardTitle>
        <CardDescription>
          Current status: {ORDER_STATUS_META[order.status].label}.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-3">
        {transitions.length === 0 ? (
          <p className="text-sm text-muted-foreground">
            This order is {ORDER_STATUS_META[order.status].label.toLowerCase()} and cannot be
            updated further.
          </p>
        ) : (
          <>
            <div className="space-y-1.5">
              <Label htmlFor="next-status">New status</Label>
              <FilterSelect
                value={nextStatus}
                onChange={(value) => setNextStatus(value as OrderStatus)}
                options={options}
                placeholder="Select status"
                ariaLabel="Select new order status"
                className="sm:w-full"
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="status-note">Note (optional)</Label>
              <Textarea
                id="status-note"
                rows={2}
                value={note}
                onChange={(event) => setNote(event.target.value)}
                placeholder="Add context for this update."
              />
            </div>
            <Button
              className="w-full"
              onClick={() => void handleUpdate()}
              disabled={!nextStatus || updateStatus.isPending}
            >
              {updateStatus.isPending ? <Spinner /> : null}
              Update order
            </Button>
          </>
        )}
      </CardContent>
    </Card>
  );
}

export function WholesalerOrderDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { data, isLoading, isError, error, refetch } = useOrder(id);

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

  return (
    <div className="space-y-6">
      <Button variant="ghost" size="sm" onClick={() => navigate(-1)} className="-ml-2">
        <ArrowLeft />
        Back to orders
      </Button>
      <PageHeader
        title={`Order #${getOrderReference(data)}`}
        description="Review items and progress this order."
      />
      <OrderDetailView
        order={data}
        actions={<OrderStatusCard order={data} key={data.status} />}
      />
    </div>
  );
}
