import { VistoriaFilter, VistoriaStats } from '@/types';
import { ClipboardList, CheckCircle2, Clock, FileCheck, CreditCard, Banknote, XCircle, type LucideIcon } from 'lucide-react';
import { Card } from '@/components/ui/card';
import { cn } from '@/lib/utils';

interface StatsCardsProps {
  stats: VistoriaStats;
  activeFilter?: VistoriaFilter;
  onFilterChange?: (filter: VistoriaFilter) => void;
}

interface StatsCardConfig {
  label: string;
  value: number;
  icon: LucideIcon;
  gradient: string;
  filter?: VistoriaFilter;
}

export const StatsCards = ({ stats, activeFilter = null, onFilterChange }: StatsCardsProps) => {
  const cards: StatsCardConfig[] = [
    { label: 'Total de Vistorias', value: stats.total, icon: ClipboardList, gradient: 'from-emerald-500 to-green-600', filter: null },
    { label: 'Pagas', value: stats.pagas, icon: CheckCircle2, gradient: 'from-green-500 to-emerald-600' },
    { label: 'Pix', value: stats.pix, icon: CreditCard, gradient: 'from-blue-500 to-blue-600' },
    { label: 'Dinheiro', value: stats.dinheiro, icon: Banknote, gradient: 'from-teal-500 to-teal-600' },
    { label: 'Pendentes', value: stats.pendentes, icon: Clock, gradient: 'from-orange-500 to-orange-600', filter: 'pendentes' },
    { label: 'Com Nota Fiscal', value: stats.comNF, icon: FileCheck, gradient: 'from-purple-500 to-purple-600' },
    { label: 'Reprovadas', value: stats.reprovadas, icon: XCircle, gradient: 'bg-destructive', filter: 'reprovadas' },
  ];

  return (
    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-7 gap-3">
      {cards.map((card) => {
        const Icon = card.icon;
        const isInteractive = card.filter !== undefined;
        const isActive = isInteractive && activeFilter === card.filter;
        const content = (
          <div className="flex items-center gap-3">
            <div className={`h-10 w-10 shrink-0 rounded-lg ${card.gradient === 'bg-destructive' ? card.gradient : `bg-gradient-to-br ${card.gradient}`} flex items-center justify-center shadow-md`}>
              <Icon className="h-5 w-5 text-white" aria-hidden="true" />
            </div>
            <div className="min-w-0">
              <p className="text-xs text-muted-foreground font-medium">{card.label}</p>
              <p className="text-xl font-bold text-foreground">{card.value}</p>
              {isInteractive && <p className="text-xs font-medium text-foreground">{card.filter === null ? (isActive ? 'Todas as vistorias' : 'Mostrar todas') : (isActive ? 'Filtro ativo' : 'Clique para filtrar')}</p>}
            </div>
          </div>
        );
        return (
          <Card key={card.label} className={cn(
            'bg-gradient-to-br from-white to-emerald-50 border-emerald-100 shadow-md',
            isActive && 'ring-2 ring-primary',
          )}>
            {isInteractive ? (
              <button type="button" aria-pressed={isActive} disabled={!onFilterChange}
                aria-label={`${card.label}: ${card.value}. ${card.filter === null || isActive ? 'Mostrar todas as vistorias' : 'Filtrar vistorias'}`}
                onClick={() => onFilterChange?.(isActive ? null : card.filter ?? null)}
                className={cn('min-h-11 h-full w-full rounded-lg p-4 text-left transition-transform duration-150 hover:-translate-y-0.5 hover:bg-secondary active:translate-y-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:translate-y-0', isActive && 'bg-secondary')}>
                {content}
              </button>
            ) : <div className="p-4">{content}</div>}
          </Card>
        );
      })}
    </div>
  );
};
