import {
  AlertTriangle,
  CheckCircle2,
  ClipboardList,
  Clock,
  Package,
  Archive,
} from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import { EmptyState } from "@/components/common/empty-state";
import { ErrorState } from "@/components/common/error-state";
import { PageHeader } from "@/components/common/page-header";
import { StatCard } from "@/components/common/stat-card";
import { StockBadge } from "@/components/common/status-badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useAuth } from "@/features/auth/auth-context";
import { OrdersTable } from "@/features/orders/components/orders-table";
import {
  getLowStockThreshold,
  getProductStock,
} from "@/features/products/product-utils";
import { SalesOverviewChart } from "@/features/reports/components/charts";
import { useWholesalerDashboard } from "@/hooks/use-reports";
import { formatCurrency, formatNumber, getErrorMessage } from "@/lib/utils";

export function WholesalerDashboardPage() {
  const { user } = useAuth();
  const { data, isLoading, isError, error, refetch } = useWholesalerDashboard();
  const navigate = useNavigate();

  const greetingName = user?.businessName || user?.name;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Dashboard"
        description={
          greetingName
            ? `Welcome back, ${greetingName}. Here is how your store is performing.`
            : "Here is how your store is performing."
        }
        actions={
          <>
            <Button asChild size="sm">
              <Link to="/wholesaler/products/new">
                <Package />
                Add product
              </Link>
            </Button>
            <Button asChild size="sm" variant="outline">
              <Link to="/wholesaler/category">
                <ClipboardList />
                Categories
              </Link>
            </Button>
          </>
        }
      />

      {isError ? (
        <ErrorState
          message={getErrorMessage(error, "Unable to load your dashboard.")}
          onRetry={() => void refetch()}
        />
      ) : (
        <>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <StatCard
              title="Products"
              value={formatNumber(data?.totalProducts)}
              icon={Package}
              isLoading={isLoading}
              accent="primary"
            />
            <StatCard
              title="Units in stock"
              value={formatNumber(data?.totalStock)}
              icon={Archive}
              isLoading={isLoading}
              accent="info"
            />
            <StatCard
              title="Low stock"
              value={formatNumber(data?.lowStockProducts)}
              icon={AlertTriangle}
              isLoading={isLoading}
              accent="warning"
              hint={
                data?.lowStockProducts
                  ? "Items need restocking soon."
                  : "Inventory levels are healthy."
              }
            />
            <StatCard
              title="Total orders"
              value={formatNumber(data?.totalOrders)}
              icon={ClipboardList}
              isLoading={isLoading}
              accent="primary"
              hint={data?.totalSales !== undefined ? formatCurrency(data.totalSales) : undefined}
            />
            <StatCard
              title="Pending orders"
              value={formatNumber(data?.pendingOrders)}
              icon={Clock}
              isLoading={isLoading}
              accent="warning"
              hint="Awaiting confirmation."
            />
            <StatCard
              title="Completed orders"
              value={formatNumber(data?.completedOrders)}
              icon={CheckCircle2}
              isLoading={isLoading}
              accent="success"
            />
          </div>

          <Card>
            <CardHeader>
              <CardTitle>Sales overview</CardTitle>
              <CardDescription>Revenue over the selected period.</CardDescription>
            </CardHeader>
            <CardContent>
              <SalesOverviewChart data={data?.salesOverview} isLoading={isLoading} />
            </CardContent>
          </Card>

          <div className="grid gap-6 lg:grid-cols-3">
            <Card className="lg:col-span-2">
              <CardHeader className="flex-row items-center justify-between">
                <div className="space-y-1">
                  <CardTitle>Recent orders</CardTitle>
                  <CardDescription>Latest orders placed with your store.</CardDescription>
                </div>
                <Button asChild variant="ghost" size="sm">
                  <Link to="/wholesaler/orders">View all</Link>
                </Button>
              </CardHeader>
              <CardContent className="px-0">
                <OrdersTable
                  orders={data?.recentOrders ?? []}
                  isLoading={isLoading}
                  onRowClick={(order) => navigate(`/wholesaler/orders/${order._id}`)}
                  emptyTitle="No orders yet"
                  emptyDescription="New orders will appear here as customers check out."
                />
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex-row items-center justify-between">
                <div className="space-y-1">
                  <CardTitle>Low stock</CardTitle>
                  <CardDescription>Restock these items soon.</CardDescription>
                </div>
                <Button asChild variant="ghost" size="sm">
                  <Link to="/wholesaler/inventory?lowStock=1">Manage</Link>
                </Button>
              </CardHeader>
              <CardContent>
                {isLoading ? (
                  <div className="space-y-2">
                    <div className="h-10 w-full animate-pulse rounded bg-muted" />
                    <div className="h-10 w-full animate-pulse rounded bg-muted" />
                    <div className="h-10 w-full animate-pulse rounded bg-muted" />
                  </div>
                ) : data?.lowStock && data.lowStock.length > 0 ? (
                  <ul className="divide-y">
                    {data.lowStock.slice(0, 5).map((product) => (
                      <li
                        key={product._id}
                        className="flex items-center justify-between gap-2 py-2.5"
                      >
                        <div className="min-w-0">
                          <p className="truncate text-sm font-medium text-foreground">
                            {product.name}
                          </p>
                          <p className="text-xs text-muted-foreground">{product.sku}</p>
                        </div>
                        <StockBadge
                          stock={getProductStock(product)}
                          threshold={getLowStockThreshold(product)}
                        />
                      </li>
                    ))}
                  </ul>
                ) : (
                  <EmptyState
                    icon={CheckCircle2}
                    title="Everything stocked"
                    description="No products are running low right now."
                    className="py-10"
                  />
                )}
              </CardContent>
            </Card>
          </div>
        </>
      )}
    </div>
  );
}
