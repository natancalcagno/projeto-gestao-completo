import { useState, useEffect } from 'react';
import { Button } from '../components/ui/button.jsx';
import { Input } from '../components/ui/input.jsx';
import { Label } from '../components/ui/label.jsx';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '../components/ui/dialog.jsx';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '../components/ui/select.jsx';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '../components/ui/table.jsx';
import { Badge } from '../components/ui/badge.jsx';
import { Plus, Edit, Trash2, AlertTriangle, Calendar } from 'lucide-react';
import { Alert, AlertDescription } from '../components/ui/alert.jsx';

export default function Contratos() {
  const [contratos, setContratos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingContrato, setEditingContrato] = useState(null);
  const [formData, setFormData] = useState({
    numero_contrato: '',
    empresa: '',
    data_inicio: '',
    data_vencimento: '',
    status_contrato: 'ativo',
  });

  useEffect(() => {
    fetchContratos();
  }, []);

  const fetchContratos = async () => {
    try {
      const response = await fetch('/api/contratos', {
        credentials: 'include' // Importante para enviar cookies de sessão
      });
      if (response.ok) {
        const data = await response.json();
        // Garantir que data seja um array
        setContratos(Array.isArray(data) ? data : []);
      }
    } catch (err) {
      console.error('Erro ao buscar contratos:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const url = editingContrato
        ? `/api/contratos/${editingContrato.id}`
        : '/api/contratos';
      const method = editingContrato ? 'PUT' : 'POST';

      const response = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });

      if (response.ok) {
        fetchContratos();
        setDialogOpen(false);
        resetForm();
      }
    } catch (err) {
      console.error('Erro ao salvar contrato:', err);
    }
  };

  const handleDelete = async (id) => {
    if (!confirm('Deseja realmente excluir este contrato?')) return;

    try {
      const response = await fetch(`/api/contratos/${id}`, {
        method: 'DELETE',
      });

      if (response.ok) {
        fetchContratos();
      }
    } catch (err) {
      console.error('Erro ao excluir contrato:', err);
    }
  };

  const handleEdit = (contrato) => {
    setEditingContrato(contrato);
    setFormData({
      numero_contrato: contrato.numero_contrato,
      empresa: contrato.empresa,
      data_inicio: contrato.data_inicio,
      data_vencimento: contrato.data_vencimento,
      status_contrato: contrato.status_contrato,
    });
    setDialogOpen(true);
  };

  const resetForm = () => {
    setEditingContrato(null);
    setFormData({
      numero_contrato: '',
      empresa: '',
      data_inicio: '',
      data_vencimento: '',
      status_contrato: 'ativo',
    });
  };

  const getStatusBadge = (status) => {
    const variants = {
      ativo: 'default',
      vencido: 'destructive',
      cancelado: 'secondary',
    };
    return <Badge variant={variants[status]}>{status.toUpperCase()}</Badge>;
  };

  const formatDate = (dateString) => {
    if (!dateString) return '';
    // Adiciona 'T00:00:00' para forçar interpretação como horário local
    const [year, month, day] = dateString.split('-');
    const date = new Date(year, month - 1, day);
    return date.toLocaleDateString('pt-BR');
  };

  // Filtrar contratos com alerta de vencimento
  const contratosComAlerta = Array.isArray(contratos) ? contratos.filter((c) => c.alerta_vencimento) : [];

  return (
    <div className="space-y-6">
      {/* Alertas de Vencimento - Discreto */}
      {contratosComAlerta.length > 0 && (
        <div className="bg-orange-50 border border-orange-200 rounded-md px-3 py-2">
          <div className="flex items-start gap-2">
            <AlertTriangle className="h-3.5 w-3.5 text-orange-500 mt-0.5 flex-shrink-0" />
            <div className="text-xs text-orange-700 leading-relaxed">
              <span className="font-medium">Contratos próximos do vencimento:</span>{' '}
              {contratosComAlerta.map((contrato, index) => (
                <span key={contrato.id}>
                  {index > 0 && ', '}
                  <span className="font-medium">{contrato.numero_contrato}</span> ({contrato.dias_restantes}d)
                </span>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Header com botão de adicionar */}
      <div className="flex justify-between items-center">
        <div>
          <h3 className="text-lg font-semibold text-gray-900">Lista de Contratos</h3>
          <p className="text-sm text-gray-500">Gerencie todos os contratos cadastrados</p>
        </div>
        <Dialog open={dialogOpen} onOpenChange={(open) => {
          setDialogOpen(open);
          if (!open) resetForm();
        }}>
          <DialogTrigger asChild>
            <Button className="bg-blue-600 hover:bg-blue-700">
              <Plus className="h-4 w-4 mr-2" />
              Novo Contrato
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-md">
            <DialogHeader>
              <DialogTitle>
                {editingContrato ? 'Editar Contrato' : 'Novo Contrato'}
              </DialogTitle>
              <DialogDescription>
                Preencha os dados do contrato abaixo
              </DialogDescription>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="numero_contrato">Número do Contrato</Label>
                <Input
                  id="numero_contrato"
                  value={formData.numero_contrato}
                  onChange={(e) =>
                    setFormData({ ...formData, numero_contrato: e.target.value })
                  }
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="empresa">Empresa</Label>
                <Input
                  id="empresa"
                  value={formData.empresa}
                  onChange={(e) =>
                    setFormData({ ...formData, empresa: e.target.value })
                  }
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="data_inicio">Data de Início</Label>
                <Input
                  id="data_inicio"
                  type="date"
                  value={formData.data_inicio}
                  onChange={(e) =>
                    setFormData({ ...formData, data_inicio: e.target.value })
                  }
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="data_vencimento">Data de Vencimento</Label>
                <Input
                  id="data_vencimento"
                  type="date"
                  value={formData.data_vencimento}
                  onChange={(e) =>
                    setFormData({ ...formData, data_vencimento: e.target.value })
                  }
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="status_contrato">Status</Label>
                <Select
                  value={formData.status_contrato}
                  onValueChange={(value) =>
                    setFormData({ ...formData, status_contrato: value })
                  }
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="ativo">Ativo</SelectItem>
                    <SelectItem value="vencido">Vencido</SelectItem>
                    <SelectItem value="cancelado">Cancelado</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="flex justify-end space-x-2 pt-4">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => {
                    setDialogOpen(false);
                    resetForm();
                  }}
                >
                  Cancelar
                </Button>
                <Button type="submit" className="bg-blue-600 hover:bg-blue-700">
                  {editingContrato ? 'Atualizar' : 'Criar'}
                </Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {/* Tabela de contratos */}
      <div className="bg-white rounded-lg border border-gray-200 shadow-sm">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Número</TableHead>
              <TableHead>Empresa</TableHead>
              <TableHead>Data Início</TableHead>
              <TableHead>Data Vencimento</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="text-right">Ações</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {loading ? (
              <TableRow>
                <TableCell colSpan={6} className="text-center py-8 text-gray-500">
                  Carregando...
                </TableCell>
              </TableRow>
            ) : contratos.length === 0 ? (
              <TableRow>
                <TableCell colSpan={6} className="text-center py-8 text-gray-500">
                  Nenhum contrato cadastrado
                </TableCell>
              </TableRow>
            ) : (
              contratos.map((contrato) => (
                <TableRow key={contrato.id} className={contrato.alerta_vencimento ? 'bg-orange-50/50' : ''}>
                  <TableCell className="font-medium">
                    <div className="flex items-center space-x-2">
                      {contrato.alerta_vencimento && (
                        <Calendar className="h-4 w-4 text-orange-500" />
                      )}
                      <span>{contrato.numero_contrato}</span>
                    </div>
                  </TableCell>
                  <TableCell>{contrato.empresa}</TableCell>
                  <TableCell>{formatDate(contrato.data_inicio)}</TableCell>
                  <TableCell>{formatDate(contrato.data_vencimento)}</TableCell>
                  <TableCell>{getStatusBadge(contrato.status_contrato)}</TableCell>
                  <TableCell className="text-right">
                    <div className="flex justify-end space-x-2">
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => handleEdit(contrato)}
                      >
                        <Edit className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => handleDelete(contrato.id)}
                      >
                        <Trash2 className="h-4 w-4 text-red-500" />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}

