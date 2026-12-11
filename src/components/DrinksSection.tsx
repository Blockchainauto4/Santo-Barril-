import React from 'react';
import { CupSoda, Minus, Plus } from 'lucide-react';
import type { CartDrinkLine, DrinkItem } from '../types/menu';
import { formatCurrencyBRL } from '../utils/whatsappBuilder';

interface DrinksSectionProps {
  drinks: DrinkItem[];
  cartDrinks: CartDrinkLine[];
  onAdjustDrink: (drink: DrinkItem, delta: number) => void;
}

export const DrinksSection: React.FC<DrinksSectionProps> = ({
  drinks,
  cartDrinks,
  onAdjustDrink,
}) => {
  const getQuantity = (drinkId: string) =>
    cartDrinks.find((item) => item.drinkId === drinkId)?.quantity ?? 0;

  return (
    <section id="secao-bebidas" className="pt-8">
      <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-[#E6E1D8] pb-3">
        <div>
          <h2 className="font-display text-2xl font-bold text-[#1F1D1A]">Bebidas Geladas</h2>
          <p className="mt-1 text-sm text-[#5E574E]">
            Opções disponíveis hoje (não trabalhamos com garrafa 600ml)
          </p>
        </div>
      </div>

      <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
        {drinks.map((drink) => {
          const qty = getQuantity(drink.id);
          return (
            <div
              key={drink.id}
              className={`flex items-center justify-between gap-3 rounded-xl border bg-white p-4 ${
                drink.available ? 'border-[#E6E1D8]' : 'border-[#E6E1D8] opacity-65'
              }`}
            >
              <div className="flex items-center gap-3 min-w-0">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#F4F0E8] text-[#15803D]">
                  <CupSoda className="h-5 w-5" aria-hidden="true" />
                </div>
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold text-[#1F1D1A]">{drink.name}</p>
                  <p className="text-xs text-[#6A6258]">
                    {drink.volume} ·{' '}
                    <span className="font-semibold text-[#15803D] tabular-nums">
                      {formatCurrencyBRL(drink.price)}
                    </span>
                    {!drink.available ? ' · Esgotado' : ''}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  type="button"
                  disabled={!drink.available || qty === 0}
                  onClick={() => onAdjustDrink(drink, -1)}
                  aria-label={`Remover uma unidade de ${drink.name} ${drink.volume}`}
                  className="flex h-10 w-10 items-center justify-center rounded-lg border border-[#DED8CE] bg-[#FAF8F5] text-[#1F1D1A] transition-colors hover:bg-[#EFEAE2] disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
                >
                  <Minus className="h-4 w-4" aria-hidden="true" />
                </button>
                <span
                  className="w-7 text-center text-sm font-semibold text-[#1F1D1A] tabular-nums"
                  aria-label={`Quantidade de ${drink.name}`}
                >
                  {qty}
                </span>
                <button
                  type="button"
                  disabled={!drink.available}
                  onClick={() => onAdjustDrink(drink, 1)}
                  aria-label={`Adicionar uma unidade de ${drink.name} ${drink.volume}`}
                  className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#15803D] text-white transition-colors hover:bg-[#166534] disabled:bg-[#D6D0C5] disabled:text-[#6E675E] cursor-pointer disabled:cursor-not-allowed"
                >
                  <Plus className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
};
