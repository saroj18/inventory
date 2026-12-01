import {
  AlertTriangle,
  BarChart3,
  CheckCircle2,
  ClipboardList,
  Package,
  Store,
  UserRound,
  Users,
} from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import { ErrorState } from "@/components/common/error-state";
import { EmptyState } from "@/components/common/empty-state";
import { PageHeader } from "@/components/common/page-header";
import { StatCard } from "@/components/common/stat-card";
import { StockBadge } from "@/components/common/status-badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { OrdersTable } from "@/features/orders/components/orders-table";
import {
  getLowStockThreshold,
  getProductStock,
} from "@/features/products/product-utils";
import {
  OrderStatusChart,
  SalesOverviewChart,
} from "@/features/reports/components/charts";
import { useAdminDashboard } from "@/hooks/use-reports";
import { formatCurrency, formatNumber, getErrorMessage } from "@/lib/utils";

export function AdminDashboardPage() {
  const { data, isLoading, isError, error, refetch } = useAdminDashboard();
  const navigate = useNavigate();

  return (
    <div className="space-y-6">
      <PageHeader
        title="Dashboard"
        description="A platform-wide overview of users, catalog and order activity."
        actions={
          <Button asChild variant="outline" size="sm">
            <Link to="/admin/reports">
              <BarChart3 />
              View reports
            </Link>
          </Button>
        }
      />

      {isError ? (
        <ErrorState
          message={getErrorMessage(
            error,
            "Unable to load dashboard statistics.",
          )}
          onRetry={() => void refetch()}
        />
      ) : (
        <>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
            <StatCard
              title="Total users"
              value={formatNumber(data?.totalUsers)}
              icon={Users}
              isLoading={isLoading}
              accent="primary"
            />
            <StatCard
              title="Wholesalers"
              value={formatNumber(data?.totalWholesalers)}
              icon={Store}
              isLoading={isLoading}
              accent="info"
            />
            <StatCard
              title="Customers"
              value={formatNumber(data?.totalCustomers)}
              icon={UserRound}
              isLoading={isLoading}
              accent="success"
            />
            <StatCard
              title="Products"
              value={formatNumber(data?.totalProducts)}
              icon={Package}
              isLoading={isLoading}
              accent="warning"
            />
            <StatCard
              title="Total orders"
              value={formatNumber(data?.totalOrders)}
              icon={ClipboardList}
              isLoading={isLoading}
              accent="primary"
            />
          </div>

          <div className="grid gap-6 lg:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle>Sales overview</CardTitle>
                <CardDescription>
                  {data?.totalRevenue !== undefined
                    ? `Revenue to date: ${formatCurrency(data.totalRevenue)}`
                    : "Revenue trend across all wholesalers."}
                </CardDescription>
              </CardHeader>
              <CardContent>
                <SalesOverviewChart
                  data={data?.salesOverview}
                  isLoading={isLoading}
                />
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Orders by status</CardTitle>
                <CardDescription>
                  Distribution of orders across the lifecycle.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <OrderStatusChart
                  data={data?.ordersByStatus}
                  isLoading={isLoading}
                />
              </CardContent>
            </Card>
          </div>

          <Card>
            <CardHeader className="flex-row items-center justify-between">
              <div className="space-y-1">
                <CardTitle>Low stock products</CardTitle>
                <CardDescription>
                  Products with fewer than 10 units in stock.
                </CardDescription>
              </div>
              <Button asChild variant="ghost" size="sm">
                <Link to="/admin/products">Manage products</Link>
              </Button>
            </CardHeader>
            <CardContent>
              {isLoading ? (
                <div className="space-y-2">
                  {Array.from({ length: 3 }, (_, index) => (
                    <div
                      key={index}
                      className="h-10 animate-pulse rounded bg-muted"
                    />
                  ))}
                </div>
              ) : data?.lowStockProducts?.length ? (
                <ul className="divide-y">
                  {data.lowStockProducts.map((product) => (
                    <li
                      key={product._id}
                      className="flex items-center justify-between gap-3 py-2.5"
                    >
                      <Link
                        to={`/admin/products/${product._id}`}
                        className="min-w-0 truncate text-sm font-medium text-foreground hover:underline"
                      >
                        {product.name}
                      </Link>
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
                  description="No products are running low."
                  className="py-8"
                />
              )}
            </CardContent>
          </Card>

          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-semibold text-foreground">
                Recent orders
              </h2>
              <Button asChild variant="ghost" size="sm">
                <Link to="/admin/orders">View all</Link>
              </Button>
            </div>
            <OrdersTable
              orders={data?.recentOrders ?? []}
              isLoading={isLoading}
              onRowClick={(order) => navigate(`/admin/orders/${order._id}`)}
              emptyTitle="No recent orders"
              emptyDescription="New orders will appear here as customers check out."
            />
          </div>
        </>
      )}
    </div>
  );
}
