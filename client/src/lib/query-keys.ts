export const queryKeys = {
  auth: {
    me: ["auth", "me"] as const,
  },
  users: {
    all: ["users"] as const,
    list: (params: unknown) => ["users", "list", params] as const,
    detail: (id: string) => ["users", "detail", id] as const,
  },
  products: {
    all: ["products"] as const,
    list: (params: unknown) => ["products", "list", params] as const,
    detail: (id: string) => ["products", "detail", id] as const,
    categories: ["products", "categories"] as const,
  },
  inventory: {
    all: ["inventory"] as const,
    list: (params: unknown) => ["inventory", "list", params] as const,
    transactions: (params: unknown) =>
      ["inventory", "transactions", params] as const,
  },
  customers: {
    all: ["customers"] as const,
    list: (params: unknown) => ["customers", "list", params] as const,
    detail: (id: string) => ["customers", "detail", id] as const,
  },
  orders: {
    all: ["orders"] as const,
    list: (params: unknown) => ["orders", "list", params] as const,
    detail: (id: string) => ["orders", "detail", id] as const,
  },
  addresses: {
    all: ["addresses"] as const,
  },
  categories: {
    all: ["categories"] as const,
    active: ["categories", "active"] as const,
    list: (params: unknown) => ["categories", "list", params] as const,
    detail: (id: string) => ["categories", "detail", id] as const,
  },
  reports: {
    adminDashboard: ["reports", "admin", "dashboard"] as const,
    adminReport: ["reports", "admin"] as const,
    wholesalerDashboard: ["reports", "wholesaler", "dashboard"] as const,
    wholesalerReport: ["reports", "wholesaler"] as const,
  },
};
