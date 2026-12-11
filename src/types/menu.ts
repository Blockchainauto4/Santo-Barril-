export type MarmitaSize = 'P' | 'M' | 'G';

export type CustomerOrigin = 'olimpia' | 'turista';

export type DeliveryMode = 'cidade' | 'chacara' | 'retirada';

export type PaymentMethod = 'pix' | 'dinheiro' | 'cartao';

export interface DishItem {
  id: string;
  name: string;
  description: string;
  prices: Record<MarmitaSize, number>;
  imageUrl?: string;
  available: boolean;
}

export interface DrinkItem {
  id: string;
  name: string;
  volume: string;
  price: number;
  available: boolean;
}

export interface StoreConfig {
  name: string;
  tagline: string;
  whatsappPhone: string;
  pickupAddress: string;
  cutoffTime: string;
  cityDeliveryFee: number;
  ruralDeliveryFee: number;
  pixKey: string;
  pixHolder: string;
}

export interface CartDishLine {
  lineId: string;
  dishId: string;
  name: string;
  size: MarmitaSize;
  unitPrice: number;
  quantity: number;
  note?: string;
}

export interface CartDrinkLine {
  drinkId: string;
  name: string;
  volume: string;
  unitPrice: number;
  quantity: number;
}

export interface CustomerDetails {
  customerName: string;
  origin: CustomerOrigin;
  deliveryMode: DeliveryMode;
  streetAddress: string;
  houseNumber: string;
  neighborhood: string;
  referencePoint: string;
  paymentMethod: PaymentMethod;
  changeFor: string;
}

export interface ValidationErrors {
  cart?: string;
  customerName?: string;
  streetAddress?: string;
  houseNumber?: string;
  neighborhood?: string;
  referencePoint?: string;
}

export interface OrderTotals {
  dishesSubtotal: number;
  drinksSubtotal: number;
  subtotal: number;
  deliveryFee: number;
  total: number;
  itemCount: number;
}
