export interface ShopProduct {
  id: string;
  slug: string;
  name: string;
  sku: string;
  category: string;
  price: number;
  stock: number;
  status: 'on_sale' | 'off_sale';
  available: boolean;
  description: string;
  specs: Record<string, string>;
  coverImage?: string;
  images: string[];
  merchantId: string;
  shopId: string;
  updatedAt: string;
}

export interface ProductListQuery {
  page?: number;
  limit?: number;
  category?: string;
  search?: string;
  sort?: 'newest' | 'price_asc' | 'price_desc' | 'name';
}

export interface ProductList {
  items: ShopProduct[];
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface CreateOrderInput {
  lines: Array<{ productId: string; quantity: number; spec?: string }>;
  customer: { name: string; phone: string; email?: string; address?: string; remark?: string };
  idempotencyKey?: string;
}

export interface CreatedOrder {
  id: string;
  orderNo: string;
  totalAmount: number;
  createdAt: string;
}

export interface OrderItemView {
  name: string;
  quantity: number;
  price: number;
  specText: string;
}

export interface OrderStatus {
  orderNo: string;
  paymentStatus: 'unpaid' | 'paid' | 'refunded' | string;
  paymentProvider: string | null;
  totalAmount: number;
  currency: string;
  createdAt: string | null;
  items: OrderItemView[];
}

export interface PaymentMethod {
  provider: string;
  label: string;
}

export interface PaymentMethods {
  providers: PaymentMethod[];
  currency: string;
  displayCurrency: string;
}

export interface PaymentSession {
  provider: string;
  checkoutUrl: string;
  sessionId: string;
  amountUsd: number;
  currency: string;
  expiresAt: string | null;
}

export interface ShopClient {
  version: string;
  apiBase: string;
  products: {
    list(query?: ProductListQuery): Promise<ProductList>;
    get(idOrSlug: string): Promise<ShopProduct>;
  };
  orders: {
    create(input: CreateOrderInput): Promise<CreatedOrder>;
    get(orderNo: string): Promise<OrderStatus>;
  };
  payments: {
    methods(): Promise<PaymentMethods>;
    pay(orderNo: string, provider?: string): Promise<PaymentSession>;
  };
  health(): Promise<{ ok: boolean; gateway: string; time: string }>;
}

declare global {
  interface Window {
    EmDashShop?: {
      create(config?: { siteKey?: string; apiBase?: string }): ShopClient;
    };
  }
}

export {};
