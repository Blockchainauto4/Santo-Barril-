import React, { useMemo, useState } from 'react';
import {
  AlertCircle,
  Check,
  Copy,
  Edit3,
  ExternalLink,
  Minus,
  Plus,
  RotateCcw,
  Trash2,
} from 'lucide-react';
import type {
  CartDishLine,
  CartDrinkLine,
  CustomerDetails,
  DeliveryMode,
  PaymentMethod,
  StoreConfig,
  ValidationErrors,
} from '../types/menu';
import {
  buildOrderWhatsAppMessage,
  buildWhatsAppUrl,
  calculateOrderTotals,
  formatCurrencyBRL,
  hasValidationErrors,
  validateOrder,
} from '../utils/whatsappBuilder';

interface OrderBuilderPanelProps {
  store: StoreConfig;
  cartDishes: CartDishLine[];
  cartDrinks: CartDrinkLine[];
  details: CustomerDetails;
  onUpdateDetails: (patch: Partial<CustomerDetails>) => void;
  onUpdateDishQty: (lineId: string, delta: number) => void;
  onRemoveDish: (lineId: string) => void;
  onAdjustDrinkById: (drinkId: string, delta: number) => void;
  onClearCart: () => void;
}

export const OrderBuilderPanel: React.FC<OrderBuilderPanelProps> = ({
  store,
  cartDishes,
  cartDrinks,
  details,
  onUpdateDetails,
  onUpdateDishQty,
  onRemoveDish,
  onAdjustDrinkById,
  onClearCart,
}) => {
  const [showErrors, setShowErrors] = useState(false);
  const [copiedMessage, setCopiedMessage] = useState(false);
  const [copiedPix, setCopiedPix] = useState(false);
  const [isEditingMessage, setIsEditingMessage] = useState(false);
  const [customMessage, setCustomMessage] = useState<string | null>(null);

  const totals = useMemo(
    () => calculateOrderTotals(cartDishes, cartDrinks, details.deliveryMode, store),
    [cartDishes, cartDrinks, details.deliveryMode, store],
  );

  const generatedMessage = useMemo(
    () =>
      buildOrderWhatsAppMessage({
        store,
        dishes: cartDishes,
        drinks: cartDrinks,
        details,
      }),
    [store, cartDishes, cartDrinks, details],
  );

  const activeMessage = customMessage !== null ? customMessage : generatedMessage;

  const errors: ValidationErrors = useMemo(
    () => validateOrder(details, cartDishes, cartDrinks),
    [details, cartDishes, cartDrinks],
  );

  const isValid = !hasValidationErrors(errors);
  const whatsappUrl = useMemo(
    () => buildWhatsAppUrl(store.whatsappPhone, activeMessage),
    [store.whatsappPhone, activeMessage],
  );

  const handleCopyMessage = async () => {
    setShowErrors(true);
    if (!isValid) return;
    try {
      await navigator.clipboard.writeText(activeMessage);
      setCopiedMessage(true);
      setTimeout(() => setCopiedMessage(false), 2000);
    } catch {
      setCopiedMessage(false);
    }
  };

  const handleCopyPix = async () => {
    try {
      await navigator.clipboard.writeText(store.pixKey);
      setCopiedPix(true);
      setTimeout(() => setCopiedPix(false), 2000);
    } catch {
      setCopiedPix(false);
    }
  };

  const handleInvalidSend = () => {
    setShowErrors(true);
  };

  const deliveryOptions: { id: DeliveryMode; label: string; sub: string }[] = [
    {
      id: 'cidade',
      label: 'Entrega Olímpia',
      sub: formatCurrencyBRL(store.cityDeliveryFee),
    },
    {
      id: 'chacara',
      label: 'Chácara / Rural',
      sub: formatCurrencyBRL(store.ruralDeliveryFee),
    },
    {
      id: 'retirada',
      label: 'Retirar no local',
      sub: 'Grátis',
    },
  ];

  const paymentOptions: { id: PaymentMethod; label: string }[] = [
    { id: 'pix', label: 'Pix' },
    { id: 'cartao', label: 'Cartão' },
    { id: 'dinheiro', label: 'Dinheiro' },
  ];

  return (
    <aside
      id="secao-pre-mensagem"
      aria-label="Resumo do pedido e pré-mensagem WhatsApp"
      className="rounded-2xl border border-[#E6E1D8] bg-white p-5 sm:p-6 lg:sticky lg:top-22"
    >
      <div className="flex items-center justify-between gap-3 border-b border-[#E6E1D8] pb-4">
        <div>
          <h2 className="font-display text-xl font-bold text-[#1F1D1A]">Seu Pedido</h2>
          <p className="mt-0.5 text-xs text-[#6A6258] tabular-nums">
            {totals.itemCount === 0
              ? 'Nenhum item adicionado ainda'
              : `${totals.itemCount} ${totals.itemCount === 1 ? 'item selecionado' : 'itens selecionados'}`}
          </p>
        </div>
        {totals.itemCount > 0 && (
          <button
            type="button"
            onClick={onClearCart}
            className="min-h-[36px] rounded-lg px-2.5 py-1 text-xs font-medium text-[#7A3E2E] transition-colors hover:bg-[#FAF1EE] cursor-pointer"
          >
            Limpar
          </button>
        )}
      </div>

      {/* Cart Items */}
      <div className="mt-4">
        {totals.itemCount === 0 ? (
          <div className="rounded-xl border border-dashed border-[#D9D2C7] bg-[#FAF8F5] p-5 text-center">
            <p className="text-sm font-medium text-[#4A443C]">Seu pedido está vazio</p>
            <p className="mt-1 text-xs text-[#736B60]">
              Escolha uma marmita (P, M ou G) ou bebida ao lado para montar a pré-mensagem.
            </p>
          </div>
        ) : (
          <ul className="divide-y divide-[#EFEAE2]" aria-label="Itens no pedido">
            {cartDishes.map((item) => (
              <li key={item.lineId} className="flex items-start justify-between gap-3 py-3">
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-semibold text-[#1F1D1A]">
                    {item.name} ({item.size})
                  </p>
                  {item.note && (
                    <p className="mt-0.5 text-xs text-[#6A6258]">Obs: {item.note}</p>
                  )}
                  <p className="mt-0.5 text-xs font-medium text-[#15803D] tabular-nums">
                    {formatCurrencyBRL(item.unitPrice * item.quantity)}
                  </p>
                </div>
                <div className="flex items-center gap-1 shrink-0">
                  <button
                    type="button"
                    onClick={() => onUpdateDishQty(item.lineId, -1)}
                    aria-label={`Diminuir quantidade de ${item.name} (${item.size})`}
                    className="flex h-8 w-8 items-center justify-center rounded-md border border-[#DED8CE] bg-[#FAF8F5] text-[#1F1D1A] hover:bg-[#EFEAE2] cursor-pointer"
                  >
                    <Minus className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                  <span className="w-6 text-center text-xs font-semibold tabular-nums">
                    {item.quantity}
                  </span>
                  <button
                    type="button"
                    onClick={() => onUpdateDishQty(item.lineId, 1)}
                    aria-label={`Aumentar quantidade de ${item.name} (${item.size})`}
                    className="flex h-8 w-8 items-center justify-center rounded-md border border-[#DED8CE] bg-[#FAF8F5] text-[#1F1D1A] hover:bg-[#EFEAE2] cursor-pointer"
                  >
                    <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onRemoveDish(item.lineId)}
                    aria-label={`Remover ${item.name} (${item.size})`}
                    className="ml-1 flex h-8 w-8 items-center justify-center rounded-md text-[#736B60] hover:bg-[#FAF1EE] hover:text-[#991B1B] cursor-pointer"
                  >
                    <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </div>
              </li>
            ))}

            {cartDrinks.map((drink) => (
              <li key={drink.drinkId} className="flex items-center justify-between gap-3 py-3">
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-semibold text-[#1F1D1A]">
                    {drink.name} {drink.volume}
                  </p>
                  <p className="mt-0.5 text-xs font-medium text-[#15803D] tabular-nums">
                    {formatCurrencyBRL(drink.unitPrice * drink.quantity)}
                  </p>
                </div>
                <div className="flex items-center gap-1 shrink-0">
                  <button
                    type="button"
                    onClick={() => onAdjustDrinkById(drink.drinkId, -1)}
                    aria-label={`Diminuir quantidade de ${drink.name}`}
                    className="flex h-8 w-8 items-center justify-center rounded-md border border-[#DED8CE] bg-[#FAF8F5] text-[#1F1D1A] hover:bg-[#EFEAE2] cursor-pointer"
                  >
                    <Minus className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                  <span className="w-6 text-center text-xs font-semibold tabular-nums">
                    {drink.quantity}
                  </span>
                  <button
                    type="button"
                    onClick={() => onAdjustDrinkById(drink.drinkId, 1)}
                    aria-label={`Aumentar quantidade de ${drink.name}`}
                    className="flex h-8 w-8 items-center justify-center rounded-md border border-[#DED8CE] bg-[#FAF8F5] text-[#1F1D1A] hover:bg-[#EFEAE2] cursor-pointer"
                  >
                    <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}
        {showErrors && errors.cart && (
          <p role="alert" className="mt-2 flex items-center gap-1.5 text-xs font-medium text-[#B91C1C]">
            <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>{errors.cart}</span>
          </p>
        )}
      </div>

      {/* Customer & Delivery Details */}
      <div className="mt-5 space-y-4 border-t border-[#E6E1D8] pt-5">
        <div>
          <label htmlFor="customer-name" className="block text-xs font-semibold text-[#2E2A24]">
            Seu nome
          </label>
          <input
            id="customer-name"
            type="text"
            value={details.customerName}
            onChange={(e) => onUpdateDetails({ customerName: e.target.value })}
            placeholder="Ex: Bruno"
            className="mt-1.5 w-full min-h-[42px] rounded-lg border border-[#DED8CE] bg-[#FAF8F5] px-3 py-2 text-sm text-[#1F1D1A] placeholder:text-[#8A8175] focus:border-[#15803D] focus:bg-white focus:outline-none"
          />
          {showErrors && errors.customerName && (
            <p role="alert" className="mt-1 text-xs font-medium text-[#B91C1C]">
              {errors.customerName}
            </p>
          )}
        </div>

        <div>
          <span className="block text-xs font-semibold text-[#2E2A24]">
            Você é morador de Olímpia ou turista?
          </span>
          <div className="mt-1.5 grid grid-cols-2 gap-1.5 rounded-xl bg-[#F4F0E8] p-1">
            <button
              type="button"
              onClick={() => onUpdateDetails({ origin: 'olimpia' })}
              className={`min-h-[40px] rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                details.origin === 'olimpia'
                  ? 'bg-white text-[#1F1D1A] shadow-sm ring-1 ring-[#D9D2C7]'
                  : 'text-[#5E574E] hover:text-[#1F1D1A]'
              }`}
            >
              Morador de Olímpia
            </button>
            <button
              type="button"
              onClick={() => onUpdateDetails({ origin: 'turista' })}
              className={`min-h-[40px] rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                details.origin === 'turista'
                  ? 'bg-white text-[#1F1D1A] shadow-sm ring-1 ring-[#D9D2C7]'
                  : 'text-[#5E574E] hover:text-[#1F1D1A]'
              }`}
            >
              Turista / Visitante
            </button>
          </div>
        </div>

        <div>
          <span className="block text-xs font-semibold text-[#2E2A24]">Entrega ou Retirada</span>
          <div className="mt-1.5 grid grid-cols-3 gap-1.5 rounded-xl bg-[#F4F0E8] p-1">
            {deliveryOptions.map((opt) => {
              const active = details.deliveryMode === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => onUpdateDetails({ deliveryMode: opt.id })}
                  className={`min-h-[44px] rounded-lg px-2 py-1.5 text-center transition-colors cursor-pointer ${
                    active
                      ? 'bg-white text-[#1F1D1A] shadow-sm ring-1 ring-[#D9D2C7]'
                      : 'text-[#5E574E] hover:text-[#1F1D1A]'
                  }`}
                >
                  <span className="block text-[11px] font-semibold leading-tight">{opt.label}</span>
                  <span className="mt-0.5 block text-[11px] font-medium text-[#15803D] tabular-nums">
                    {opt.sub}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {details.deliveryMode === 'retirada' ? (
          <div className="rounded-xl border border-[#E6E1D8] bg-[#FAF8F5] p-3.5">
            <p className="text-xs font-semibold text-[#1F1D1A]">Retirada no balcão</p>
            <p className="mt-1 text-xs leading-relaxed text-[#5E574E]">{store.pickupAddress}</p>
          </div>
        ) : (
          <div className="space-y-3">
            {details.deliveryMode === 'chacara' && (
              <div className="rounded-xl border border-[#E5C99B] bg-[#FFF9EE] p-3 text-xs leading-relaxed text-[#7C4A03]">
                Para chácaras, sítios ou rodovias, informe o nome da chácara e o ponto de referência do portão para o entregador não se perder.
              </div>
            )}

            <div>
              <label htmlFor="street-address" className="block text-xs font-semibold text-[#2E2A24]">
                Rua, Avenida ou Rodovia
              </label>
              <input
                id="street-address"
                type="text"
                value={details.streetAddress}
                onChange={(e) => onUpdateDetails({ streetAddress: e.target.value })}
                placeholder="Ex: Rodovia João Custódio Sobrinho, km 01"
                className="mt-1 w-full min-h-[42px] rounded-lg border border-[#DED8CE] bg-[#FAF8F5] px-3 py-2 text-sm text-[#1F1D1A] placeholder:text-[#8A8175] focus:border-[#15803D] focus:bg-white focus:outline-none"
              />
              {showErrors && errors.streetAddress && (
                <p role="alert" className="mt-1 text-xs font-medium text-[#B91C1C]">
                  {errors.streetAddress}
                </p>
              )}
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label htmlFor="house-number" className="block text-xs font-semibold text-[#2E2A24]">
                  Número / Lote
                </label>
                <input
                  id="house-number"
                  type="text"
                  value={details.houseNumber}
                  onChange={(e) => onUpdateDetails({ houseNumber: e.target.value })}
                  placeholder="Ex: 3093 ou S/N"
                  className="mt-1 w-full min-h-[42px] rounded-lg border border-[#DED8CE] bg-[#FAF8F5] px-3 py-2 text-sm text-[#1F1D1A] placeholder:text-[#8A8175] focus:border-[#15803D] focus:bg-white focus:outline-none"
                />
                {showErrors && errors.houseNumber && (
                  <p role="alert" className="mt-1 text-xs font-medium text-[#B91C1C]">
                    {errors.houseNumber}
                  </p>
                )}
              </div>

              <div>
                <label htmlFor="neighborhood" className="block text-xs font-semibold text-[#2E2A24]">
                  {details.deliveryMode === 'chacara' ? 'Nome da Chácara' : 'Bairro'}
                </label>
                <input
                  id="neighborhood"
                  type="text"
                  value={details.neighborhood}
                  onChange={(e) => onUpdateDetails({ neighborhood: e.target.value })}
                  placeholder={
                    details.deliveryMode === 'chacara'
                      ? 'Ex: Chácara Boa Esperança'
                      : 'Ex: Jardim Amélia Dionísio'
                  }
                  className="mt-1 w-full min-h-[42px] rounded-lg border border-[#DED8CE] bg-[#FAF8F5] px-3 py-2 text-sm text-[#1F1D1A] placeholder:text-[#8A8175] focus:border-[#15803D] focus:bg-white focus:outline-none"
                />
                {showErrors && errors.neighborhood && (
                  <p role="alert" className="mt-1 text-xs font-medium text-[#B91C1C]">
                    {errors.neighborhood}
                  </p>
                )}
              </div>
            </div>

            <div>
              <label htmlFor="reference-point" className="block text-xs font-semibold text-[#2E2A24]">
                Ponto de referência / Portão{' '}
                <span className="font-normal text-[#6A6258]">
                  {details.deliveryMode === 'chacara' ? '(obrigatório)' : '(opcional)'}
                </span>
              </label>
              <input
                id="reference-point"
                type="text"
                value={details.referencePoint}
                onChange={(e) => onUpdateDetails({ referencePoint: e.target.value })}
                placeholder="Ex: Portão aberto com duas palmeiras na entrada"
                className="mt-1 w-full min-h-[42px] rounded-lg border border-[#DED8CE] bg-[#FAF8F5] px-3 py-2 text-sm text-[#1F1D1A] placeholder:text-[#8A8175] focus:border-[#15803D] focus:bg-white focus:outline-none"
              />
              {showErrors && errors.referencePoint && (
                <p role="alert" className="mt-1 text-xs font-medium text-[#B91C1C]">
                  {errors.referencePoint}
                </p>
              )}
            </div>
          </div>
        )}

        {/* Payment */}
        <div>
          <span className="block text-xs font-semibold text-[#2E2A24]">Forma de pagamento</span>
          <div className="mt-1.5 grid grid-cols-3 gap-1.5 rounded-xl bg-[#F4F0E8] p-1">
            {paymentOptions.map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => onUpdateDetails({ paymentMethod: opt.id })}
                className={`min-h-[40px] rounded-lg px-2 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                  details.paymentMethod === opt.id
                    ? 'bg-white text-[#1F1D1A] shadow-sm ring-1 ring-[#D9D2C7]'
                    : 'text-[#5E574E] hover:text-[#1F1D1A]'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>

          {details.paymentMethod === 'pix' && store.pixKey && (
            <div className="mt-2.5 flex items-center justify-between gap-2 rounded-xl border border-[#E6E1D8] bg-[#FAF8F5] px-3.5 py-2.5">
              <div className="min-w-0">
                <p className="text-[11px] font-medium text-[#6A6258]">
                  Chave Pix ({store.pixHolder})
                </p>
                <p className="truncate font-mono-num text-xs font-semibold text-[#1F1D1A]">
                  {store.pixKey}
                </p>
              </div>
              <button
                type="button"
                onClick={handleCopyPix}
                className="min-h-[36px] shrink-0 rounded-lg border border-[#DED8CE] bg-white px-2.5 py-1 text-xs font-semibold text-[#1F1D1A] hover:bg-[#EFEAE2] cursor-pointer whitespace-nowrap"
              >
                {copiedPix ? 'Copiada!' : 'Copiar Pix'}
              </button>
            </div>
          )}

          {details.paymentMethod === 'dinheiro' && (
            <div className="mt-2.5">
              <label htmlFor="change-for" className="block text-xs font-medium text-[#5E574E]">
                Precisa de troco para quanto? (opcional)
              </label>
              <input
                id="change-for"
                type="text"
                value={details.changeFor}
                onChange={(e) => onUpdateDetails({ changeFor: e.target.value })}
                placeholder="Ex: R$ 50,00 ou Não precisa"
                className="mt-1 w-full min-h-[40px] rounded-lg border border-[#DED8CE] bg-[#FAF8F5] px-3 py-2 text-sm text-[#1F1D1A] placeholder:text-[#8A8175] focus:border-[#15803D] focus:bg-white focus:outline-none"
              />
            </div>
          )}
        </div>
      </div>

      {/* Totals */}
      <div className="mt-5 space-y-1.5 border-t border-[#E6E1D8] pt-4 text-sm">
        <div className="flex justify-between text-[#5E574E]">
          <span>Subtotal</span>
          <span className="tabular-nums">{formatCurrencyBRL(totals.subtotal)}</span>
        </div>
        <div className="flex justify-between text-[#5E574E]">
          <span>Taxa de entrega</span>
          <span className="tabular-nums">
            {details.deliveryMode === 'retirada'
              ? 'Grátis'
              : formatCurrencyBRL(totals.deliveryFee)}
          </span>
        </div>
        <div className="flex justify-between pt-1.5 text-base font-bold text-[#1F1D1A]">
          <span>Total do Pedido</span>
          <span className="text-[#15803D] tabular-nums">{formatCurrencyBRL(totals.total)}</span>
        </div>
      </div>

      {/* Live WhatsApp Pre-Message Preview */}
      <div className="mt-5 border-t border-[#E6E1D8] pt-4">
        <div className="flex items-center justify-between gap-2">
          <span className="text-xs font-semibold text-[#2E2A24]">
            Prévia da pré-mensagem WhatsApp
          </span>
          <div className="flex items-center gap-2">
            {customMessage !== null && (
              <button
                type="button"
                onClick={() => {
                  setCustomMessage(null);
                  setIsEditingMessage(false);
                }}
                className="inline-flex items-center gap-1 text-xs font-medium text-[#6A6258] hover:text-[#1F1D1A] cursor-pointer"
              >
                <RotateCcw className="h-3 w-3" aria-hidden="true" />
                <span>Restaurar</span>
              </button>
            )}
            <button
              type="button"
              onClick={() => setIsEditingMessage((prev) => !prev)}
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#15803D] hover:text-[#166534] cursor-pointer"
            >
              <Edit3 className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{isEditingMessage ? 'Concluir edição' : 'Editar texto'}</span>
            </button>
          </div>
        </div>

        {isEditingMessage ? (
          <div className="mt-2">
            <label htmlFor="custom-whatsapp-msg" className="sr-only">
              Editar pré-mensagem do WhatsApp
            </label>
            <textarea
              id="custom-whatsapp-msg"
              rows={9}
              value={activeMessage}
              onChange={(e) => setCustomMessage(e.target.value)}
              className="w-full rounded-xl border border-[#B7D8BF] bg-[#EEF8F0] p-3 font-mono text-xs leading-relaxed text-[#142619] focus:border-[#15803D] focus:outline-none"
            />
          </div>
        ) : (
          <pre
            data-testid="whatsapp-preview"
            className="mt-2 max-h-60 overflow-y-auto whitespace-pre-wrap break-words rounded-xl border border-[#CBE5D1] bg-[#E9F7EC] p-3.5 font-sans text-xs leading-relaxed text-[#142619]"
          >
            {activeMessage}
          </pre>
        )}
      </div>

      {/* Actions */}
      <div className="mt-4 space-y-2.5">
        {isValid ? (
          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="flex w-full min-h-[48px] items-center justify-center gap-2 rounded-xl bg-[#15803D] px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#166534] whitespace-nowrap"
          >
            <span>Enviar Pedido no WhatsApp</span>
            <ExternalLink className="h-4 w-4" aria-hidden="true" />
          </a>
        ) : (
          <button
            type="button"
            onClick={handleInvalidSend}
            className="flex w-full min-h-[48px] items-center justify-center gap-2 rounded-xl bg-[#15803D] px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#166534] whitespace-nowrap cursor-pointer"
          >
            <span>Enviar Pedido no WhatsApp</span>
            <ExternalLink className="h-4 w-4" aria-hidden="true" />
          </button>
        )}

        <button
          type="button"
          onClick={handleCopyMessage}
          className="flex w-full min-h-[44px] items-center justify-center gap-2 rounded-xl border border-[#D9D2C7] bg-[#FAF8F5] px-4 py-2.5 text-sm font-semibold text-[#1F1D1A] transition-colors hover:bg-[#EFEAE2] whitespace-nowrap cursor-pointer"
        >
          {copiedMessage ? (
            <>
              <Check className="h-4 w-4 text-[#15803D]" aria-hidden="true" />
              <span className="text-[#15803D]">Pré-mensagem copiada!</span>
            </>
          ) : (
            <>
              <Copy className="h-4 w-4 text-[#5E574E]" aria-hidden="true" />
              <span>Copiar Pré-Mensagem</span>
            </>
          )}
        </button>
      </div>
    </aside>
  );
};
