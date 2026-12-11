import React, { useState } from 'react';
import { Check, Plus, UtensilsCrossed } from 'lucide-react';
import type { DishItem, MarmitaSize } from '../types/menu';
import { formatCurrencyBRL } from '../utils/whatsappBuilder';

interface DishCardProps {
  dish: DishItem;
  onAddDish: (dish: DishItem, size: MarmitaSize, note: string) => void;
}

const SIZES: MarmitaSize[] = ['P', 'M', 'G'];

export const DishCard: React.FC<DishCardProps> = ({ dish, onAddDish }) => {
  const [selectedSize, setSelectedSize] = useState<MarmitaSize>('M');
  const [note, setNote] = useState('');
  const [justAdded, setJustAdded] = useState(false);
  const [imgError, setImgError] = useState(false);

  const handleAdd = () => {
    if (!dish.available) return;
    onAddDish(dish, selectedSize, note);
    setNote('');
    setJustAdded(true);
    setTimeout(() => setJustAdded(false), 1200);
  };

  return (
    <article
      className={`flex flex-col overflow-hidden rounded-2xl border bg-white transition-transform duration-200 ${
        dish.available
          ? 'border-[#E6E1D8] hover:-translate-y-0.5'
          : 'border-[#E6E1D8] opacity-75'
      }`}
    >
      <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#F1ECE3]">
        {dish.imageUrl && !imgError ? (
          <img
            src={dish.imageUrl}
            alt={`${dish.name} — ${dish.description}`}
            referrerPolicy="no-referrer"
            onError={() => setImgError(true)}
            className={`h-full w-full object-cover ${!dish.available ? 'grayscale' : ''}`}
          />
        ) : (
          <div className="flex h-full w-full flex-col items-center justify-center bg-gradient-to-br from-[#EFE9DE] to-[#E2DACB] p-4 text-center">
            <UtensilsCrossed className="h-8 w-8 text-[#6E655A]" aria-hidden="true" />
            <span className="mt-2 font-display text-base font-semibold text-[#4A443C]">
              {dish.name}
            </span>
          </div>
        )}
        {!dish.available && (
          <div className="absolute inset-0 flex items-center justify-center bg-black/55">
            <span className="rounded-lg bg-white px-3.5 py-1.5 text-xs font-semibold text-[#1F1D1A]">
              Esgotado hoje
            </span>
          </div>
        )}
      </div>

      <div className="flex flex-1 flex-col justify-between p-5">
        <div>
          <div className="flex items-baseline justify-between gap-2">
            <h3 className="font-display text-lg font-bold text-[#1F1D1A]">{dish.name}</h3>
            <span className="text-sm font-semibold text-[#15803D] tabular-nums shrink-0">
              {formatCurrencyBRL(dish.prices[selectedSize])}
            </span>
          </div>
          <p className="mt-1.5 text-sm leading-relaxed text-[#5E574E]">{dish.description}</p>
        </div>

        <div className="mt-5 space-y-3">
          <div>
            <span className="block text-xs font-medium text-[#6A6258]">Tamanho da marmita</span>
            <div className="mt-1.5 grid grid-cols-3 gap-1.5 rounded-xl bg-[#F4F0E8] p-1">
              {SIZES.map((size) => {
                const isSelected = selectedSize === size;
                return (
                  <button
                    key={size}
                    type="button"
                    disabled={!dish.available}
                    onClick={() => setSelectedSize(size)}
                    aria-label={`Selecionar ${dish.name} tamanho ${size} por ${formatCurrencyBRL(
                      dish.prices[size],
                    )}`}
                    className={`min-h-[40px] rounded-lg px-2 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer disabled:cursor-not-allowed ${
                      isSelected
                        ? 'bg-white text-[#1F1D1A] shadow-sm ring-1 ring-[#D9D2C7]'
                        : 'text-[#5E574E] hover:text-[#1F1D1A]'
                    }`}
                  >
                    <span className="block">{size}</span>
                    <span className="block text-[11px] font-medium text-[#15803D] tabular-nums">
                      {formatCurrencyBRL(dish.prices[size])}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <label htmlFor={`obs-${dish.id}`} className="sr-only">
              Observação para {dish.name}
            </label>
            <input
              id={`obs-${dish.id}`}
              type="text"
              value={note}
              disabled={!dish.available}
              onChange={(e) => setNote(e.target.value)}
              placeholder="Obs: ex. sem cebola, sem macarrão"
              className="w-full min-h-[40px] rounded-lg border border-[#DED8CE] bg-[#FAF8F5] px-3 py-2 text-xs text-[#1F1D1A] placeholder:text-[#8A8175] focus:border-[#15803D] focus:bg-white focus:outline-none disabled:opacity-50"
            />
          </div>

          <button
            type="button"
            disabled={!dish.available}
            onClick={handleAdd}
            className={`flex w-full min-h-[44px] items-center justify-center gap-2 rounded-lg px-4 py-2.5 text-sm font-semibold transition-colors cursor-pointer disabled:cursor-not-allowed disabled:bg-[#D6D0C5] disabled:text-[#6E675E] ${
              justAdded
                ? 'bg-[#14532D] text-white'
                : 'bg-[#15803D] text-white hover:bg-[#166534]'
            }`}
          >
            {justAdded ? (
              <>
                <Check className="h-4 w-4" aria-hidden="true" />
                <span>Adicionado ao pedido</span>
              </>
            ) : (
              <>
                <Plus className="h-4 w-4" aria-hidden="true" />
                <span>
                  Adicionar {selectedSize} · {formatCurrencyBRL(dish.prices[selectedSize])}
                </span>
              </>
            )}
          </button>
        </div>
      </div>
    </article>
  );
};
