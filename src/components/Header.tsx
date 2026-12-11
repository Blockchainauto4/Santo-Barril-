import React from 'react';
import { formatCurrencyBRL } from '../utils/whatsappBuilder';

export type ActiveTab = 'cardapio' | 'gerenciar';

interface HeaderProps {
  brandName: string;
  activeTab: ActiveTab;
  onTabChange: (tab: ActiveTab) => void;
  itemCount: number;
  totalAmount: number;
  onJumpToSection: (sectionId: string) => void;
}

export const Header: React.FC<HeaderProps> = ({
  brandName,
  activeTab,
  onTabChange,
  itemCount,
  totalAmount,
  onJumpToSection,
}) => {
  const handleNavJump = (sectionId: string) => {
    if (activeTab !== 'cardapio') {
      onTabChange('cardapio');
      setTimeout(() => onJumpToSection(sectionId), 50);
    } else {
      onJumpToSection(sectionId);
    }
  };

  return (
    <header className="sticky top-0 z-30 border-b border-[#E6E1D8] bg-[#FAF8F5]/95 backdrop-blur-md">
      <div className="mx-auto flex h-14 sm:h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        <a
          href="#top"
          onClick={(e) => {
            e.preventDefault();
            onTabChange('cardapio');
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
          className="font-display text-xl font-bold tracking-tight text-[#1F1D1A] whitespace-nowrap shrink-0"
        >
          {brandName}
        </a>

        <nav aria-label="Navegação principal" className="hidden md:flex items-center gap-7 text-sm font-medium text-[#5C554C]">
          <button
            type="button"
            onClick={() => handleNavJump('secao-marmitas')}
            className={`py-1 transition-colors whitespace-nowrap shrink-0 cursor-pointer hover:text-[#1F1D1A] ${
              activeTab === 'cardapio' ? 'text-[#1F1D1A] underline underline-offset-8 decoration-[#15803D] decoration-2' : ''
            }`}
          >
            Cardápio
          </button>
          <button
            type="button"
            onClick={() => handleNavJump('secao-bebidas')}
            className="py-1 transition-colors whitespace-nowrap shrink-0 cursor-pointer hover:text-[#1F1D1A]"
          >
            Bebidas
          </button>
          <button
            type="button"
            onClick={() => handleNavJump('secao-pre-mensagem')}
            className="py-1 transition-colors whitespace-nowrap shrink-0 cursor-pointer hover:text-[#1F1D1A]"
          >
            Pré-Mensagem
          </button>
          <button
            type="button"
            onClick={() => onTabChange('gerenciar')}
            className={`py-1 transition-colors whitespace-nowrap shrink-0 cursor-pointer hover:text-[#1F1D1A] ${
              activeTab === 'gerenciar' ? 'text-[#1F1D1A] underline underline-offset-8 decoration-[#15803D] decoration-2' : ''
            }`}
          >
            Gerenciar
          </button>
        </nav>

        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={() => onTabChange(activeTab === 'cardapio' ? 'gerenciar' : 'cardapio')}
            className="md:hidden min-h-[40px] px-3 text-xs font-medium text-[#4A443C] hover:text-[#1F1D1A] whitespace-nowrap shrink-0 cursor-pointer"
          >
            {activeTab === 'cardapio' ? 'Gerenciar' : 'Cardápio'}
          </button>

          <button
            type="button"
            onClick={() => handleNavJump('secao-pre-mensagem')}
            className="min-h-[40px] rounded-lg bg-[#15803D] px-4 py-2 text-xs sm:text-sm font-semibold text-white transition-colors hover:bg-[#166534] whitespace-nowrap shrink-0 cursor-pointer tabular-nums"
          >
            {itemCount > 0 ? `Pedido (${itemCount}) · ${formatCurrencyBRL(totalAmount)}` : 'Montar Pedido'}
          </button>
        </div>
      </div>
    </header>
  );
};
