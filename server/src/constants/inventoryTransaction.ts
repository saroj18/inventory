export enum InventoryTransactionType {
  STOCK_ADDED = 'STOCK_ADDED',
  STOCK_REMOVED = 'STOCK_REMOVED',
  ORDER_PLACED = 'ORDER_PLACED',
  ORDER_CANCELLED = 'ORDER_CANCELLED',
  ADJUSTMENT = 'ADJUSTMENT',
}

export const INVENTORY_TRANSACTION_TYPES: string[] = Object.values(
  InventoryTransactionType,
);
