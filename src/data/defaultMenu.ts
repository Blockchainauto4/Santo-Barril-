import type { CustomerDetails, DishItem, DrinkItem, StoreConfig } from '../types/menu';

export const HERO_IMAGE_URL = '/src/assets/images/hero_marmita_brazilian_1797010886215.jpg';

export const DEFAULT_STORE_CONFIG: StoreConfig = {
  name: 'Santo Barril',
  tagline: 'Comida boa, feita com carinho!',
  whatsappPhone: '17996380320',
  pickupAddress: 'Rua Benjamin Constant, 3093 - Jardim Amélia Dionísio, Olímpia - SP',
  cutoffTime: '13:45',
  cityDeliveryFee: 2,
  ruralDeliveryFee: 7,
  pixKey: '17996380320',
  pixHolder: 'Cicero Jeronimo Beserra de Sousa',
};

export const DEFAULT_DISHES: DishItem[] = [
  {
    id: 'file-tilapia',
    name: 'Filé de Tilápia',
    description: 'Arroz, Feijão, Polenta Frita, Macarrão Alho e Óleo e Salada de Alface e Tomate.',
    prices: { P: 20, M: 25, G: 28 },
    imageUrl: '/src/assets/images/dish_file_tilapia_1797010885514.jpg',
    available: true,
  },
  {
    id: 'bife-acebolado',
    name: 'Bife Acebolado',
    description: 'Arroz, Feijão, Batata Frita, Macarrão Alho e Óleo e Salada de Alface e Tomate.',
    prices: { P: 20, M: 25, G: 28 },
    imageUrl: '/src/assets/images/dish_bife_acebolado_1797010885902.jpg',
    available: true,
  },
  {
    id: 'file-grelhado',
    name: 'Filé Grelhado',
    description: 'Arroz, Feijão, Batata Frita, Macarrão Alho e Óleo e Salada de Alface e Tomate.',
    prices: { P: 20, M: 25, G: 28 },
    imageUrl: '/src/assets/images/dish_file_grelhado_1797010886592.jpg',
    available: true,
  },
];

export const DEFAULT_DRINKS: DrinkItem[] = [
  {
    id: 'coca-2l',
    name: 'Coca-Cola',
    volume: '2 Litros',
    price: 14,
    available: true,
  },
  {
    id: 'coca-lata',
    name: 'Coca-Cola Lata',
    volume: '350ml',
    price: 6,
    available: true,
  },
  {
    id: 'guarana-lata',
    name: 'Guaraná Antarctica Lata',
    volume: '350ml',
    price: 6,
    available: true,
  },
  {
    id: 'agua-500',
    name: 'Água Mineral sem Gás',
    volume: '500ml',
    price: 4,
    available: true,
  },
];

export const INITIAL_CUSTOMER_DETAILS: CustomerDetails = {
  customerName: '',
  origin: 'olimpia',
  deliveryMode: 'cidade',
  streetAddress: '',
  houseNumber: '',
  neighborhood: '',
  referencePoint: '',
  paymentMethod: 'pix',
  changeFor: '',
};
