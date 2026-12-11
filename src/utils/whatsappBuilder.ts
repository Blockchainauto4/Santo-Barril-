import type {
  CartDishLine,
  CartDrinkLine,
  CustomerDetails,
  DeliveryMode,
  DishItem,
  DrinkItem,
  OrderTotals,
  StoreConfig,
  ValidationErrors,
} from '../types/menu';

export function formatCurrencyBRL(value: number): string {
  return value.toLocaleString('pt-BR', {
    style: 'currency',
    currency: 'BRL',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}

export function normalizeWhatsAppDigits(rawPhone: string): string {
  const digits = rawPhone.replace(/\D/g, '');
  if (!digits) return '';
  if (digits.startsWith('55') && digits.length >= 12) {
    return digits;
  }
  if (digits.length === 10 || digits.length === 11) {
    return `55${digits}`;
  }
  return digits;
}

export function formatPhoneDisplay(rawPhone: string): string {
  const digits = rawPhone.replace(/\D/g, '');
  const local = digits.startsWith('55') && digits.length > 11 ? digits.slice(2) : digits;
  if (local.length === 11) {
    return `(${local.slice(0, 2)}) ${local.slice(2, 7)}-${local.slice(7)}`;
  }
  if (local.length === 10) {
    return `(${local.slice(0, 2)}) ${local.slice(2, 6)}-${local.slice(6)}`;
  }
  return rawPhone;
}

export function getDeliveryFee(mode: DeliveryMode, store: StoreConfig): number {
  if (mode === 'retirada') return 0;
  if (mode === 'chacara') return Math.max(0, store.ruralDeliveryFee);
  return Math.max(0, store.cityDeliveryFee);
}

export function calculateOrderTotals(
  dishes: CartDishLine[],
  drinks: CartDrinkLine[],
  deliveryMode: DeliveryMode,
  store: StoreConfig,
): OrderTotals {
  const dishesSubtotal = dishes.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0);
  const drinksSubtotal = drinks.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0);
  const subtotal = dishesSubtotal + drinksSubtotal;
  const itemCount =
    dishes.reduce((sum, item) => sum + item.quantity, 0) +
    drinks.reduce((sum, item) => sum + item.quantity, 0);
  const deliveryFee = itemCount > 0 ? getDeliveryFee(deliveryMode, store) : 0;
  return {
    dishesSubtotal,
    drinksSubtotal,
    subtotal,
    deliveryFee,
    total: subtotal + deliveryFee,
    itemCount,
  };
}

export function validateOrder(
  details: CustomerDetails,
  dishes: CartDishLine[],
  drinks: CartDrinkLine[],
): ValidationErrors {
  const errors: ValidationErrors = {};
  const hasItems = dishes.some((d) => d.quantity > 0) || drinks.some((b) => b.quantity > 0);
  if (!hasItems) {
    errors.cart = 'Adicione pelo menos uma marmita ou bebida ao pedido.';
  }
  if (!details.customerName.trim()) {
    errors.customerName = 'Informe seu nome para identificar o pedido.';
  }
  if (details.deliveryMode !== 'retirada') {
    if (!details.streetAddress.trim()) {
      errors.streetAddress = 'Informe a rua, avenida ou rodovia.';
    }
    if (!details.houseNumber.trim()) {
      errors.houseNumber =
        details.deliveryMode === 'chacara'
          ? 'Informe o número, km ou escreva S/N.'
          : 'Informe o número da casa ou apartamento.';
    }
    if (!details.neighborhood.trim()) {
      errors.neighborhood =
        details.deliveryMode === 'chacara'
          ? 'Informe o nome da chácara, condomínio ou região.'
          : 'Informe o bairro.';
    }
    if (details.deliveryMode === 'chacara' && !details.referencePoint.trim()) {
      errors.referencePoint =
        'Para chácaras e sítios, informe o portão, cor do muro ou ponto de referência.';
    }
  }
  return errors;
}

export function hasValidationErrors(errors: ValidationErrors): boolean {
  return Object.keys(errors).length > 0;
}

export function buildOrderWhatsAppMessage(params: {
  store: StoreConfig;
  dishes: CartDishLine[];
  drinks: CartDrinkLine[];
  details: CustomerDetails;
}): string {
  const { store, dishes, drinks, details } = params;
  const activeDishes = dishes.filter((d) => d.quantity > 0);
  const activeDrinks = drinks.filter((b) => b.quantity > 0);
  const totals = calculateOrderTotals(activeDishes, activeDrinks, details.deliveryMode, store);

  const lines: string[] = [];
  lines.push(`*PEDIDO - ${store.name.toUpperCase()}*`);
  lines.push('');

  const customerLabel = details.customerName.trim() || 'Cliente';
  const originLabel =
    details.origin === 'olimpia' ? 'Morador de Olímpia' : 'Turista / Visitante';
  lines.push(`*Cliente:* ${customerLabel} (${originLabel})`);
  lines.push('');

  lines.push('*Itens do Pedido:*');
  if (activeDishes.length === 0 && activeDrinks.length === 0) {
    lines.push('- (Nenhum item selecionado ainda)');
  } else {
    for (const item of activeDishes) {
      const lineTotal = formatCurrencyBRL(item.unitPrice * item.quantity);
      lines.push(`- ${item.quantity}x ${item.name} (${item.size}) — ${lineTotal}`);
      if (item.note && item.note.trim()) {
        lines.push(`  _Obs: ${item.note.trim()}_`);
      }
    }
    for (const drink of activeDrinks) {
      const lineTotal = formatCurrencyBRL(drink.unitPrice * drink.quantity);
      lines.push(`- ${drink.quantity}x ${drink.name} ${drink.volume} — ${lineTotal}`);
    }
  }
  lines.push('');

  if (details.deliveryMode === 'retirada') {
    lines.push(`*Entrega:* Retirada no balcão (${store.pickupAddress})`);
  } else {
    const modeTitle =
      details.deliveryMode === 'chacara'
        ? 'Chácara / Zona Rural'
        : 'Entrega na cidade (Olímpia)';
    lines.push(`*Entrega:* ${modeTitle}`);
    const street = details.streetAddress.trim() || '(rua/rodovia não informada)';
    const num = details.houseNumber.trim() || 'S/N';
    const neigh = details.neighborhood.trim() || '(bairro/chácara não informado)';
    lines.push(`*Endereço:* ${street}, nº ${num} — ${neigh}`);
    if (details.referencePoint.trim()) {
      lines.push(`*Referência:* ${details.referencePoint.trim()}`);
    }
  }
  lines.push('');

  let paymentText = 'Pix';
  if (details.paymentMethod === 'pix') {
    paymentText = 'Pix (envio o comprovante em seguida)';
  } else if (details.paymentMethod === 'dinheiro') {
    paymentText = details.changeFor.trim()
      ? `Dinheiro (troco para ${details.changeFor.trim()})`
      : 'Dinheiro (sem necessidade de troco)';
  } else if (details.paymentMethod === 'cartao') {
    paymentText = 'Cartão na entrega (levar maquininha)';
  }
  lines.push(`*Pagamento:* ${paymentText}`);
  lines.push('');

  lines.push(`Subtotal: ${formatCurrencyBRL(totals.subtotal)}`);
  if (details.deliveryMode === 'retirada') {
    lines.push('Taxa de entrega: Grátis (Retirada)');
  } else {
    lines.push(`Taxa de entrega: ${formatCurrencyBRL(totals.deliveryFee)}`);
  }
  lines.push(`*TOTAL: ${formatCurrencyBRL(totals.total)}*`);

  return lines.join('\n');
}

export function buildDailyMenuBroadcastMessage(params: {
  store: StoreConfig;
  dishes: DishItem[];
  drinks: DrinkItem[];
  orderLink?: string;
}): string {
  const { store, dishes, drinks, orderLink } = params;
  const availableDishes = dishes.filter((d) => d.available);
  const availableDrinks = drinks.filter((b) => b.available);

  const lines: string[] = [];
  lines.push(`*${store.name.toUpperCase()} — Cardápio do Dia*`);
  lines.push(`_${store.tagline}_`);
  lines.push('');
  lines.push('*Pratos de Hoje:*');
  for (const dish of availableDishes) {
    lines.push(`- *${dish.name}*`);
    lines.push(`  ${dish.description}`);
  }
  lines.push('');

  const sampleDish = availableDishes[0];
  if (sampleDish) {
    lines.push(
      `*Tamanhos:* P ${formatCurrencyBRL(sampleDish.prices.P)} | M ${formatCurrencyBRL(
        sampleDish.prices.M,
      )} | G ${formatCurrencyBRL(sampleDish.prices.G)}`,
    );
  }
  if (availableDrinks.length > 0) {
    const drinkList = availableDrinks
      .map((b) => `${b.name} ${b.volume} (${formatCurrencyBRL(b.price)})`)
      .join(' · ');
    lines.push(`*Bebidas:* ${drinkList}`);
  }
  lines.push('');
  lines.push(`*Pedidos para entrega até as ${store.cutoffTime}.*`);
  lines.push(
    `Taxa Olímpia: ${formatCurrencyBRL(store.cityDeliveryFee)} | Chácaras/Rodovia: ${formatCurrencyBRL(
      store.ruralDeliveryFee,
    )} | Retirada: ${store.pickupAddress}`,
  );
  lines.push('');
  if (orderLink && orderLink.trim()) {
    lines.push('*Monte seu pedido em 1 clique por aqui:*');
    lines.push(orderLink.trim());
  } else {
    lines.push('*Para agilizar seu pedido, responda com:*');
    lines.push('1. Prato + Tamanho (P, M ou G) e Bebida');
    lines.push('2. Morador de Olímpia ou Turista');
    lines.push('3. Endereço completo + número + referência');
    lines.push('4. Forma de pagamento (Pix, Cartão ou Dinheiro)');
  }

  return lines.join('\n');
}

export function buildWhatsAppUrl(rawPhone: string, message: string): string {
  const normalized = normalizeWhatsAppDigits(rawPhone);
  const encoded = encodeURIComponent(message);
  if (!normalized) {
    return `https://wa.me/?text=${encoded}`;
  }
  return `https://wa.me/${normalized}?text=${encoded}`;
}
