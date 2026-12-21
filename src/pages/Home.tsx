import { useCallback, useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useVistorias } from '@/hooks/useVistorias';
import { Header } from '@/components/layout/Header';
import { StatsCards } from '@/components/features/StatsCards';
import { VistoriaForm } from '@/components/features/VistoriaForm';
import { VistoriasTable } from '@/components/features/VistoriasTable';
import { VistoriaFilter, VistoriaFormData } from '@/types';
import { useToast } from '@/hooks/use-toast';
import { toast as notify } from 'sonner';

export const Home = () => {
  const { vistorias, stats, addVistoria, updateVistoria, deleteVistoria, clearAll, exportToPDF } = useVistorias();
  const { toast } = useToast();
  const [searchParams, setSearchParams] = useSearchParams();
  const requestedFilter = searchParams.get('filtro');
  const activeFilter: VistoriaFilter = requestedFilter === 'pendentes' || requestedFilter === 'reprovadas'
    ? requestedFilter : null;
  const visibleVistorias = useMemo(() => vistorias.filter((vistoria) => {
    if (activeFilter === 'pendentes') return vistoria.tipoPagamento === 'Pendente';
    if (activeFilter === 'reprovadas') return vistoria.reprovado;
    return true;
  }), [vistorias, activeFilter]);
  const handleFilterChange = useCallback((filter: VistoriaFilter) => {
    setSearchParams((current) => {
      const next = new URLSearchParams(current);
      if (filter) next.set('filtro', filter);
      else next.delete('filtro');
      return next;
    }, { replace: true });
  }, [setSearchParams]);

  const handleAddVistoria = async (formData: VistoriaFormData) => {
    console.log('Adding vistoria:', formData);
    try {
      await addVistoria(formData);
      toast({
        title: "Vistoria adicionada!",
        description: `Vistoria do veículo ${formData.placaChassi} registrada com sucesso.`,
      });
    } catch (error: any) {
      toast({
        title: "Erro ao adicionar",
        description: error.message,
        variant: "destructive",
      });
    }
  };

  const handleDeleteVistoria = async (id: string) => {
    const vistoria = vistorias.find(v => v.id === id);
    try {
      await deleteVistoria(id);
      toast({
        title: "Vistoria removida",
        description: `Vistoria ${vistoria?.numero} foi excluída.`,
        variant: "destructive",
      });
    } catch (error: any) {
      toast({
        title: "Erro ao deletar",
        description: error.message,
        variant: "destructive",
      });
    }
  };

  const handleExport = () => {
    exportToPDF();
    toast({
      title: "Exportação concluída!",
      description: "Os dados foram exportados para PDF com sucesso.",
    });
  };

  const handleToggleNF = async (id: string) => {
    const vistoria = vistorias.find(v => v.id === id);
    if (vistoria) {
      try {
        await updateVistoria(id, { notaFiscal: !vistoria.notaFiscal });
        toast({
          title: vistoria.notaFiscal ? "NF desmarcada" : "NF marcada",
          description: `Nota fiscal ${!vistoria.notaFiscal ? "emitida" : "removida"} para a vistoria ${vistoria.numero}.`,
        });
      } catch (error: any) {
        toast({
          title: "Erro ao atualizar",
          description: error.message,
          variant: "destructive",
        });
      }
    }
  };

  const handleUpdateReprovado = async (id: string, reprovado: boolean): Promise<void> => {
    const vistoria = vistorias.find(v => v.id === id);
    if (!vistoria) return;
    await updateVistoria(id, { reprovado }).then(
      (updated) => {
        if (!updated) {
          notify.error('Não foi possível salvar a marcação. Atualize a página e tente novamente.');
          return;
        }
        notify.success(reprovado
          ? `Vistoria ${vistoria.numero} marcada como reprovada.`
          : `Marcação de reprovação removida da vistoria ${vistoria.numero}.`);
      },
      () => notify.error('Não foi possível salvar a reprovação. Verifique sua conexão e tente novamente.'),
    );
  };

  const handleUpdatePagamento = async (id: string, tipo: string) => {
    const vistoria = vistorias.find(v => v.id === id);
    if (vistoria) {
      try {
        await updateVistoria(id, { tipoPagamento: tipo as any });
        toast({
          title: "Pagamento atualizado",
          description: `Tipo de pagamento alterado para ${tipo} na vistoria ${vistoria.numero}.`,
        });
      } catch (error: any) {
        toast({
          title: "Erro ao atualizar",
          description: error.message,
          variant: "destructive",
        });
      }
    }
  };

  const handleClearAll = async () => {
    try {
      await clearAll();
      toast({
        title: "Todas as vistorias foram apagadas",
        description: "Todos os registros foram removidos permanentemente.",
        variant: "destructive",
      });
    } catch (error: any) {
      toast({
        title: "Erro ao apagar",
        description: error.message,
        variant: "destructive",
      });
    }
  };

  const handleEditVistoria = async (id: string, data: Partial<VistoriaFormData>) => {
    const vistoria = vistorias.find(v => v.id === id);
    if (vistoria) {
      try {
        await updateVistoria(id, data);
        toast({
          title: "Vistoria atualizada",
          description: `Vistoria ${vistoria.numero} foi atualizada com sucesso.`,
        });
      } catch (error: any) {
        toast({
          title: "Erro ao atualizar",
          description: error.message,
          variant: "destructive",
        });
      }
    }
  };

  return (
    <div className="h-dvh flex flex-col overflow-hidden bg-gradient-to-br from-emerald-50 via-white to-green-50">
      <Header onExport={handleExport} onClearAll={handleClearAll} />
      
      <main className="w-full min-h-0 px-2 sm:px-4 py-4 flex-1 flex flex-col gap-4 overflow-y-auto lg:overflow-hidden">
        <div className="flex-shrink-0">
          <StatsCards stats={stats} activeFilter={activeFilter} onFilterChange={handleFilterChange} />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_320px] gap-4 lg:flex-1 lg:min-h-0">
          <div className="min-w-0 h-[65vh] lg:h-auto lg:min-h-0 overflow-hidden">
            <VistoriasTable 
              vistorias={visibleVistorias}
              activeFilter={activeFilter}
              onClearFilter={() => handleFilterChange(null)}
              onDelete={handleDeleteVistoria}
              onToggleNF={handleToggleNF}
              onUpdateReprovado={handleUpdateReprovado}
              onUpdatePagamento={handleUpdatePagamento}
              onEdit={handleEditVistoria}
            />
          </div>
          
          <div className="min-w-0 h-[600px] lg:h-auto lg:min-h-0 overflow-hidden">
            <VistoriaForm onSubmit={handleAddVistoria} />
          </div>
        </div>
      </main>
    </div>
  );
};
