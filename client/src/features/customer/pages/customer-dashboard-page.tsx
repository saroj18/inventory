import {
  CheckCircle2,
  ClipboardList,
  Clock,
  ShoppingCart,
} from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import { ErrorState } from "@/components/common/error-state";
import { PageHeader } from "@/components/common/page-header";
import { StatCard } from "@/components/common/stat-card";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useAuth } from "@/features/auth/auth-context";
import { useCart } from "@/features/customer/cart-context";
import { OrdersTable } from "@/features/orders/components/orders-table";
import { useOrders } from "@/hooks/use-orders";
import { formatNumber, getErrorMessage } from "@/lib/utils";

export function CustomerDashboardPage() {
  const { user } = useAuth();
  const { itemCount } = useCart();
  const navigate = useNavigate();

  const recentQuery = useOrders({ page: 1, limit: 5 });
  const pendingQuery = useOrders({ status: "pending", page: 1, limit: 1 });
  const deliveredQuery = useOrders({ status: "delivered", page: 1, limit: 1 });

  const isError = recentQuery.isError;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Dashboard"
        description={
          user?.name
            ? `Welcome back, ${user.name}. Here is a summary of your activity.`
            : "Here is a summary of your activity."
        }
        actions={
          <Button asChild size="sm">
            <Link to="/customer/products">
              <ShoppingCart />
              Shop products
            </Link>
          </Button>
        }
      />

      {isError ? (
        <ErrorState
          message={getErrorMessage(recentQuery.error, "Unable to load your dashboard.")}
          onRetry={() => void recentQuery.refetch()}
        />
      ) : (
        <>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <StatCard
              title="Total orders"
              value={formatNumber(recentQuery.data?.meta.total)}
              icon={ClipboardList}
              isLoading={recentQuery.isLoading}
              accent="primary"
            />
            <StatCard
              title="Pending orders"
              value={formatNumber(pendingQuery.data?.meta.total)}
              icon={Clock}
              isLoading={pendingQuery.isLoading}
              accent="warning"
            />
            <StatCard
              title="Delivered"
              value={formatNumber(deliveredQuery.data?.meta.total)}
              icon={CheckCircle2}
              isLoading={deliveredQuery.isLoading}
              accent="success"
            />
            <StatCard
              title="Items in cart"
              value={formatNumber(itemCount)}
              icon={ShoppingCart}
              accent="info"
              hint={
                itemCount > 0 ? (
                  <Link to="/customer/cart" className="text-primary hover:underline">
                    Go to cart
                  </Link>
                ) : undefined
              }
            />
          </div>

          <Card>
            <CardHeader className="flex-row items-center justify-between">
              <div className="space-y-1">
                <CardTitle>Recent orders</CardTitle>
                <CardDescription>Your latest orders and their status.</CardDescription>
              </div>
              <Button asChild variant="ghost" size="sm">
                <Link to="/customer/orders">View all</Link>
              </Button>
            </CardHeader>
            <CardContent className="px-0">
              <OrdersTable
                orders={recentQuery.data?.items ?? []}
                isLoading={recentQuery.isLoading}
                isError={recentQuery.isError}
                errorMessage={getErrorMessage(recentQuery.error, "Unable to load orders.")}
                onRetry={() => void recentQuery.refetch()}
                onRowClick={(order) => navigate(`/customer/orders/${order._id}`)}
                showCustomer={false}
                emptyTitle="No orders yet"
                emptyDescription="Browse the catalog and place your first order."
                emptyAction={
                  <Button asChild size="sm">
                    <Link to="/customer/products">Shop products</Link>
                  </Button>
                }
              />
            </CardContent>
          </Card>
        </>
      )}
    </div>
  );
}
