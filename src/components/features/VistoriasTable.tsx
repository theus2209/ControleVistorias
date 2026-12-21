import { useState } from 'react';
import { cn } from '@/lib/utils';
import { ReprovadoCheckbox } from '@/components/features/ReprovadoCheckbox';
import { Vistoria, VistoriaFilter, VistoriaFormData } from '@/types';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Search, Trash2, Edit } from 'lucide-react';
import { Card } from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';

interface VistoriasTableProps {
  vistorias: Vistoria[];
  activeFilter?: VistoriaFilter;
  onClearFilter?: () => void;
  onDelete: (id: string) => void;
  onToggleNF?: (id: string) => void;
  onUpdateReprovado?: (id: string, reprovado: boolean) => Promise<void>;
  onUpdatePagamento?: (id: string, tipo: string) => void;
  onEdit?: (id: string, data: Partial<VistoriaFormData>) => void;
}

export const VistoriasTable = ({ vistorias, activeFilter = null, onClearFilter, onDelete, onToggleNF, onUpdateReprovado, onUpdatePagamento, onEdit }: VistoriasTableProps) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedVistoria, setSelectedVistoria] = useState<Vistoria | null>(null);
  const [showActionsDialog, setShowActionsDialog] = useState(false);
  const [editingVistoria, setEditingVistoria] = useState<Vistoria | null>(null);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [editFormData, setEditFormData] = useState<VistoriaFormData>({
    placaChassi: '',
    responsavel: '',
    cpf: '',
    dataVistoria: '',
    dataPagamento: '',
    tipoPagamento: 'Pendente',
    proprietario: '',
    nomeNoPix: '',
    notaFiscal: false,
    reprovado: false,
  });

  const filteredVistorias = vistorias.filter(v => 
    v.placaChassi.toLowerCase().includes(searchTerm.toLowerCase()) ||
    v.responsavel.toLowerCase().includes(searchTerm.toLowerCase()) ||
    v.proprietario.toLowerCase().includes(searchTerm.toLowerCase()) ||
    v.cpf.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleRowClick = (vistoria: Vistoria) => {
    setSelectedVistoria(vistoria);
    setShowActionsDialog(true);
  };

  const handleEditClick = () => {
    if (!selectedVistoria) return;
    setShowActionsDialog(false);
    setEditingVistoria(selectedVistoria);
    setEditFormData({
      placaChassi: selectedVistoria.placaChassi,
      responsavel: selectedVistoria.responsavel,
      cpf: selectedVistoria.cpf,
      dataVistoria: selectedVistoria.dataVistoria,
      dataPagamento: selectedVistoria.dataPagamento,
      tipoPagamento: selectedVistoria.tipoPagamento,
      proprietario: selectedVistoria.proprietario,
      nomeNoPix: selectedVistoria.nomeNoPix,
      notaFiscal: selectedVistoria.notaFiscal,
      reprovado: selectedVistoria.reprovado,
    });
  };

  const handleDeleteClick = () => {
    setShowActionsDialog(false);
    setShowDeleteConfirm(true);
  };

  const confirmDelete = () => {
    if (selectedVistoria) {
      onDelete(selectedVistoria.id);
      setSelectedVistoria(null);
      setShowDeleteConfirm(false);
    }
  };

  const handleSaveEdit = () => {
    if (editingVistoria && onEdit) {
      onEdit(editingVistoria.id, editFormData);
      setEditingVistoria(null);
    }
  };

  const formatDate = (dateString: string) => {
    if (!dateString) return '-';
    const [year, month, day] = dateString.split('-');
    return (
      <time dateTime={dateString} className="inline-flex max-w-full flex-wrap">
        <span className="whitespace-nowrap">{`${day}/${month}`}</span>
        <span className="whitespace-nowrap">{`/${year}`}</span>
      </time>
    );
  };

  const getTipoPagamentoBadge = (tipo: string) => {
    const variants: Record<string, { variant: "default" | "secondary" | "destructive" | "outline", className: string }> = {
      'Pix': { variant: "default", className: "bg-primary text-primary-foreground px-1 text-base font-medium" },
      'Dinheiro': { variant: "default", className: "bg-primary text-primary-foreground px-1 text-base font-medium" },
      'Pendente': { variant: "destructive", className: "px-1 text-base font-medium" }
    };
    
    const config = variants[tipo] || variants['Pendente'];
    
    return (
      <Badge variant={config.variant} className={config.className}>
        {tipo}
      </Badge>
    );
  };

  return (
    <Card className="p-2 bg-gradient-to-br from-white to-emerald-50 border-emerald-100 shadow-lg h-full min-w-0 min-h-0 flex flex-col">
      {activeFilter && (
        <div className="mb-2 flex flex-wrap items-center justify-between gap-2 rounded-md border border-primary/30 bg-secondary px-3 py-1">
          <p role="status" className="text-base font-medium text-foreground">
            Somente {activeFilter} · {vistorias.length} {vistorias.length === 1 ? 'vistoria' : 'vistorias'}
          </p>
          <Button type="button" variant="ghost" onClick={onClearFilter} disabled={!onClearFilter}
            className="min-h-11 text-base text-primary hover:bg-background focus-visible:ring-primary disabled:opacity-50">
            Mostrar todas
          </Button>
        </div>
      )}
      <div className="mb-2">
        <div className="relative">
          <Search className="absolute left-2 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-emerald-500" />
          <Input
            aria-label="Buscar vistorias por placa, responsável, proprietário ou CPF"
            placeholder="Buscar por placa, responsável ou proprietário..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-8 h-11 text-base"
          />
        </div>
      </div>

      <div className="rounded-md border overflow-y-auto overflow-x-hidden flex-1 min-h-0 min-w-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary" role="region" aria-label="Vistorias cadastradas" tabIndex={0}>
        <table className="inspection-table w-full table-fixed text-base [&_th]:px-1 [&_td]:px-1 [&_th]:text-base [&_td]:text-base [&_th]:whitespace-normal [&_td]:whitespace-normal [&_th]:[overflow-wrap:anywhere] [&_td]:[overflow-wrap:anywhere]">
          <caption className="sr-only">Vistorias cadastradas com dados de pagamento, nota fiscal e reprovação</caption>
          <colgroup>
            <col style={{ width: '5%' }} /><col style={{ width: '10%' }} />
            <col style={{ width: '12%' }} /><col style={{ width: '12%' }} />
            <col style={{ width: '7%' }} /><col style={{ width: '7%' }} />
            <col style={{ width: '11%' }} /><col style={{ width: '12%' }} />
            <col style={{ width: '12%' }} /><col style={{ width: '5%' }} />
            <col style={{ width: '7%' }} />
          </colgroup>
          <TableHeader className="sticky top-0 z-10">
            <TableRow className="bg-gradient-to-r from-emerald-50 to-green-50">
              <TableHead className="font-semibold py-3">Nº</TableHead>
              <TableHead className="font-semibold py-3">Placa</TableHead>
              <TableHead className="font-semibold py-3">Resp.</TableHead>
              <TableHead className="font-semibold py-3">CPF</TableHead>
              <TableHead className="font-semibold py-3">Dt. Vistoria</TableHead>
              <TableHead className="font-semibold py-3">Dt. Pag.</TableHead>
              <TableHead className="font-semibold py-3">Pag.</TableHead>
              <TableHead className="font-semibold py-3">Proprietário</TableHead>
              <TableHead className="font-semibold py-3">Nome no Pix</TableHead>
              <TableHead className="text-center font-semibold py-3">NF</TableHead>
              <TableHead className="text-center font-semibold py-3">Reprovado</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filteredVistorias.length === 0 ? (
              <TableRow>
                <TableCell colSpan={11} className="text-center text-muted-foreground py-6 text-sm">
                  {searchTerm ? 'Nenhuma vistoria encontrada para esta busca'
                    : activeFilter === 'pendentes' ? 'Nenhuma vistoria pendente'
                    : activeFilter === 'reprovadas' ? 'Nenhuma vistoria reprovada'
                    : 'Nenhuma vistoria cadastrada ainda'}
                </TableCell>
              </TableRow>
            ) : (
              filteredVistorias.map((vistoria) => (
                <TableRow 
                  key={vistoria.id} 
                  className={cn(vistoria.reprovado
                    ? 'bg-[hsl(var(--inspection-rejected-background))] hover:bg-[hsl(var(--inspection-rejected-hover))]'
                    : 'hover:bg-secondary')}
                >
                  <TableCell data-label="Nº" className="font-medium py-2">
                    <Button
                      type="button"
                      variant="ghost"
                      className="h-11 min-w-11 max-w-full px-1 text-base font-semibold hover:bg-background/70 focus-visible:ring-primary"
                      onClick={() => handleRowClick(vistoria)}
                      aria-label={`Editar ou excluir vistoria ${vistoria.numero}`}
                      title="Clique para editar ou excluir"
                    >
                      {vistoria.numero}
                    </Button>
                  </TableCell>
                  <TableCell data-label="Placa / Chassi" className="py-3 select-text">{vistoria.placaChassi}</TableCell>
                  <TableCell data-label="Responsável" className="py-3 select-text">{vistoria.responsavel}</TableCell>
                  <TableCell data-label="CPF" className="py-3 select-text">{vistoria.cpf}</TableCell>
                  <TableCell data-label="Data da vistoria" className="py-3 select-text">{formatDate(vistoria.dataVistoria)}</TableCell>
                  <TableCell data-label="Data do pagamento" className="py-3 select-text">{formatDate(vistoria.dataPagamento)}</TableCell>
                  <TableCell data-label="Pagamento" className="py-3">
                    <Select
                      value={vistoria.tipoPagamento}
                      disabled={!onUpdatePagamento}
                      onValueChange={(value) => onUpdatePagamento?.(vistoria.id, value)}
                    >
                      <SelectTrigger aria-label={`Pagamento da vistoria ${vistoria.numero}`} className="h-11 w-full min-w-0 gap-1 px-1 text-base [&>span]:min-w-0 [&>span]:line-clamp-none [&>span]:whitespace-normal [&>svg]:h-3 [&>svg]:w-3 [&>svg]:shrink-0">
                        <SelectValue>
                          {getTipoPagamentoBadge(vistoria.tipoPagamento)}
                        </SelectValue>
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Pendente">
                          <Badge variant="destructive" className="text-base">Pendente</Badge>
                        </SelectItem>
                        <SelectItem value="Pix">
                          <Badge className="bg-blue-500 text-base">Pix</Badge>
                        </SelectItem>
                        <SelectItem value="Dinheiro">
                          <Badge className="bg-green-500 text-base">Dinheiro</Badge>
                        </SelectItem>
                      </SelectContent>
                    </Select>
                  </TableCell>
                  <TableCell data-label="Proprietário" className="py-3 select-text">{vistoria.proprietario}</TableCell>
                  <TableCell data-label="Nome no Pix" className="py-3 select-text">{vistoria.nomeNoPix || '-'}</TableCell>
                  <TableCell data-label="Nota fiscal" className="text-center py-3" onClick={(e) => e.stopPropagation()}>
                    <Label htmlFor={`nota-fiscal-${vistoria.id}`} className="mx-auto flex min-h-11 min-w-11 items-center justify-center cursor-pointer">
                      <Checkbox
                        id={`nota-fiscal-${vistoria.id}`}
                        aria-label={`Nota fiscal emitida: vistoria ${vistoria.numero}`}
                        checked={vistoria.notaFiscal}
                        disabled={!onToggleNF}
                        onCheckedChange={() => onToggleNF?.(vistoria.id)}
                        className="h-5 w-5"
                      />
                    </Label>
                  </TableCell>
                  <TableCell data-label="Reprovado" className="text-center py-1">
                    <ReprovadoCheckbox
                      id={vistoria.id}
                      numero={vistoria.numero}
                      checked={vistoria.reprovado}
                      onChange={onUpdateReprovado ? (checked) => onUpdateReprovado(vistoria.id, checked) : undefined}
                    />
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </table>
      </div>

      <Dialog open={!!editingVistoria} onOpenChange={() => setEditingVistoria(null)}>
        <DialogContent className="sm:max-w-[500px]">
          <DialogHeader>
            <DialogTitle>Editar Vistoria #{editingVistoria?.numero}</DialogTitle>
            <DialogDescription>
              Faça as alterações necessárias nos campos abaixo.
            </DialogDescription>
          </DialogHeader>
          
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="edit-placaChassi">Placa / Chassi</Label>
              <Input
                id="edit-placaChassi"
                value={editFormData.placaChassi}
                onChange={(e) => setEditFormData({ ...editFormData, placaChassi: e.target.value })}
                placeholder="ABC-1234 ou 9BW..."
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="edit-responsavel">Responsável</Label>
              <Input
                id="edit-responsavel"
                value={editFormData.responsavel}
                onChange={(e) => setEditFormData({ ...editFormData, responsavel: e.target.value })}
                placeholder="Nome do responsável"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="edit-cpf">CPF</Label>
              <Input
                id="edit-cpf"
                value={editFormData.cpf}
                onChange={(e) => setEditFormData({ ...editFormData, cpf: e.target.value })}
                placeholder="000.000.000-00"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-2">
                <Label htmlFor="edit-dataVistoria">Data Vistoria</Label>
                <Input
                  id="edit-dataVistoria"
                  type="date"
                  value={editFormData.dataVistoria}
                  onChange={(e) => setEditFormData({ ...editFormData, dataVistoria: e.target.value })}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="edit-dataPagamento">Data Pagamento</Label>
                <Input
                  id="edit-dataPagamento"
                  type="date"
                  value={editFormData.dataPagamento}
                  onChange={(e) => setEditFormData({ ...editFormData, dataPagamento: e.target.value })}
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="edit-tipoPagamento">Tipo de Pagamento</Label>
              <Select
                value={editFormData.tipoPagamento}
                onValueChange={(value) => {
                  if (value === 'Pix' || value === 'Dinheiro' || value === 'Pendente') {
                    setEditFormData({ ...editFormData, tipoPagamento: value });
                  }
                }}
              >
                <SelectTrigger id="edit-tipoPagamento">
                  <SelectValue placeholder="Selecione o tipo" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Pendente">Pendente</SelectItem>
                  <SelectItem value="Pix">Pix</SelectItem>
                  <SelectItem value="Dinheiro">Dinheiro</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="edit-proprietario">Proprietário</Label>
              <Input
                id="edit-proprietario"
                value={editFormData.proprietario}
                onChange={(e) => setEditFormData({ ...editFormData, proprietario: e.target.value })}
                placeholder="Nome do proprietário"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="edit-nomeNoPix">Nome no Pix</Label>
              <Input
                id="edit-nomeNoPix"
                value={editFormData.nomeNoPix}
                onChange={(e) => setEditFormData({ ...editFormData, nomeNoPix: e.target.value })}
                placeholder="Nome cadastrado no Pix"
              />
            </div>

            <div className="flex items-center space-x-2">
              <Checkbox
                id="edit-notaFiscal"
                checked={editFormData.notaFiscal}
                onCheckedChange={(checked) => setEditFormData({ ...editFormData, notaFiscal: checked as boolean })}
              />
              <Label htmlFor="edit-notaFiscal" className="font-normal cursor-pointer">
                Nota Fiscal emitida
              </Label>
            </div>
            <div className="flex min-h-11 items-center space-x-2">
              <Checkbox
                id="edit-reprovado"
                checked={editFormData.reprovado}
                onCheckedChange={(checked) => setEditFormData({ ...editFormData, reprovado: checked === true })}
                className="border-destructive data-[state=checked]:bg-destructive data-[state=checked]:text-destructive-foreground focus-visible:ring-destructive"
              />
              <Label htmlFor="edit-reprovado" className="flex min-h-11 items-center font-normal cursor-pointer">Reprovado</Label>
            </div>
          </div>

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => setEditingVistoria(null)}
            >
              Cancelar
            </Button>
            <Button
              type="button"
              onClick={handleSaveEdit}
              className="bg-gradient-to-r from-emerald-600 to-green-500 hover:from-emerald-700 hover:to-green-600"
            >
              Salvar alterações
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Dialog de Ações */}
      <Dialog open={showActionsDialog} onOpenChange={setShowActionsDialog}>
        <DialogContent className="sm:max-w-[400px]">
          <DialogHeader>
            <DialogTitle>Ações - Vistoria #{selectedVistoria?.numero}</DialogTitle>
            <DialogDescription>
              Selecione uma ação para esta vistoria
            </DialogDescription>
          </DialogHeader>
          
          <div className="space-y-3 py-4">
            <Button
              onClick={handleEditClick}
              className="w-full bg-blue-600 hover:bg-blue-700 text-white gap-2 justify-start"
              size="lg"
            >
              <Edit className="h-5 w-5" />
              Editar Vistoria
            </Button>
            
            <Button
              onClick={handleDeleteClick}
              variant="destructive"
              className="w-full gap-2 justify-start"
              size="lg"
            >
              <Trash2 className="h-5 w-5" />
              Excluir Vistoria
            </Button>
          </div>

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => setShowActionsDialog(false)}
            >
              Cancelar
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Confirmação de Exclusão */}
      <AlertDialog open={showDeleteConfirm} onOpenChange={setShowDeleteConfirm}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Confirmar Exclusão</AlertDialogTitle>
            <AlertDialogDescription>
              Tem certeza que deseja excluir a vistoria #{selectedVistoria?.numero} do veículo {selectedVistoria?.placaChassi}?
              Esta ação não pode ser desfeita.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <AlertDialogAction
              onClick={confirmDelete}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              Excluir
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </Card>
  );
};
