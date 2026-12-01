const apiResponseSchema = {
  type: 'object',
  properties: {
    success: { type: 'boolean' },
    message: { type: 'string' },
    statusCode: { type: 'integer' },
    data: {},
    meta: { type: 'object' },
  },
};

function jsonResponse(description: string) {
  return {
    description,
    content: {
      'application/json': {
        schema: apiResponseSchema,
      },
    },
  };
}

function operation(summary: string, tags: string[], status = '200') {
  return {
    summary,
    tags,
    security: tags.includes('Auth') ? [{ bearerAuth: [] }] : undefined,
    responses: {
      [status]: jsonResponse('Successful response'),
      '400': jsonResponse('Validation error'),
      '401': jsonResponse('Unauthorized'),
      '403': jsonResponse('Forbidden'),
      '404': jsonResponse('Not found'),
      '409': jsonResponse('Conflict'),
      '429': jsonResponse('Rate limited'),
      '500': jsonResponse('Server error'),
    },
  };
}

const paths: Record<string, unknown> = {
  '/health': { get: operation('Liveness check', ['Health']) },
  '/health/detailed': { get: operation('Detailed health check', ['Health']) },
  '/auth/register': { post: operation('Register a user', ['Auth'], '201') },
  '/auth/login': { post: operation('Log in and receive tokens', ['Auth']) },
  '/auth/refresh-token': { post: operation('Rotate refresh token', ['Auth']) },
  '/auth/logout': { post: operation('Log out current session', ['Auth']) },
  '/auth/logout-all': { post: operation('Revoke all sessions', ['Auth']) },
  '/auth/forgot-password': {
    post: operation('Request password reset', ['Auth']),
  },
  '/auth/reset-password': { post: operation('Reset password', ['Auth']) },
  '/auth/activate': { post: operation('Activate account', ['Auth']) },
  '/auth/me': { get: operation('Get current user', ['Auth']) },
  '/auth/sessions': { get: operation('List active sessions', ['Auth']) },
  '/users': {
    get: operation('List users', ['Users', 'Auth']),
  },
  '/users/me': {
    get: operation('Get my profile', ['Users', 'Auth']),
    patch: operation('Update my profile', ['Users', 'Auth']),
  },
  '/users/{id}': {
    get: operation('Get user by id', ['Users', 'Auth']),
    patch: operation('Update user', ['Users', 'Auth']),
    delete: operation('Delete user', ['Users', 'Auth']),
  },
  '/users/{id}/role': {
    patch: operation('Change user role', ['Users', 'Auth']),
  },
  '/users/{id}/active': {
    patch: operation('Activate or deactivate user', ['Users', 'Auth']),
  },
  '/admin/overview': { get: operation('System overview', ['Admin', 'Auth']) },
  '/admin/audit-logs': { get: operation('List audit logs', ['Admin', 'Auth']) },
  '/admin/users': { get: operation('List users', ['Admin', 'Auth']) },
  '/admin/users/{id}/role': {
    patch: operation('Change user role', ['Admin', 'Auth']),
  },
  '/admin/users/{id}/active': {
    patch: operation('Set user active state', ['Admin', 'Auth']),
  },
  '/admin/users/{id}': { delete: operation('Delete user', ['Admin', 'Auth']) },
  '/wholesalers': {
    get: operation('List wholesalers', ['Wholesalers', 'Auth']),
  },
  '/wholesalers/profile': {
    post: operation(
      'Create wholesaler profile',
      ['Wholesalers', 'Auth'],
      '201',
    ),
  },
  '/wholesalers/profile/me': {
    get: operation('Get my wholesaler profile', ['Wholesalers', 'Auth']),
    patch: operation('Update my wholesaler profile', ['Wholesalers', 'Auth']),
  },
  '/wholesalers/{id}': {
    get: operation('Get public wholesaler profile', ['Wholesalers', 'Auth']),
  },
  '/wholesalers/{id}/verify': {
    patch: operation('Verify wholesaler', ['Wholesalers', 'Auth']),
  },
  '/customers': { get: operation('List customers', ['Customers', 'Auth']) },
  '/customers/profile': {
    post: operation('Create customer profile', ['Customers', 'Auth'], '201'),
  },
  '/customers/profile/me': {
    get: operation('Get my customer profile', ['Customers', 'Auth']),
    patch: operation('Update my customer profile', ['Customers', 'Auth']),
  },
  '/customers/user/{id}': {
    get: operation('Get customer profile by user id', ['Customers', 'Auth']),
  },
  '/categories': {
    get: operation('List categories', ['Categories']),
    post: operation('Create category', ['Categories', 'Auth'], '201'),
  },
  '/categories/{id}': {
    get: operation('Get category', ['Categories']),
    patch: operation('Update category', ['Categories', 'Auth']),
    delete: operation('Deactivate category', ['Categories', 'Auth']),
  },
  '/products': {
    get: operation('List products', ['Products']),
    post: operation('Create product', ['Products', 'Auth'], '201'),
  },
  '/products/my-products': {
    get: operation('List my products', ['Products', 'Auth']),
  },
  '/products/slug/{slug}': {
    get: operation('Get product by slug', ['Products']),
  },
  '/products/{id}': {
    get: operation('Get product', ['Products']),
    patch: operation('Update product', ['Products', 'Auth']),
    delete: operation('Archive product', ['Products', 'Auth']),
  },
  '/products/{id}/images': {
    post: operation('Upload product images', ['Products', 'Auth']),
  },
  '/inventory': { get: operation('List inventory', ['Inventory', 'Auth']) },
  '/inventory/transactions': {
    get: operation('List inventory transactions', ['Inventory', 'Auth']),
  },
  '/inventory/product/{productId}': {
    get: operation('Get inventory for product', ['Inventory', 'Auth']),
  },
  '/inventory/add': { post: operation('Add stock', ['Inventory', 'Auth']) },
  '/inventory/remove': {
    post: operation('Remove stock', ['Inventory', 'Auth']),
  },
  '/inventory/adjust': {
    patch: operation('Adjust stock', ['Inventory', 'Auth']),
  },
  '/cart': {
    get: operation('Get cart', ['Cart', 'Auth']),
    delete: operation('Clear cart', ['Cart', 'Auth']),
  },
  '/cart/items': { post: operation('Add cart item', ['Cart', 'Auth']) },
  '/cart/items/{productId}': {
    patch: operation('Update cart item', ['Cart', 'Auth']),
    delete: operation('Remove cart item', ['Cart', 'Auth']),
  },
  '/orders/checkout': {
    post: operation(
      'Checkout cart with idempotency',
      ['Orders', 'Auth'],
      '201',
    ),
  },
  '/orders': { get: operation('List orders', ['Orders', 'Auth']) },
  '/orders/stats': { get: operation('Order stats', ['Orders', 'Auth']) },
  '/orders/{id}': { get: operation('Get order', ['Orders', 'Auth']) },
  '/orders/{id}/timeline': {
    get: operation('Get order timeline', ['Orders', 'Auth']),
  },
  '/orders/{id}/status': {
    patch: operation('Update order status', ['Orders', 'Auth']),
  },
  '/orders/{id}/cancel': {
    post: operation('Cancel order', ['Orders', 'Auth']),
  },
  '/reports/sales': { get: operation('Sales report', ['Reports', 'Auth']) },
  '/reports/inventory-valuation': {
    get: operation('Inventory valuation', ['Reports', 'Auth']),
  },
  '/reports/top-products': {
    get: operation('Top products', ['Reports', 'Auth']),
  },
  '/dashboard': {
    get: operation('Role-aware dashboard', ['Dashboard', 'Auth']),
  },
  '/audit-logs': { get: operation('List audit logs', ['AuditLogs', 'Auth']) },
};

export const swaggerDocument = {
  openapi: '3.0.3',
  info: {
    title: 'Inventory and Order Management API',
    version: '1.0.0',
    description:
      'Role-based inventory and order management backend with transactional stock control.',
  },
  servers: [{ url: '/api/v1', description: 'API v1' }],
  tags: [
    { name: 'Health' },
    { name: 'Auth' },
    { name: 'Users' },
    { name: 'Admin' },
    { name: 'Wholesalers' },
    { name: 'Customers' },
    { name: 'Categories' },
    { name: 'Products' },
    { name: 'Inventory' },
    { name: 'Cart' },
    { name: 'Orders' },
    { name: 'Reports' },
    { name: 'Dashboard' },
    { name: 'AuditLogs' },
  ],
  components: {
    securitySchemes: {
      bearerAuth: {
        type: 'http',
        scheme: 'bearer',
        bearerFormat: 'JWT',
      },
    },
    schemas: {
      ApiResponse: apiResponseSchema,
    },
  },
  paths,
};
