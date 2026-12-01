import { ArrowLeft, Pencil, Warehouse } from "lucide-react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { ErrorState } from "@/components/common/error-state";
import { PageLoader } from "@/components/common/loading";
import { PageHeader } from "@/components/common/page-header";
import { Button } from "@/components/ui/button";
import { ProductDetailView } from "@/features/products/components/product-detail-view";
import { useProduct } from "@/hooks/use-products";
import { getErrorMessage } from "@/lib/utils";

export function WholesalerProductDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { data, isLoading, isError, error, refetch } = useProduct(id);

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

  return (
    <div className="space-y-6">
      <Button variant="ghost" size="sm" onClick={() => navigate(-1)} className="-ml-2">
        <ArrowLeft />
        Back to products
      </Button>
      <PageHeader
        title="Product details"
        description="Review and manage this product listing."
      />
      <ProductDetailView
        product={data}
        actions={
          <>
            <Button asChild>
              <Link to={`/wholesaler/products/${data._id}/edit`}>
                <Pencil />
                Edit product
              </Link>
            </Button>
            <Button asChild variant="outline">
              <Link to={`/wholesaler/inventory?search=${encodeURIComponent(data.sku)}`}>
                <Warehouse />
                Manage stock
              </Link>
            </Button>
          </>
        }
      />
    </div>
  );
}
