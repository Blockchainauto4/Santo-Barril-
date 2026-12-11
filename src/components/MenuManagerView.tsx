import React, { useMemo, useState } from 'react';
import { Check, Copy, ExternalLink, Plus, RotateCcw, Trash2 } from 'lucide-react';
import type { DishItem, DrinkItem, StoreConfig } from '../types/menu';
import {
  buildDailyMenuBroadcastMessage,
  buildWhatsAppUrl,
  formatCurrencyBRL,
} from '../utils/whatsappBuilder';

interface MenuManagerViewProps {
  store: StoreConfig;
  dishes: DishItem[];
  drinks: DrinkItem[];
  onUpdateStore: (patch: Partial<StoreConfig>) => void;
  onToggleDishAvailable: (dishId: string) => void;
  onAddDish: (dish: Omit<DishItem, 'id'>) => void;
  onDeleteDish: (dishId: string) => void;
  onToggleDrinkAvailable: (drinkId: string) => void;
  onAddDrink: (drink: Omit<DrinkItem, 'id'>) => void;
  onDeleteDrink: (drinkId: string) => void;
  onResetDefaults: () => void;
}

export const MenuManagerView: React.FC<MenuManagerViewProps> = ({
  store,
  dishes,
  drinks,
  onUpdateStore,
  onToggleDishAvailable,
  onAddDish,
  onDeleteDish,
  onToggleDrinkAvailable,
  onAddDrink,
  onDeleteDrink,
  onResetDefaults,
}) => {
  const [newDishName, setNewDishName] = useState('');
  const [newDishDesc, setNewDishDesc] = useState(
    'Arroz, Feijão, Batata Frita, Macarrão Alho e Óleo e Salada.',
  );
  const [newPriceP, setNewPriceP] = useState('20');
  const [newPriceM, setNewPriceM] = useState('25');
  const [newPriceG, setNewPriceG] = useState('28');
  const [dishFormError, setDishFormError] = useState('');

  const [newDrinkName, setNewDrinkName] = useState('');
  const [newDrinkVol, setNewDrinkVol] = useState('350ml');
  const [newDrinkPrice, setNewDrinkPrice] = useState('6');
  const [drinkFormError, setDrinkFormError] = useState('');

  const [copiedBroadcast, setCopiedBroadcast] = useState(false);

  const currentOrderLink =
    typeof window !== 'undefined' ? window.location.origin : '';

  const broadcastMessage = useMemo(
    () =>
      buildDailyMenuBroadcastMessage({
        store,
        dishes,
        drinks,
        orderLink: currentOrderLink,
      }),
    [store, dishes, drinks, currentOrderLink],
  );

  const broadcastWhatsappUrl = useMemo(
    () => buildWhatsAppUrl('', broadcastMessage),
    [broadcastMessage],
  );

  const handleCopyBroadcast = async () => {
    try {
      await navigator.clipboard.writeText(broadcastMessage);
      setCopiedBroadcast(true);
      setTimeout(() => setCopiedBroadcast(false), 2000);
    } catch {
      setCopiedBroadcast(false);
    }
  };

  const handleCreateDish = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newDishName.trim()) {
      setDishFormError('Informe o nome do prato.');
      return;
    }
    const p = Number(newPriceP) || 20;
    const m = Number(newPriceM) || 25;
    const g = Number(newPriceG) || 28;
    onAddDish({
      name: newDishName.trim(),
      description: newDishDesc.trim() || 'Arroz, feijão e acompanhamentos do dia.',
      prices: { P: p, M: m, G: g },
      available: true,
    });
    setNewDishName('');
    setDishFormError('');
  };

  const handleCreateDrink = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newDrinkName.trim()) {
      setDrinkFormError('Informe o nome da bebida.');
      return;
    }
    const price = Number(newDrinkPrice) || 6;
    onAddDrink({
      name: newDrinkName.trim(),
      volume: newDrinkVol.trim() || 'Unidade',
      price,
      available: true,
    });
    setNewDrinkName('');
    setDrinkFormError('');
  };

  return (
    <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#E6E1D8] pb-5">
        <div>
          <h1 className="font-display text-2xl font-bold text-[#1F1D1A] sm:text-3xl">
            Gerenciar Cardápio e Pré-Mensagem do Dia
          </h1>
          <p className="mt-1 text-sm text-[#5E574E]">
            Atualize pratos, disponibilidade, taxas e gere a mensagem de boas-vindas do WhatsApp Business.
          </p>
        </div>

        <button
          type="button"
          onClick={onResetDefaults}
          className="inline-flex min-h-[40px] items-center gap-2 rounded-lg border border-[#DED8CE] bg-white px-4 py-2 text-xs font-semibold text-[#4A443C] hover:bg-[#F4F0E8] cursor-pointer whitespace-nowrap"
        >
          <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Restaurar Padrão Santo Barril</span>
        </button>
      </div>

      <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12">
        {/* Left: Broadcast Pre-Message + Store Settings */}
        <div className="space-y-6 lg:col-span-5">
          <section className="rounded-2xl border border-[#E6E1D8] bg-white p-5 sm:p-6">
            <h2 className="font-display text-lg font-bold text-[#1F1D1A]">
              Pré-Mensagem de Resposta Rápida (Cardápio do Dia)
            </h2>
            <p className="mt-1 text-xs leading-relaxed text-[#5E574E]">
              Use esta mensagem pronta no WhatsApp Business quando o cliente perguntar o cardápio de hoje.
            </p>

            <pre className="mt-4 max-h-72 overflow-y-auto whitespace-pre-wrap break-words rounded-xl border border-[#CBE5D1] bg-[#E9F7EC] p-4 font-sans text-xs leading-relaxed text-[#142619]">
              {broadcastMessage}
            </pre>

            <div className="mt-4 flex flex-col gap-2 sm:flex-row">
              <button
                type="button"
                onClick={handleCopyBroadcast}
                className="flex flex-1 min-h-[44px] items-center justify-center gap-2 rounded-lg bg-[#15803D] px-4 py-2 text-xs font-semibold text-white hover:bg-[#166534] cursor-pointer whitespace-nowrap"
              >
                {copiedBroadcast ? (
                  <>
                    <Check className="h-4 w-4" aria-hidden="true" />
                    <span>Cardápio copiado!</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-4 w-4" aria-hidden="true" />
                    <span>Copiar Cardápio do Dia</span>
                  </>
                )}
              </button>
              <a
                href={broadcastWhatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex min-h-[44px] items-center justify-center gap-2 rounded-lg border border-[#DED8CE] bg-[#FAF8F5] px-4 py-2 text-xs font-semibold text-[#1F1D1A] hover:bg-[#EFEAE2] whitespace-nowrap"
              >
                <span>Compartilhar</span>
                <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
              </a>
            </div>
          </section>

          <section className="rounded-2xl border border-[#E6E1D8] bg-white p-5 sm:p-6">
            <h2 className="font-display text-lg font-bold text-[#1F1D1A]">Dados da Loja e Taxas</h2>
            <div className="mt-4 space-y-3.5">
              <div>
                <label htmlFor="store-name" className="block text-xs font-semibold text-[#2E2A24]">
                  Nome da Marmitaria
                </label>
                <input
                  id="store-name"
                  type="text"
                  value={store.name}
                  onChange={(e) => onUpdateStore({ name: e.target.value })}
                  className="mt-1 w-full min-h-[40px] rounded-lg border border-[#DED8CE] bg-[#FAF8F5] px-3 py-2 text-sm text-[#1F1D1A] focus:border-[#15803D] focus:bg-white focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label htmlFor="store-phone" className="block text-xs font-semibold text-[#2E2A24]">
                    WhatsApp (com DDD)
                  </label>
                  <input
                    id="store-phone"
                    type="text"
                    value={store.whatsappPhone}
                    onChange={(e) => onUpdateStore({ whatsappPhone: e.target.value })}
                    className="mt-1 w-full min-h-[40px] rounded-lg border border-[#DED8CE] bg-[#FAF8F5] px-3 py-2 text-sm text-[#1F1D1A] focus:border-[#15803D] focus:bg-white focus:outline-none"
                  />
                </div>
                <div>
                  <label htmlFor="store-cutoff" className="block text-xs font-semibold text-[#2E2A24]">
                    Pedidos até as
                  </label>
                  <input
                    id="store-cutoff"
                    type="text"
                    value={store.cutoffTime}
                    onChange={(e) => onUpdateStore({ cutoffTime: e.target.value })}
                    className="mt-1 w-full min-h-[40px] rounded-lg border border-[#DED8CE] bg-[#FAF8F5] px-3 py-2 text-sm text-[#1F1D1A] focus:border-[#15803D] focus:bg-white focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label htmlFor="fee-city" className="block text-xs font-semibold text-[#2E2A24]">
                    Taxa Cidade (R$)
                  </label>
                  <input
                    id="fee-city"
                    type="number"
                    min="0"
                    step="0.5"
                    value={store.cityDeliveryFee}
                    onChange={(e) =>
                      onUpdateStore({ cityDeliveryFee: Math.max(0, Number(e.target.value) || 0) })
                    }
                    className="mt-1 w-full min-h-[40px] rounded-lg border border-[#DED8CE] bg-[#FAF8F5] px-3 py-2 text-sm text-[#1F1D1A] tabular-nums focus:border-[#15803D] focus:bg-white focus:outline-none"
                  />
                </div>
                <div>
                  <label htmlFor="fee-rural" className="block text-xs font-semibold text-[#2E2A24]">
                    Taxa Chácara / Rural (R$)
                  </label>
                  <input
                    id="fee-rural"
                    type="number"
                    min="0"
                    step="0.5"
                    value={store.ruralDeliveryFee}
                    onChange={(e) =>
                      onUpdateStore({ ruralDeliveryFee: Math.max(0, Number(e.target.value) || 0) })
                    }
                    className="mt-1 w-full min-h-[40px] rounded-lg border border-[#DED8CE] bg-[#FAF8F5] px-3 py-2 text-sm text-[#1F1D1A] tabular-nums focus:border-[#15803D] focus:bg-white focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="store-address" className="block text-xs font-semibold text-[#2E2A24]">
                  Endereço para retirada
                </label>
                <input
                  id="store-address"
                  type="text"
                  value={store.pickupAddress}
                  onChange={(e) => onUpdateStore({ pickupAddress: e.target.value })}
                  className="mt-1 w-full min-h-[40px] rounded-lg border border-[#DED8CE] bg-[#FAF8F5] px-3 py-2 text-sm text-[#1F1D1A] focus:border-[#15803D] focus:bg-white focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-1 gap-3">
                <div>
                  <label htmlFor="store-pix" className="block text-xs font-semibold text-[#2E2A24]">
                    Chave Pix
                  </label>
                  <input
                    id="store-pix"
                    type="text"
                    value={store.pixKey}
                    onChange={(e) => onUpdateStore({ pixKey: e.target.value })}
                    className="mt-1 w-full min-h-[40px] rounded-lg border border-[#DED8CE] bg-[#FAF8F5] px-3 py-2 text-sm text-[#1F1D1A] focus:border-[#15803D] focus:bg-white focus:outline-none"
                  />
                </div>
                <div>
                  <label htmlFor="store-pix-holder" className="block text-xs font-semibold text-[#2E2A24]">
                    Titular do Pix
                  </label>
                  <input
                    id="store-pix-holder"
                    type="text"
                    value={store.pixHolder}
                    onChange={(e) => onUpdateStore({ pixHolder: e.target.value })}
                    className="mt-1 w-full min-h-[40px] rounded-lg border border-[#DED8CE] bg-[#FAF8F5] px-3 py-2 text-sm text-[#1F1D1A] focus:border-[#15803D] focus:bg-white focus:outline-none"
                  />
                </div>
              </div>
            </div>
          </section>
        </div>

        {/* Right: Dishes & Drinks Management */}
        <div className="space-y-6 lg:col-span-7">
          <section className="rounded-2xl border border-[#E6E1D8] bg-white p-5 sm:p-6">
            <h2 className="font-display text-lg font-bold text-[#1F1D1A]">Pratos de Hoje</h2>
            <ul className="mt-4 divide-y divide-[#EFEAE2]">
              {dishes.map((dish) => (
                <li
                  key={dish.id}
                  className="flex flex-col gap-3 py-3.5 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-[#1F1D1A]">{dish.name}</p>
                    <p className="mt-0.5 text-xs text-[#5E574E]">{dish.description}</p>
                    <p className="mt-1 text-xs font-medium text-[#15803D] tabular-nums">
                      P {formatCurrencyBRL(dish.prices.P)} · M {formatCurrencyBRL(dish.prices.M)} · G{' '}
                      {formatCurrencyBRL(dish.prices.G)}
                    </p>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => onToggleDishAvailable(dish.id)}
                      className={`min-h-[38px] rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                        dish.available
                          ? 'bg-[#E9F7EC] text-[#14532D] hover:bg-[#D5EEDD]'
                          : 'bg-[#F4F0E8] text-[#6A6258] hover:bg-[#E7E0D4]'
                      }`}
                    >
                      {dish.available ? 'Disponível' : 'Esgotado'}
                    </button>
                    <button
                      type="button"
                      onClick={() => onDeleteDish(dish.id)}
                      aria-label={`Excluir prato ${dish.name}`}
                      className="flex h-9 w-9 items-center justify-center rounded-lg text-[#736B60] hover:bg-[#FAF1EE] hover:text-[#991B1B] cursor-pointer"
                    >
                      <Trash2 className="h-4 w-4" aria-hidden="true" />
                    </button>
                  </div>
                </li>
              ))}
            </ul>

            <form onSubmit={handleCreateDish} className="mt-5 border-t border-[#E6E1D8] pt-5">
              <h3 className="text-sm font-semibold text-[#1F1D1A]">Adicionar novo prato</h3>
              <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div className="sm:col-span-2">
                  <label htmlFor="new-dish-name" className="block text-xs font-medium text-[#5E574E]">
                    Nome do prato
                  </label>
                  <input
                    id="new-dish-name"
                    type="text"
                    value={newDishName}
                    onChange={(e) => setNewDishName(e.target.value)}
                    placeholder="Ex: Parmegiana de Frango"
                    className="mt-1 w-full min-h-[40px] rounded-lg border border-[#DED8CE] bg-[#FAF8F5] px-3 py-2 text-sm text-[#1F1D1A] focus:border-[#15803D] focus:bg-white focus:outline-none"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label htmlFor="new-dish-desc" className="block text-xs font-medium text-[#5E574E]">
                    Acompanhamentos
                  </label>
                  <input
                    id="new-dish-desc"
                    type="text"
                    value={newDishDesc}
                    onChange={(e) => setNewDishDesc(e.target.value)}
                    className="mt-1 w-full min-h-[40px] rounded-lg border border-[#DED8CE] bg-[#FAF8F5] px-3 py-2 text-sm text-[#1F1D1A] focus:border-[#15803D] focus:bg-white focus:outline-none"
                  />
                </div>
                <div className="grid grid-cols-3 gap-2 sm:col-span-2">
                  <div>
                    <label htmlFor="new-price-p" className="block text-xs font-medium text-[#5E574E]">
                      Preço P (R$)
                    </label>
                    <input
                      id="new-price-p"
                      type="number"
                      min="1"
                      value={newPriceP}
                      onChange={(e) => setNewPriceP(e.target.value)}
                      className="mt-1 w-full min-h-[40px] rounded-lg border border-[#DED8CE] bg-[#FAF8F5] px-3 py-2 text-sm tabular-nums focus:border-[#15803D] focus:bg-white focus:outline-none"
                    />
                  </div>
                  <div>
                    <label htmlFor="new-price-m" className="block text-xs font-medium text-[#5E574E]">
                      Preço M (R$)
                    </label>
                    <input
                      id="new-price-m"
                      type="number"
                      min="1"
                      value={newPriceM}
                      onChange={(e) => setNewPriceM(e.target.value)}
                      className="mt-1 w-full min-h-[40px] rounded-lg border border-[#DED8CE] bg-[#FAF8F5] px-3 py-2 text-sm tabular-nums focus:border-[#15803D] focus:bg-white focus:outline-none"
                    />
                  </div>
                  <div>
                    <label htmlFor="new-price-g" className="block text-xs font-medium text-[#5E574E]">
                      Preço G (R$)
                    </label>
                    <input
                      id="new-price-g"
                      type="number"
                      min="1"
                      value={newPriceG}
                      onChange={(e) => setNewPriceG(e.target.value)}
                      className="mt-1 w-full min-h-[40px] rounded-lg border border-[#DED8CE] bg-[#FAF8F5] px-3 py-2 text-sm tabular-nums focus:border-[#15803D] focus:bg-white focus:outline-none"
                    />
                  </div>
                </div>
              </div>
              {dishFormError && (
                <p role="alert" className="mt-2 text-xs font-medium text-[#B91C1C]">
                  {dishFormError}
                </p>
              )}
              <button
                type="submit"
                className="mt-3 inline-flex min-h-[40px] items-center gap-1.5 rounded-lg bg-[#1F1D1A] px-4 py-2 text-xs font-semibold text-white hover:bg-[#35312C] cursor-pointer"
              >
                <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Adicionar Prato</span>
              </button>
            </form>
          </section>

          <section className="rounded-2xl border border-[#E6E1D8] bg-white p-5 sm:p-6">
            <h2 className="font-display text-lg font-bold text-[#1F1D1A]">Bebidas</h2>
            <ul className="mt-4 divide-y divide-[#EFEAE2]">
              {drinks.map((drink) => (
                <li
                  key={drink.id}
                  className="flex items-center justify-between gap-3 py-3"
                >
                  <div>
                    <p className="text-sm font-semibold text-[#1F1D1A]">
                      {drink.name} · {drink.volume}
                    </p>
                    <p className="text-xs font-medium text-[#15803D] tabular-nums">
                      {formatCurrencyBRL(drink.price)}
                    </p>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => onToggleDrinkAvailable(drink.id)}
                      className={`min-h-[38px] rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                        drink.available
                          ? 'bg-[#E9F7EC] text-[#14532D] hover:bg-[#D5EEDD]'
                          : 'bg-[#F4F0E8] text-[#6A6258] hover:bg-[#E7E0D4]'
                      }`}
                    >
                      {drink.available ? 'Disponível' : 'Esgotado'}
                    </button>
                    <button
                      type="button"
                      onClick={() => onDeleteDrink(drink.id)}
                      aria-label={`Excluir bebida ${drink.name}`}
                      className="flex h-9 w-9 items-center justify-center rounded-lg text-[#736B60] hover:bg-[#FAF1EE] hover:text-[#991B1B] cursor-pointer"
                    >
                      <Trash2 className="h-4 w-4" aria-hidden="true" />
                    </button>
                  </div>
                </li>
              ))}
            </ul>

            <form onSubmit={handleCreateDrink} className="mt-5 border-t border-[#E6E1D8] pt-5">
              <h3 className="text-sm font-semibold text-[#1F1D1A]">Adicionar bebida</h3>
              <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-3">
                <div>
                  <label htmlFor="new-drink-name" className="block text-xs font-medium text-[#5E574E]">
                    Bebida
                  </label>
                  <input
                    id="new-drink-name"
                    type="text"
                    value={newDrinkName}
                    onChange={(e) => setNewDrinkName(e.target.value)}
                    placeholder="Ex: Suco de Laranja"
                    className="mt-1 w-full min-h-[40px] rounded-lg border border-[#DED8CE] bg-[#FAF8F5] px-3 py-2 text-sm focus:border-[#15803D] focus:bg-white focus:outline-none"
                  />
                </div>
                <div>
                  <label htmlFor="new-drink-vol" className="block text-xs font-medium text-[#5E574E]">
                    Volume
                  </label>
                  <input
                    id="new-drink-vol"
                    type="text"
                    value={newDrinkVol}
                    onChange={(e) => setNewDrinkVol(e.target.value)}
                    placeholder="Ex: 500ml"
                    className="mt-1 w-full min-h-[40px] rounded-lg border border-[#DED8CE] bg-[#FAF8F5] px-3 py-2 text-sm focus:border-[#15803D] focus:bg-white focus:outline-none"
                  />
                </div>
                <div>
                  <label htmlFor="new-drink-price" className="block text-xs font-medium text-[#5E574E]">
                    Preço (R$)
                  </label>
                  <input
                    id="new-drink-price"
                    type="number"
                    min="1"
                    step="0.5"
                    value={newDrinkPrice}
                    onChange={(e) => setNewDrinkPrice(e.target.value)}
                    className="mt-1 w-full min-h-[40px] rounded-lg border border-[#DED8CE] bg-[#FAF8F5] px-3 py-2 text-sm tabular-nums focus:border-[#15803D] focus:bg-white focus:outline-none"
                  />
                </div>
              </div>
              {drinkFormError && (
                <p role="alert" className="mt-2 text-xs font-medium text-[#B91C1C]">
                  {drinkFormError}
                </p>
              )}
              <button
                type="submit"
                className="mt-3 inline-flex min-h-[40px] items-center gap-1.5 rounded-lg bg-[#1F1D1A] px-4 py-2 text-xs font-semibold text-white hover:bg-[#35312C] cursor-pointer"
              >
                <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Adicionar Bebida</span>
              </button>
            </form>
          </section>
        </div>
      </div>
    </main>
  );
};
