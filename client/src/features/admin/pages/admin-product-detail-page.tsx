import { ArrowLeft } from "lucide-react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { ErrorState } from "@/components/common/error-state";
import { PageLoader } from "@/components/common/loading";
import { PageHeader } from "@/components/common/page-header";
import { Button } from "@/components/ui/button";
import { ProductDetailView } from "@/features/products/components/product-detail-view";
import { useProduct } from "@/hooks/use-products";
import { getErrorMessage } from "@/lib/utils";

export function AdminProductDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { data, isLoading, isError, error, refetch } = useProduct(id);

  if (isLoading) return <PageLoader />;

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
      <div className="flex items-center justify-between gap-2">
        <Button variant="ghost" size="sm" onClick={() => navigate(-1)} className="-ml-2">
          <ArrowLeft />
          Back
        </Button>
        <Button asChild variant="outline" size="sm">
          <Link to="/admin/products">All products</Link>
        </Button>
      </div>
      <PageHeader title="Product details" description="Read-only view across the marketplace." />
      <ProductDetailView product={data} />
    </div>
  );
}
