import {
  AlertTriangle,
  ClipboardList,
  DollarSign,
  TrendingUp,
} from "lucide-react";
import { DataTable, type DataTableColumn } from "@/components/common/data-table";
import { ErrorState } from "@/components/common/error-state";
import { PageHeader } from "@/components/common/page-header";
import { StatCard } from "@/components/common/stat-card";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import {
  OrderStatusChart,
  SalesOverviewChart,
} from "@/features/reports/components/charts";
import { useWholesalerReport } from "@/hooks/use-reports";
import { formatCurrency, formatNumber, getErrorMessage } from "@/lib/utils";
import type { ProductPerformance } from "@/types/report";

const PERFORMANCE_COLUMNS: DataTableColumn<ProductPerformance>[] = [
  {
    key: "product",
    header: "Product",
    cell: (row) => (
      <span className="text-sm font-medium text-foreground">{row.name}</span>
    ),
  },
  {
    key: "units",
    header: "Units sold",
    headerClassName: "text-right",
    className: "text-right",
    cell: (row) => (
      <span className="text-sm text-muted-foreground">{formatNumber(row.unitsSold)}</span>
    ),
  },
  {
    key: "revenue",
    header: "Revenue",
    headerClassName: "text-right",
    className: "text-right",
    cell: (row) => (
      <span className="text-sm font-medium text-foreground">
        {formatCurrency(row.revenue)}
      </span>
    ),
  },
];

export function WholesalerReportsPage() {
  const { data, isLoading, isError, error, refetch } = useWholesalerReport();

  if (isError) {
    return (
      <div className="space-y-5">
        <PageHeader title="Reports" description="Sales and inventory performance." />
        <ErrorState
          message={getErrorMessage(error, "Unable to load reports.")}
          onRetry={() => void refetch()}
        />
      </div>
    );
  }

  const inventory = data?.inventory;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Reports"
        description="Understand sales performance and inventory health."
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          title="Total sales"
          value={formatCurrency(data?.totalSales ?? 0)}
          icon={DollarSign}
          isLoading={isLoading}
          accent="success"
        />
        <StatCard
          title="Total orders"
          value={formatNumber(data?.totalOrders)}
          icon={ClipboardList}
          isLoading={isLoading}
          accent="primary"
        />
        <StatCard
          title="Average order value"
          value={formatCurrency(data?.averageOrderValue ?? 0)}
          icon={TrendingUp}
          isLoading={isLoading}
          accent="info"
          hint="Revenue per order."
        />
        <StatCard
          title="Low stock items"
          value={formatNumber(inventory?.lowStock)}
          icon={AlertTriangle}
          isLoading={isLoading}
          accent="warning"
          hint={
            inventory
              ? `${formatNumber(inventory.totalStock)} units across ${formatNumber(inventory.totalProducts)} products.`
              : undefined
          }
        />
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Sales overview</CardTitle>
            <CardDescription>Revenue trend over time.</CardDescription>
          </CardHeader>
          <CardContent>
            <SalesOverviewChart data={data?.salesOverview} isLoading={isLoading} />
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Orders by status</CardTitle>
            <CardDescription>Distribution of your orders.</CardDescription>
          </CardHeader>
          <CardContent>
            <OrderStatusChart data={data?.ordersByStatus} isLoading={isLoading} />
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Product performance</CardTitle>
          <CardDescription>Best-selling products by units and revenue.</CardDescription>
        </CardHeader>
        <CardContent className="px-0">
          <DataTable
            columns={PERFORMANCE_COLUMNS}
            data={data?.productPerformance ?? []}
            getRowId={(row) => row.productId}
            isLoading={isLoading}
            emptyTitle="No performance data"
            emptyDescription="Product sales will be summarised here once orders are fulfilled."
          />
        </CardContent>
      </Card>
    </div>
  );
}
