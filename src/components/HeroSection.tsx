import React from 'react';
import { Clock, MapPin, Phone, Utensils } from 'lucide-react';
import type { StoreConfig } from '../types/menu';
import { HERO_IMAGE_URL } from '../data/defaultMenu';
import { formatCurrencyBRL, formatPhoneDisplay } from '../utils/whatsappBuilder';

interface HeroSectionProps {
  store: StoreConfig;
  onStartOrder: () => void;
  onOpenManager: () => void;
}

export const HeroSection: React.FC<HeroSectionProps> = ({
  store,
  onStartOrder,
  onOpenManager,
}) => {
  return (
    <section id="top" className="mx-auto max-w-7xl px-4 pt-6 pb-8 sm:px-6 lg:px-8 lg:pt-10 lg:pb-10">
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-stretch">
        <div className="flex flex-col justify-between rounded-2xl border border-[#E6E1D8] bg-white p-6 sm:p-8 lg:col-span-7">
          <div>
            <p className="text-xs font-semibold tracking-wide text-[#15803D]">
              Cardápio do Dia · Pré-mensagem WhatsApp
            </p>
            <h1 className="mt-3 font-display text-3xl font-bold tracking-tight text-[#1F1D1A] sm:text-4xl lg:text-[2.75rem] lg:leading-[1.12] [text-wrap:balance]">
              Peça sua marmita completa sem troca de mensagens
            </h1>
            <p className="mt-4 max-w-2xl text-base leading-relaxed text-[#575047]">
              {store.tagline} Escolha o prato, tamanho (P, M ou G), bebidas, endereço com referência e forma de pagamento. O sistema gera a pré-mensagem pronta para enviar direto no WhatsApp da cozinha.
            </p>
          </div>

          <div className="mt-7 flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={onStartOrder}
              className="min-h-[44px] rounded-lg bg-[#15803D] px-6 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#166534] whitespace-nowrap shrink-0 cursor-pointer"
            >
              Escolher Marmita
            </button>
            <button
              type="button"
              onClick={onOpenManager}
              className="min-h-[44px] rounded-lg border border-[#D9D2C7] bg-[#FAF8F5] px-5 py-2.5 text-sm font-semibold text-[#2E2A24] transition-colors hover:border-[#B8AFA1] hover:bg-[#F3EFE8] whitespace-nowrap shrink-0 cursor-pointer"
            >
              Editar Cardápio do Dia
            </button>
          </div>
        </div>

        <div className="relative overflow-hidden rounded-2xl border border-[#E6E1D8] bg-[#EFEAE2] lg:col-span-5">
          <div className="aspect-[16/10] w-full lg:aspect-auto lg:h-full">
            <img
              src={HERO_IMAGE_URL}
              alt="Marmita brasileira completa com filé de tilápia, arroz, feijão, polenta frita, macarrão alho e óleo e salada fresca"
              referrerPolicy="no-referrer"
              className="h-full w-full object-cover"
            />
          </div>
          <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 via-black/35 to-transparent p-5">
            <p className="text-sm font-semibold text-white">
              {store.name} · Olímpia - SP
            </p>
            <p className="mt-0.5 text-xs text-white/85">
              Arroz, feijão, acompanhamento frito, macarrão alho e óleo e salada
            </p>
          </div>
        </div>
      </div>

      <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <div className="flex items-start gap-3 rounded-xl border border-[#E6E1D8] bg-white px-4 py-3.5">
          <Clock className="mt-0.5 h-4 w-4 shrink-0 text-[#15803D]" aria-hidden="true" />
          <div>
            <p className="text-xs font-medium text-[#6A6258]">Horário de entrega</p>
            <p className="mt-0.5 text-sm font-semibold text-[#1F1D1A] tabular-nums">
              Pedidos até as {store.cutoffTime}
            </p>
          </div>
        </div>

        <div className="flex items-start gap-3 rounded-xl border border-[#E6E1D8] bg-white px-4 py-3.5">
          <Utensils className="mt-0.5 h-4 w-4 shrink-0 text-[#15803D]" aria-hidden="true" />
          <div>
            <p className="text-xs font-medium text-[#6A6258]">Taxas de entrega</p>
            <p className="mt-0.5 text-sm font-semibold text-[#1F1D1A] tabular-nums">
              Olímpia {formatCurrencyBRL(store.cityDeliveryFee)} · Chácara {formatCurrencyBRL(store.ruralDeliveryFee)}
            </p>
          </div>
        </div>

        <div className="flex items-start gap-3 rounded-xl border border-[#E6E1D8] bg-white px-4 py-3.5">
          <Phone className="mt-0.5 h-4 w-4 shrink-0 text-[#15803D]" aria-hidden="true" />
          <div>
            <p className="text-xs font-medium text-[#6A6258]">WhatsApp oficial</p>
            <p className="mt-0.5 text-sm font-semibold text-[#1F1D1A] tabular-nums">
              {formatPhoneDisplay(store.whatsappPhone)}
            </p>
          </div>
        </div>

        <div className="flex items-start gap-3 rounded-xl border border-[#E6E1D8] bg-white px-4 py-3.5">
          <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#15803D]" aria-hidden="true" />
          <div>
            <p className="text-xs font-medium text-[#6A6258]">Retirada no balcão</p>
            <p className="mt-0.5 text-sm font-semibold text-[#1F1D1A] line-clamp-1" title={store.pickupAddress}>
              {store.pickupAddress}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
};
