import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildDailyMenuBroadcastMessage,
  buildOrderWhatsAppMessage,
  buildWhatsAppUrl,
  calculateOrderTotals,
  formatPhoneDisplay,
  normalizeWhatsAppDigits,
  validateOrder,
} from './whatsappBuilder';
import { DEFAULT_DISHES, DEFAULT_DRINKS, DEFAULT_STORE_CONFIG } from '../data/defaultMenu';
import type { CartDishLine, CartDrinkLine, CustomerDetails } from '../types/menu';

test('calculates totals matching Santo Barril receipt (Tilápia G 28 + Coca 2L 14 + Entrega 2 = 44)', () => {
  const dishes: CartDishLine[] = [
    {
      lineId: 'l1',
      dishId: 'file-tilapia',
      name: 'Filé de Tilápia',
      size: 'G',
      unitPrice: 28,
      quantity: 1,
    },
  ];
  const drinks: CartDrinkLine[] = [
    {
      drinkId: 'coca-2l',
      name: 'Coca-Cola',
      volume: '2 Litros',
      unitPrice: 14,
      quantity: 1,
    },
  ];
  const totals = calculateOrderTotals(dishes, drinks, 'cidade', DEFAULT_STORE_CONFIG);
  assert.equal(totals.dishesSubtotal, 28);
  assert.equal(totals.drinksSubtotal, 14);
  assert.equal(totals.subtotal, 42);
  assert.equal(totals.deliveryFee, 2);
  assert.equal(totals.total, 44);
  assert.equal(totals.itemCount, 2);
});

test('sets delivery fee to 0 for retirada and rural fee for chacara', () => {
  const dishes: CartDishLine[] = [
    {
      lineId: 'l1',
      dishId: 'bife-acebolado',
      name: 'Bife Acebolado',
      size: 'M',
      unitPrice: 25,
      quantity: 1,
    },
  ];
  const pickupTotals = calculateOrderTotals(dishes, [], 'retirada', DEFAULT_STORE_CONFIG);
  assert.equal(pickupTotals.deliveryFee, 0);
  assert.equal(pickupTotals.total, 25);

  const ruralTotals = calculateOrderTotals(dishes, [], 'chacara', DEFAULT_STORE_CONFIG);
  assert.equal(ruralTotals.deliveryFee, 7);
  assert.equal(ruralTotals.total, 32);
});

test('validates required reference point specifically for chacara delivery', () => {
  const dishes: CartDishLine[] = [
    {
      lineId: 'l1',
      dishId: 'file-tilapia',
      name: 'Filé de Tilápia',
      size: 'G',
      unitPrice: 28,
      quantity: 1,
    },
  ];
  const details: CustomerDetails = {
    customerName: 'Bruno',
    origin: 'turista',
    deliveryMode: 'chacara',
    streetAddress: 'Rodovia João Custódio Sobrinho, km 01',
    houseNumber: 'S/N',
    neighborhood: 'Chácara Boa Esperança',
    referencePoint: '',
    paymentMethod: 'pix',
    changeFor: '',
  };
  const errors = validateOrder(details, dishes, []);
  assert.ok(errors.referencePoint);
  assert.equal(errors.streetAddress, undefined);

  const validErrors = validateOrder(
    { ...details, referencePoint: 'Portão branco com duas palmeiras' },
    dishes,
    [],
  );
  assert.deepEqual(validErrors, {});
});

test('formats complete WhatsApp pre-message with customer origin, items, observation, and total', () => {
  const message = buildOrderWhatsAppMessage({
    store: DEFAULT_STORE_CONFIG,
    dishes: [
      {
        lineId: 'l1',
        dishId: 'file-tilapia',
        name: 'Filé de Tilápia',
        size: 'G',
        unitPrice: 28,
        quantity: 1,
        note: 'Sem macarrão',
      },
    ],
    drinks: [
      {
        drinkId: 'coca-2l',
        name: 'Coca-Cola',
        volume: '2 Litros',
        unitPrice: 14,
        quantity: 1,
      },
    ],
    details: {
      customerName: 'Bruno',
      origin: 'turista',
      deliveryMode: 'cidade',
      streetAddress: 'Rodovia João Custódio Sobrinho, km 01',
      houseNumber: 'S/N',
      neighborhood: 'Chácara Boa Esperança',
      referencePoint: 'Portão aberto na entrada',
      paymentMethod: 'pix',
      changeFor: '',
    },
  });

  assert.match(message, /\*PEDIDO - SANTO BARRIL\*/);
  assert.match(message, /Bruno \(Turista \/ Visitante\)/);
  assert.match(message, /1x Filé de Tilápia \(G\)/);
  assert.match(message, /_Obs: Sem macarrão_/);
  assert.match(message, /1x Coca-Cola 2 Litros/);
  assert.match(message, /TOTAL: R\$\s*44,00/);
});

test('normalizes Brazilian phone numbers and generates encoded wa.me URL', () => {
  assert.equal(normalizeWhatsAppDigits('(17) 99638-0320'), '5517996380320');
  assert.equal(formatPhoneDisplay('5517996380320'), '(17) 99638-0320');
  const url = buildWhatsAppUrl('(17) 99638-0320', 'Olá Santo Barril');
  assert.equal(url, 'https://wa.me/5517996380320?text=Ol%C3%A1%20Santo%20Barril');
});

test('builds daily broadcast pre-message excluding sold-out dishes', () => {
  const dishes = DEFAULT_DISHES.map((d) =>
    d.id === 'bife-acebolado' ? { ...d, available: false } : d,
  );
  const broadcast = buildDailyMenuBroadcastMessage({
    store: DEFAULT_STORE_CONFIG,
    dishes,
    drinks: DEFAULT_DRINKS,
    orderLink: 'https://santobarril.exemplo',
  });
  assert.match(broadcast, /Filé de Tilápia/);
  assert.doesNotMatch(broadcast, /Bife Acebolado/);
  assert.match(broadcast, /13:45/);
  assert.match(broadcast, /https:\/\/santobarril\.exemplo/);
});
