export type AdminVariant = {
  id: string;
  name: string;
  sku: string;
  barcode?: string | null;
  price: number;
  costPrice: number;
  stock: number;
  lowStockAlert: number | null;
  active: boolean;
};

export type AdminBrand = { id: string; name: string; slug?: string } | null;

export type AdminOrder = {
  id: string;
  orderNumber: string;
  status: string;
  paymentStatus: string;
  paymentMethod: string | null;
  total: number;
  subtotal: number;
  discount: number;
  shippingCost: number;
  deliveryType?: string;
  metroLine?: string;
  metroStation?: string;
  deliveryDay?: string;
  deliveryTime?: string;
  deliveryTimeEnd?: string;
  shippingAddress?: string;
  /** Datos de entrega en texto libre (usado en envíos a domicilio). */
  deliveryDetails?: string;
  notes?: string;
  discountCode?: string | null;
  couponId?: string | null;
  itemCount?: number;
  createdAt: string;
  updatedAt?: string;
  customerName?: string;
  customerPhone?: string;
  customer?: { id: string; name: string; phone: string } | null;
  items?: {
    id: string;
    productId?: string | null;
    variantId?: string | null;
    productName: string;
    variantName: string | null;
    sku: string;
    unitPrice: number;
    unitCost?: number;
    quantity: number;
    total: number;
  }[];
};

export type AdminProduct = {
  id: string;
  name: string;
  slug?: string;
  brandName?: string;
  brand?: AdminBrand;
  sku?: string;
  barcode?: string | null;
  price: number;
  costPrice: number;
  stock?: number;
  active: boolean;
  comparePrice?: number | null;
  description?: string | null;
  registroIsp?: string | null;
  imageUrl?: string | null;
  size?: string | null;
  servings?: number | null;
  ingredients?: string | null;
  descriptionShort?: string | null;
  seoTitle?: string | null;
  images?: any[];
  tags?: string[];
  category?: { id: string; name: string } | null;
  variants?: AdminVariant[];
  supplierId?: string | null;
  supplier?: { id: string; name: string } | null;
  lowStockThreshold?: number | null;
};

export type AdminCustomer = {
  id: string;
  name: string;
  phone: string;
  email: string | null;
  rut?: string | null;
  address?: string | null;
  city?: string | null;
  notes?: string | null;
  tags?: string[];
  totalSpent: number;
  totalOrders: number;
  createdAt: string;
  lastOrderAt?: string | null;
  isVip?: boolean;
};

export type AdminReminder = {
  id: string;
  customerId: string;
  customerName: string;
  customerPhone: string;
  title: string;
  message: string;
  dueAt: string;
  status: 'PENDING' | 'DONE';
  sentAt: string | null;
  createdAt: string;
};

export type AdminStats = {
  todaySales: number;
  todayOrders: number;
  todayProfit: number;
  todayMargin: number;
  monthSales: number;
  monthOrders: number;
  monthProfit: number;
  monthMargin: number;
  salesGrowth: number;
  ordersGrowth: number;
  monthGrowth: number;
  monthOrdersGrowth: number;
  avgTicket: number;
  monthAvgTicket: number;
  totalOrders: number;
  pendingOrders: number;
  pendingTotal: number;
  totalCustomers: number;
  topProducts: { name: string; quantity: number; revenue: number }[];
  salesByDay: { date: string; total: number; profit: number; orders: number }[];
};

export type AdminSegments = {
  counts: { recurrentes: number; nuevos: number; dormidos: number; vip: number };
  top: { name: string; spent: number; orders: number }[];
};

export type AdminGoals = {
  dailySales: number;
  monthlySales: number;
  dailyOrders: number;
  monthlyOrders: number;
  targetMargin: number;
  avgTicket: number;
};

export type AdminReport = {
  from: string;
  to: string;
  totalSales: number;
  totalProfit: number;
  margin: number;
  orderCount: number;
  avgTicket: number;
  methods: { method: string; total: number; count: number }[];
  categories: { product: string; quantity: number; total: number; profit: number }[];
  orders: {
    orderNumber: string;
    customerName: string;
    createdAt: string;
    deliveryType?: string;
    paymentMethod: string | null;
    subtotal: number;
    discount: number;
    shippingCost: number;
    total: number;
    profit: number;
    margin: number;
  }[];
};

export type AdminCashRegister = {
  id: string;
  status: 'OPEN' | 'CLOSED';
  openedAt: string;
  closedAt: string | null;
  initialAmount: number;
  finalAmount: number | null;
  expectedAmount: number | null;
  diff: number | null;
  transactionCount?: number;
  cashIn?: number;
  cashOut?: number;
  openedBy?: { name: string } | null;
};

export type AdminInventoryValue = {
  totalCost: number;
  totalRetail: number;
  totalItems: number;
  potentialProfit: number;
  avgMargin: number;
};

export type AdminInventoryMovement = {
  id: string;
  variantId: string;
  type: 'SALE' | 'CANCEL' | 'ADJUSTMENT' | 'RETURN' | 'PURCHASE' | 'PURCHASE_RECEIPT' | 'RESERVATION' | 'RELEASE' | 'DAMAGE' | 'RESTOCK';
  quantity: number;
  previousStock: number;
  newStock: number;
  orderId: string | null;
  userId: string | null;
  notes: string | null;
  createdAt: string;
  variant: {
    variantName: string;
    sku: string;
    product: { name: string; slug: string };
  };
};

export type AdminSupplier = {
  id: string;
  name: string;
  rut?: string | null;
  contactPerson?: string | null;
  phone: string | null;
  email: string | null;
  address?: string | null;
  city?: string | null;
  paymentTerms: string | null;
  isActive: boolean;
  createdAt: string;
  _count?: { products: number };
};
