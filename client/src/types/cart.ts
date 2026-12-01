export interface CartItem {
  productId: string;
  name: string;
  sku?: string;
  price: number;
  image?: string;
  stock: number;
  quantity: number;
  wholesalerId?: string;
  wholesalerName?: string;
}
