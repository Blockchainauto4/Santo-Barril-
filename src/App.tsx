import { useEffect, useMemo, useState } from 'react';
import {
  DEFAULT_DISHES,
  DEFAULT_DRINKS,
  DEFAULT_STORE_CONFIG,
  INITIAL_CUSTOMER_DETAILS,
} from './data/defaultMenu';
import type {
  CartDishLine,
  CartDrinkLine,
  CustomerDetails,
  DishItem,
  DrinkItem,
  MarmitaSize,
  StoreConfig,
} from './types/menu';
import { calculateOrderTotals, formatCurrencyBRL } from './utils/whatsappBuilder';
import { Header, type ActiveTab } from './components/Header';
import { HeroSection } from './components/HeroSection';
import { DishCard } from './components/DishCard';
import { DrinksSection } from './components/DrinksSection';
import { OrderBuilderPanel } from './components/OrderBuilderPanel';
import { MenuManagerView } from './components/MenuManagerView';

const STORAGE_KEYS = {
  store: 'santobarril_store_v1',
  dishes: 'santobarril_dishes_v1',
  drinks: 'santobarril_drinks_v1',
  details: 'santobarril_customer_v1',
  cartDishes: 'santobarril_cart_dishes_v1',
  cartDrinks: 'santobarril_cart_drinks_v1',
};

function loadStoredJson<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export default function App() {
  const [activeTab, setActiveTab] = useState<ActiveTab>('cardapio');
  const [store, setStore] = useState<StoreConfig>(() =>
    loadStoredJson(STORAGE_KEYS.store, DEFAULT_STORE_CONFIG),
  );
  const [dishes, setDishes] = useState<DishItem[]>(() =>
    loadStoredJson(STORAGE_KEYS.dishes, DEFAULT_DISHES),
  );
  const [drinks, setDrinks] = useState<DrinkItem[]>(() =>
    loadStoredJson(STORAGE_KEYS.drinks, DEFAULT_DRINKS),
  );
  const [details, setDetails] = useState<CustomerDetails>(() =>
    loadStoredJson(STORAGE_KEYS.details, INITIAL_CUSTOMER_DETAILS),
  );

  const [cartDishes, setCartDishes] = useState<CartDishLine[]>(() =>
    loadStoredJson(STORAGE_KEYS.cartDishes, []),
  );
  const [cartDrinks, setCartDrinks] = useState<CartDrinkLine[]>(() =>
    loadStoredJson(STORAGE_KEYS.cartDrinks, []),
  );

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.store, JSON.stringify(store));
    } catch {
      // Ignore storage quota errors
    }
  }, [store]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.dishes, JSON.stringify(dishes));
    } catch {
      // Ignore storage quota errors
    }
  }, [dishes]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.drinks, JSON.stringify(drinks));
    } catch {
      // Ignore storage quota errors
    }
  }, [drinks]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.details, JSON.stringify(details));
    } catch {
      // Ignore storage quota errors
    }
  }, [details]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.cartDishes, JSON.stringify(cartDishes));
    } catch {
      // Ignore storage quota errors
    }
  }, [cartDishes]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.cartDrinks, JSON.stringify(cartDrinks));
    } catch {
      // Ignore storage quota errors
    }
  }, [cartDrinks]);

  const totals = useMemo(
    () => calculateOrderTotals(cartDishes, cartDrinks, details.deliveryMode, store),
    [cartDishes, cartDrinks, details.deliveryMode, store],
  );

  const handleTabChange = (tab: ActiveTab) => {
    setActiveTab(tab);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleJumpToSection = (sectionId: string) => {
    const el = document.getElementById(sectionId);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const handleAddDish = (dish: DishItem, size: MarmitaSize, note: string) => {
    const cleanNote = note.trim();
    const unitPrice = dish.prices[size];
    setCartDishes((prev) => {
      const existingIndex = prev.findIndex(
        (line) =>
          line.dishId === dish.id &&
          line.size === size &&
          (line.note || '') === cleanNote,
      );
      if (existingIndex >= 0) {
        return prev.map((line, idx) =>
          idx === existingIndex ? { ...line, quantity: line.quantity + 1 } : line,
        );
      }
      return [
        ...prev,
        {
          lineId: `${dish.id}-${size}-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          dishId: dish.id,
          name: dish.name,
          size,
          unitPrice,
          quantity: 1,
          note: cleanNote || undefined,
        },
      ];
    });
  };

  const handleUpdateDishQty = (lineId: string, delta: number) => {
    setCartDishes((prev) =>
      prev
        .map((item) =>
          item.lineId === lineId ? { ...item, quantity: item.quantity + delta } : item,
        )
        .filter((item) => item.quantity > 0),
    );
  };

  const handleRemoveDish = (lineId: string) => {
    setCartDishes((prev) => prev.filter((item) => item.lineId !== lineId));
  };

  const handleAdjustDrink = (drink: DrinkItem, delta: number) => {
    setCartDrinks((prev) => {
      const existing = prev.find((d) => d.drinkId === drink.id);
      if (!existing) {
        if (delta <= 0) return prev;
        return [
          ...prev,
          {
            drinkId: drink.id,
            name: drink.name,
            volume: drink.volume,
            unitPrice: drink.price,
            quantity: delta,
          },
        ];
      }
      const nextQty = existing.quantity + delta;
      if (nextQty <= 0) {
        return prev.filter((d) => d.drinkId !== drink.id);
      }
      return prev.map((d) => (d.drinkId === drink.id ? { ...d, quantity: nextQty } : d));
    });
  };

  const handleAdjustDrinkById = (drinkId: string, delta: number) => {
    const drink = drinks.find((d) => d.id === drinkId);
    if (drink) {
      handleAdjustDrink(drink, delta);
    } else if (delta < 0) {
      setCartDrinks((prev) =>
        prev
          .map((d) =>
            d.drinkId === drinkId ? { ...d, quantity: d.quantity + delta } : d,
          )
          .filter((d) => d.quantity > 0),
      );
    }
  };

  const handleClearCart = () => {
    setCartDishes([]);
    setCartDrinks([]);
  };

  const handleResetDefaults = () => {
    setStore(DEFAULT_STORE_CONFIG);
    setDishes(DEFAULT_DISHES);
    setDrinks(DEFAULT_DRINKS);
    setCartDishes([]);
    setCartDrinks([]);
  };

  return (
    <div className="min-h-screen bg-[#FAF8F5] text-[#1F1D1A]">
      <Header
        brandName={store.name}
        activeTab={activeTab}
        onTabChange={handleTabChange}
        itemCount={totals.itemCount}
        totalAmount={totals.total}
        onJumpToSection={handleJumpToSection}
      />

      {activeTab === 'gerenciar' ? (
        <MenuManagerView
          store={store}
          dishes={dishes}
          drinks={drinks}
          onUpdateStore={(patch) => setStore((prev) => ({ ...prev, ...patch }))}
          onToggleDishAvailable={(id) =>
            setDishes((prev) =>
              prev.map((d) => (d.id === id ? { ...d, available: !d.available } : d)),
            )
          }
          onAddDish={(dish) =>
            setDishes((prev) => [
              ...prev,
              { ...dish, id: `dish-${Date.now()}` },
            ])
          }
          onDeleteDish={(id) => setDishes((prev) => prev.filter((d) => d.id !== id))}
          onToggleDrinkAvailable={(id) =>
            setDrinks((prev) =>
              prev.map((b) => (b.id === id ? { ...b, available: !b.available } : b)),
            )
          }
          onAddDrink={(drink) =>
            setDrinks((prev) => [
              ...prev,
              { ...drink, id: `drink-${Date.now()}` },
            ])
          }
          onDeleteDrink={(id) => setDrinks((prev) => prev.filter((b) => b.id !== id))}
          onResetDefaults={handleResetDefaults}
        />
      ) : (
        <main className={totals.itemCount > 0 ? 'pb-16 lg:pb-0' : ''}>
          <HeroSection
            store={store}
            onStartOrder={() => handleJumpToSection('secao-marmitas')}
            onOpenManager={() => handleTabChange('gerenciar')}
          />

          {/* Full-width 3-column Cardápio do Dia grid (eliminates orphan card gap) */}
          <section id="secao-marmitas" className="mx-auto max-w-7xl px-4 pb-10 sm:px-6 lg:px-8">
            <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-[#E6E1D8] pb-3">
              <div>
                <h2 className="font-display text-2xl font-bold text-[#1F1D1A]">
                  Cardápio do Dia
                </h2>
                <p className="mt-1 text-sm text-[#5E574E]">
                  Selecione o prato, o tamanho da marmita (P, M ou G) e adicione observações se precisar
                </p>
              </div>
            </div>

            <div className="mt-5 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
              {dishes.map((dish) => (
                <DishCard key={dish.id} dish={dish} onAddDish={handleAddDish} />
              ))}
            </div>
          </section>

          {/* Two-column lower section: Drinks + Pickup/Delivery Tips (left) & Order Builder (right) */}
          <section className="mx-auto max-w-7xl px-4 pb-16 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-start">
              <div className="space-y-8 lg:col-span-6">
                <DrinksSection
                  drinks={drinks}
                  cartDrinks={cartDrinks}
                  onAdjustDrink={handleAdjustDrink}
                />

                <section
                  aria-label="Orientações para entrega rápida"
                  className="rounded-2xl border border-[#E6E1D8] bg-white p-5 sm:p-6"
                >
                  <h2 className="font-display text-xl font-bold text-[#1F1D1A]">
                    Como funciona a pré-mensagem
                  </h2>
                  <ol className="mt-4 space-y-3 text-sm leading-relaxed text-[#4A443C]">
                    <li>
                      <span className="font-semibold text-[#1F1D1A]">01. Escolha tudo em um só lugar:</span>{' '}
                      marmita, tamanho, observações e bebidas já entram somados automaticamente.
                    </li>
                    <li>
                      <span className="font-semibold text-[#1F1D1A]">02. Endereço sem erro:</span>{' '}
                      informe se é Olímpia ou Chácara/Zona Rural com ponto de referência para o entregador ir direto ao portão certo.
                    </li>
                    <li>
                      <span className="font-semibold text-[#1F1D1A]">03. Envio direto para a cozinha:</span>{' '}
                      toque em Enviar Pedido no WhatsApp para abrir a conversa já preenchida e agilizar o preparo até as {store.cutoffTime}.
                    </li>
                  </ol>
                </section>
              </div>

              <div className="lg:col-span-6">
                <OrderBuilderPanel
                  store={store}
                  cartDishes={cartDishes}
                  cartDrinks={cartDrinks}
                  details={details}
                  onUpdateDetails={(patch) => setDetails((prev) => ({ ...prev, ...patch }))}
                  onUpdateDishQty={handleUpdateDishQty}
                  onRemoveDish={handleRemoveDish}
                  onAdjustDrinkById={handleAdjustDrinkById}
                  onClearCart={handleClearCart}
                />
              </div>
            </div>
          </section>
        </main>
      )}

      {/* Slim mobile sticky summary bar (< 15% combined viewport height with header) */}
      {activeTab === 'cardapio' && totals.itemCount > 0 && (
        <div className="fixed inset-x-0 bottom-0 z-30 border-t border-[#E6E1D8] bg-white/95 px-4 py-2 backdrop-blur-md lg:hidden">
          <div className="mx-auto flex max-w-md items-center justify-between gap-3">
            <div className="min-w-0">
              <p className="text-xs text-[#6A6258] tabular-nums">
                {totals.itemCount} {totals.itemCount === 1 ? 'item' : 'itens'} no pedido
              </p>
              <p className="text-sm font-bold text-[#15803D] tabular-nums">
                Total {formatCurrencyBRL(totals.total)}
              </p>
            </div>
            <button
              type="button"
              onClick={() => handleJumpToSection('secao-pre-mensagem')}
              className="min-h-[40px] rounded-lg bg-[#15803D] px-4 py-2 text-xs font-semibold text-white hover:bg-[#166534] whitespace-nowrap shrink-0 cursor-pointer"
            >
              Finalizar Pré-Mensagem
            </button>
          </div>
        </div>
      )}

      <footer className="border-t border-[#E6E1D8] bg-white">
        <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-2 px-4 py-6 text-xs text-[#6A6258] sm:flex-row sm:items-center sm:px-6 lg:px-8">
          <p>
            {store.name} · {store.pickupAddress}
          </p>
          <p>Cardápio com pré-mensagem pronta para WhatsApp</p>
        </div>
      </footer>
    </div>
  );
}
