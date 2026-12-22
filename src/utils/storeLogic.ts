import type {
  EquipmentCondition,
  Product,
  ProductCategory,
  SampleOrder,
} from '../data/northstarConfig';

export type SortOption = 'featured' | 'price-asc' | 'price-desc' | 'in-stock';

export interface FilterParams {
  category: 'All' | ProductCategory;
  query: string;
  sort: SortOption;
}

export interface CartItem {
  productId: string;
  quantity: number;
}

export interface CartTotals {
  itemCount: number;
  subtotal: number;
  shippingFee: number;
  total: number;
  freeShippingEligible: boolean;
  amountUntilFreeShipping: number;
}

export interface OrderFormInput {
  requestType: 'Order' | 'Bulk Quote';
  contactName: string;
  organization: string;
  email: string;
  phone: string;
  notes: string;
}

export interface TradeInFormInput {
  itemName: string;
  category: ProductCategory;
  condition: EquipmentCondition;
  quantity: string;
  askingPrice: string;
  contactName: string;
  contactEmail: string;
  contactPhone: string;
  notes: string;
}

export interface ValidationResult {
  valid: boolean;
  errors: Record<string, string>;
}

const STOCK_PRIORITY: Record<Product['stockStatus'], number> = {
  'In Stock': 0,
  'Low Stock': 1,
  'Out of Stock': 2,
};

export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: amount % 1 === 0 ? 0 : 2,
    maximumFractionDigits: 2,
  }).format(amount);
}

export function filterAndSortProducts(
  products: Product[],
  params: FilterParams,
): Product[] {
  const normalizedQuery = params.query.trim().toLowerCase();

  const filtered = products.filter((product) => {
    const matchesCategory =
      params.category === 'All' || product.category === params.category;

    if (!matchesCategory) return false;
    if (!normalizedQuery) return true;

    const searchableText = [
      product.name,
      product.sku,
      product.category,
      product.shortDescription,
      product.fullDescription,
      product.condition,
      ...product.specs.map((s) => `${s.label} ${s.value}`),
    ]
      .join(' ')
      .toLowerCase();

    return searchableText.includes(normalizedQuery);
  });

  const sorted = [...filtered];

  switch (params.sort) {
    case 'price-asc':
      sorted.sort((a, b) => a.price - b.price || a.name.localeCompare(b.name));
      break;
    case 'price-desc':
      sorted.sort((a, b) => b.price - a.price || a.name.localeCompare(b.name));
      break;
    case 'in-stock':
      sorted.sort(
        (a, b) =>
          STOCK_PRIORITY[a.stockStatus] - STOCK_PRIORITY[b.stockStatus] ||
          b.stockCount - a.stockCount ||
          a.name.localeCompare(b.name),
      );
      break;
    case 'featured':
    default:
      break;
  }

  return sorted;
}

export function calculateCartTotals(
  cartItems: CartItem[],
  products: Product[],
  freeShippingThreshold: number,
  standardShippingFee: number,
): CartTotals {
  const productMap = new Map(products.map((p) => [p.id, p]));

  let itemCount = 0;
  let subtotal = 0;

  for (const item of cartItems) {
    if (item.quantity <= 0) continue;
    const product = productMap.get(item.productId);
    if (!product) continue;
    itemCount += item.quantity;
    subtotal += product.price * item.quantity;
  }

  const freeShippingEligible = subtotal >= freeShippingThreshold && subtotal > 0;
  const shippingFee =
    subtotal === 0 ? 0 : freeShippingEligible ? 0 : standardShippingFee;
  const amountUntilFreeShipping =
    subtotal === 0
      ? freeShippingThreshold
      : Math.max(0, freeShippingThreshold - subtotal);

  return {
    itemCount,
    subtotal,
    shippingFee,
    total: subtotal + shippingFee,
    freeShippingEligible,
    amountUntilFreeShipping,
  };
}

export function lookupOrder(
  rawQuery: string,
  orders: SampleOrder[],
): SampleOrder | null {
  const target = rawQuery.trim().toUpperCase();
  if (!target) return null;
  return orders.find((o) => o.orderId.trim().toUpperCase() === target) ?? null;
}

export function generateOrderId(existingOrders: SampleOrder[]): string {
  let maxNumber = 1120;
  for (const order of existingOrders) {
    const match = order.orderId.match(/^NS-(\d+)$/i);
    if (match) {
      const parsed = Number.parseInt(match[1], 10);
      if (parsed > maxNumber) maxNumber = parsed;
    }
  }
  return `NS-${maxNumber + 1}`;
}

export function validateOrderForm(form: OrderFormInput): ValidationResult {
  const errors: Record<string, string> = {};

  if (!form.contactName.trim()) {
    errors.contactName = 'Please enter a contact name.';
  }
  if (!form.email.trim()) {
    errors.email = 'Please enter a valid email address.';
  } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
    errors.email = 'Please enter a valid email address.';
  }
  if (!form.organization.trim()) {
    errors.organization = 'Please enter your clinic, hospital, or company name.';
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
  };
}

export function validateTradeInForm(form: TradeInFormInput): ValidationResult {
  const errors: Record<string, string> = {};

  if (!form.itemName.trim()) {
    errors.itemName = 'Please enter the item name or model.';
  }

  const qty = Number(form.quantity);
  if (!form.quantity.trim() || !Number.isFinite(qty) || qty <= 0 || !Number.isInteger(qty)) {
    errors.quantity = 'Enter a whole number quantity of 1 or more.';
  }

  const price = Number(form.askingPrice);
  if (!form.askingPrice.trim() || !Number.isFinite(price) || price <= 0) {
    errors.askingPrice = 'Enter a valid asking price greater than 0.';
  }

  if (!form.contactName.trim()) {
    errors.contactName = 'Please enter your name.';
  }

  if (!form.contactEmail.trim()) {
    errors.contactEmail = 'Please enter a contact email.';
  } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.contactEmail.trim())) {
    errors.contactEmail = 'Please enter a valid email address.';
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
  };
}
