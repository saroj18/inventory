import { ArrowLeft } from "lucide-react";
import { useNavigate, useParams } from "react-router-dom";
import { ErrorState } from "@/components/common/error-state";
import { PageLoader } from "@/components/common/loading";
import { PageHeader } from "@/components/common/page-header";
import { Button } from "@/components/ui/button";
import { OrderDetailView } from "@/features/orders/components/order-detail-view";
import { getOrderReference } from "@/features/orders/order-utils";
import { useOrder } from "@/hooks/use-orders";
import { getErrorMessage } from "@/lib/utils";

export function AdminOrderDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { data, isLoading, isError, error, refetch } = useOrder(id);

  if (isLoading) return <PageLoader />;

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
        description="Full order information, items and delivery details."
      />
      <OrderDetailView order={data} />
    </div>
  );
}
