import {
  Link,
  Navigate,
  createBrowserRouter,
  RouterProvider,
} from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { DashboardLayout } from '@/components/layout/dashboard-layout';
import { AuthLayout } from '@/features/auth/pages/auth-layout';
import { ForgotPasswordPage } from '@/features/auth/pages/forgot-password-page';
import { LoginPage } from '@/features/auth/pages/login-page';
import { RegisterPage } from '@/features/auth/pages/register-page';
import { ResetPasswordPage } from '@/features/auth/pages/reset-password-page';
import {
  GuestRoute,
  ProtectedRoute,
  RoleRoute,
  RootRedirect,
} from '@/features/auth/guards';
import { AdminDashboardPage } from '@/features/admin/pages/admin-dashboard-page';
import { AdminOrderDetailPage } from '@/features/admin/pages/admin-order-detail-page';
import { AdminOrdersPage } from '@/features/admin/pages/admin-orders-page';
import { AdminProductDetailPage } from '@/features/admin/pages/admin-product-detail-page';
import { AdminProductsPage } from '@/features/admin/pages/admin-products-page';
import { AdminReportsPage } from '@/features/admin/pages/admin-reports-page';
import { AdminUsersPage } from '@/features/admin/pages/admin-users-page';
import { AdminWholesalersPage } from '@/features/admin/pages/admin-wholesalers-page';
import { CustomerCartPage } from '@/features/customer/pages/customer-cart-page';
import { CustomerCheckoutPage } from '@/features/customer/pages/customer-checkout-page';
import { CustomerDashboardPage } from '@/features/customer/pages/customer-dashboard-page';
import { CustomerOrderDetailPage } from '@/features/customer/pages/customer-order-detail-page';
import { CustomerOrdersPage } from '@/features/customer/pages/customer-orders-page';
import { CustomerProductDetailPage } from '@/features/customer/pages/customer-product-detail-page';
import { CustomerProductsPage } from '@/features/customer/pages/customer-products-page';
import { CustomerProfilePage } from '@/features/customer/pages/customer-profile-page';
import { WholesalerCustomersPage } from '@/features/wholesaler/pages/wholesaler-customers-page';
import { WholesalerDashboardPage } from '@/features/wholesaler/pages/wholesaler-dashboard-page';
import { WholesalerInventoryPage } from '@/features/wholesaler/pages/wholesaler-inventory-page';
import { WholesalerOrderDetailPage } from '@/features/wholesaler/pages/wholesaler-order-detail-page';
import { WholesalerOrdersPage } from '@/features/wholesaler/pages/wholesaler-orders-page';
import { WholesalerProductDetailPage } from '@/features/wholesaler/pages/wholesaler-product-detail-page';
import { WholesalerProductFormPage } from '@/features/wholesaler/pages/wholesaler-product-form-page';
import { WholesalerProductsPage } from '@/features/wholesaler/pages/wholesaler-products-page';
import { WholesalerCategoryAddPage } from '@/features/wholesaler/pages/wholesaler-category-add-page';
import { WholesalerReportsPage } from '@/features/wholesaler/pages/wholesaler-reports-page';
import { CategoryAddPage } from '@/features/admin/pages/category-add-page';

function NotFoundPage() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-4 p-6 text-center">
      <p className="text-sm font-semibold text-primary">404</p>
      <div className="space-y-1">
        <h1 className="text-2xl font-semibold tracking-tight text-foreground">
          Page not found
        </h1>
        <p className="max-w-md text-sm text-muted-foreground">
          The page you are looking for does not exist or has moved.
        </p>
      </div>
      <Button asChild>
        <Link to="/">Back to home</Link>
      </Button>
    </div>
  );
}

const router = createBrowserRouter([
  {
    path: '/',
    element: <RootRedirect />,
  },
  {
    element: <GuestRoute />,
    children: [
      {
        element: <AuthLayout />,
        children: [
          { path: '/login', element: <LoginPage /> },
          { path: '/register', element: <RegisterPage /> },
          { path: '/forgot-password', element: <ForgotPasswordPage /> },
          { path: '/reset-password', element: <ResetPasswordPage /> },
        ],
      },
    ],
  },
  {
    element: <ProtectedRoute />,
    children: [
      {
        path: '/admin',
        element: (
          <RoleRoute role="admin">
            <DashboardLayout role="admin" />
          </RoleRoute>
        ),
        children: [
          { index: true, element: <Navigate to="/admin/dashboard" replace /> },
          { path: 'dashboard', element: <AdminDashboardPage /> },
          { path: 'users', element: <AdminUsersPage /> },
          { path: 'wholesalers', element: <AdminWholesalersPage /> },
          { path: 'products', element: <AdminProductsPage /> },
          { path: 'products/:id', element: <AdminProductDetailPage /> },
          { path: 'orders', element: <AdminOrdersPage /> },
          { path: 'orders/:id', element: <AdminOrderDetailPage /> },
          // { path: 'reports', element: <AdminReportsPage /> },
          { path: '*', element: <Navigate to="/admin/dashboard" replace /> },
        ],
      },
      {
        path: '/wholesaler',
        element: (
          <RoleRoute role="wholesaler">
            <DashboardLayout role="wholesaler" />
          </RoleRoute>
        ),
        children: [
          {
            index: true,
            element: <Navigate to="/wholesaler/dashboard" replace />,
          },
          { path: 'dashboard', element: <WholesalerDashboardPage /> },
          { path: 'products', element: <WholesalerProductsPage /> },
          { path: 'category/new', element: <WholesalerCategoryAddPage /> },
          { path: 'products/new', element: <WholesalerProductFormPage /> },
          { path: 'products/:id', element: <WholesalerProductDetailPage /> },
          { path: 'products/:id/edit', element: <WholesalerProductFormPage /> },
          // { path: 'inventory', element: <WholesalerInventoryPage /> },
          { path: 'customers', element: <WholesalerCustomersPage /> },
          { path: 'orders', element: <WholesalerOrdersPage /> },
          { path: 'orders/:id', element: <WholesalerOrderDetailPage /> },
          // { path: 'reports', element: <WholesalerReportsPage /> },
          {
            path: '*',
            element: <Navigate to="/wholesaler/dashboard" replace />,
          },
        ],
      },
      {
        path: '/category',
        element: <CategoryAddPage />,
      },
      {
        path: '/customer',
        element: (
          <RoleRoute role="customer">
            <DashboardLayout role="customer" />
          </RoleRoute>
        ),
        children: [
          {
            index: true,
            element: <Navigate to="/customer/dashboard" replace />,
          },
          { path: 'dashboard', element: <CustomerDashboardPage /> },
          { path: 'products', element: <CustomerProductsPage /> },
          { path: 'products/:id', element: <CustomerProductDetailPage /> },
          { path: 'cart', element: <CustomerCartPage /> },
          { path: 'checkout', element: <CustomerCheckoutPage /> },
          { path: 'orders', element: <CustomerOrdersPage /> },
          { path: 'orders/:id', element: <CustomerOrderDetailPage /> },
          { path: 'profile', element: <CustomerProfilePage /> },
          { path: '*', element: <Navigate to="/customer/dashboard" replace /> },
        ],
      },
    ],
  },
  {
    path: '*',
    element: <NotFoundPage />,
  },
]);

export function AppRouter() {
  return <RouterProvider router={router} />;
}
