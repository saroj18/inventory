import {
  Activity,
  ClipboardList,
  ShieldCheck,
  Store,
  UserRound,
  UserX,
  Users,
} from "lucide-react";
import { ErrorState } from "@/components/common/error-state";
import { EmptyState } from "@/components/common/empty-state";
import { PageHeader } from "@/components/common/page-header";
import { StatCard } from "@/components/common/stat-card";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import {
  OrderStatusChart,
  SalesOverviewChart,
} from "@/features/reports/components/charts";
import { useAdminReport } from "@/hooks/use-reports";
import { formatNumber, getErrorMessage } from "@/lib/utils";

export function AdminReportsPage() {
  const { data, isLoading, isError, error, refetch } = useAdminReport();

  if (isError) {
    return (
      <div className="space-y-5">
        <PageHeader title="Reports" description="Platform statistics and system activity." />
        <ErrorState
          message={getErrorMessage(error, "Unable to load reports.")}
          onRetry={() => void refetch()}
        />
      </div>
    );
  }

  const users = data?.userStatistics;
  const orders = data?.orderStatistics;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Reports"
        description="Understand growth, order performance and system activity."
      />

      <section className="space-y-3">
        <h2 className="text-sm font-semibold tracking-wide text-muted-foreground uppercase">
          User statistics
        </h2>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <StatCard
            title="Total users"
            value={formatNumber(users?.total)}
            icon={Users}
            isLoading={isLoading}
            accent="primary"
          />
          <StatCard
            title="Administrators"
            value={formatNumber(users?.admins)}
            icon={ShieldCheck}
            isLoading={isLoading}
            accent="info"
          />
          <StatCard
            title="Wholesalers"
            value={formatNumber(users?.wholesalers)}
            icon={Store}
            isLoading={isLoading}
            accent="info"
          />
          <StatCard
            title="Customers"
            value={formatNumber(users?.customers)}
            icon={UserRound}
            isLoading={isLoading}
            accent="success"
          />
          <StatCard
            title="Active accounts"
            value={formatNumber(users?.active)}
            icon={Activity}
            isLoading={isLoading}
            accent="success"
          />
          <StatCard
            title="Inactive accounts"
            value={formatNumber(users?.inactive)}
            icon={UserX}
            isLoading={isLoading}
            accent="destructive"
          />
        </div>
      </section>

      <Separator />

      <section className="space-y-3">
        <h2 className="text-sm font-semibold tracking-wide text-muted-foreground uppercase">
          Order statistics
        </h2>
        <div className="grid gap-6 lg:grid-cols-3">
          <StatCard
            title="Total orders"
            value={formatNumber(orders?.total)}
            icon={ClipboardList}
            isLoading={isLoading}
            accent="primary"
            className="lg:col-span-1"
          />
          <Card className="lg:col-span-2">
            <CardHeader>
              <CardTitle>Orders by status</CardTitle>
              <CardDescription>Current lifecycle distribution.</CardDescription>
            </CardHeader>
            <CardContent>
              <OrderStatusChart data={orders?.byStatus} isLoading={isLoading} />
            </CardContent>
          </Card>
        </div>
      </section>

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
          <CardTitle>System activity</CardTitle>
          <CardDescription>Recent notable events across the platform.</CardDescription>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="space-y-2">
              <div className="h-4 w-3/4 animate-pulse rounded bg-muted" />
              <div className="h-4 w-2/3 animate-pulse rounded bg-muted" />
              <div className="h-4 w-1/2 animate-pulse rounded bg-muted" />
            </div>
          ) : data?.recentActivity && data.recentActivity.length > 0 ? (
            <ul className="divide-y">
              {data.recentActivity.map((activity) => (
                <li
                  key={activity._id}
                  className="flex items-center justify-between gap-3 py-2.5 text-sm"
                >
                  <span className="text-foreground">{activity.description}</span>
                  <span className="shrink-0 text-xs text-muted-foreground">
                    {activity.createdAt}
                  </span>
                </li>
              ))}
            </ul>
          ) : (
            <EmptyState
              title="No recent activity"
              description="System events will appear here as users interact with the platform."
            />
          )}
        </CardContent>
      </Card>
    </div>
  );
}
