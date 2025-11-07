import { useState, useEffect } from 'react';
import { Button } from '../components/ui/button.jsx';
import { Input } from '../components/ui/input.jsx';
import { Label } from '../components/ui/label.jsx';
import { Textarea } from '../components/ui/textarea.jsx';
import { Checkbox } from '../components/ui/checkbox.jsx';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog.jsx';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table.jsx';
import { Plus, Edit, Trash2, FileText, Printer } from 'lucide-react';
import ProtocoloDialog from './ProtocoloDialog';

export default function Notas() {
  const [notas, setNotas] = useState([]);
  const [loading, setLoading] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingNota, setEditingNota] = useState(null);
  const [selectedNotas, setSelectedNotas] = useState([]);
  const [protocoloOpen, setProtocoloOpen] = useState(false);
  const [formData, setFormData] = useState({
    data_entrada: '',
    empenho: '',
    empresa: '',
    setor: '',
    numero_nota: '',
    data_nota: '',
    valor: '',
    data_saida: '',
    observacao: '',
  });

  useEffect(() => {
    fetchNotas();
  }, []);

  const fetchNotas = async () => {
    try {
      const response = await fetch('/api/notas', {
        credentials: 'include' // Importante para enviar cookies de sessão
      });
      
      if (!response.ok) {
        if (response.status === 401) {
          console.error('Não autorizado - redirecionando para login');
          // O App.jsx já lida com redirecionamento quando não há usuário
        }
        throw new Error('Erro ao buscar notas');
      }
      
      const data = await response.json();
      
      console.log('Dados recebidos da API:', data); // DEBUG
      
      // Verificar se a resposta tem estrutura paginada ou direta
      if (data.items && Array.isArray(data.items)) {
        console.log('Usando estrutura paginada, items:', data.items); // DEBUG
        setNotas(data.items);
      } else if (Array.isArray(data)) {
        console.log('Usando array direto:', data); // DEBUG
        setNotas(data);
      } else {
        console.log('Estrutura desconhecida, usando array vazio'); // DEBUG
        setNotas([]);
      }
    } catch (err) {
      console.error('Erro ao buscar notas:', err);
      setNotas([]);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const url = editingNota ? `/api/notas/${editingNota.id}` : '/api/notas';
      const method = editingNota ? 'PUT' : 'POST';

      const response = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
        credentials: 'include' // Importante para enviar cookies de sessão
      });

      if (response.ok) {
        fetchNotas();
        setDialogOpen(false);
        resetForm();
      } else {
        const errorData = await response.json();
        console.error('Erro ao salvar nota:', errorData.error);
        alert('Erro ao salvar nota: ' + (errorData.error || 'Erro desconhecido'));
      }
    } catch (err) {
      console.error('Erro ao salvar nota:', err);
      alert('Erro de conexão ao salvar nota');
    }
  };

  const handleDelete = async (id) => {
    if (!confirm('Deseja realmente excluir esta nota?')) return;

    try {
      const response = await fetch(`/api/notas/${id}`, {
        method: 'DELETE',
        credentials: 'include' // Importante para enviar cookies de sessão
      });

      if (response.ok) {
        fetchNotas();
        setSelectedNotas(selectedNotas.filter((notaId) => notaId !== id));
      } else {
        const errorData = await response.json();
        alert('Erro ao excluir nota: ' + (errorData.error || 'Erro desconhecido'));
      }
    } catch (err) {
      console.error('Erro ao excluir nota:', err);
      alert('Erro de conexão ao excluir nota');
    }
  };

  const handleEdit = (nota) => {
    setEditingNota(nota);
    setFormData({
      data_entrada: nota.data_entrada,
      empenho: nota.empenho,
      empresa: nota.empresa,
      setor: nota.setor,
      numero_nota: nota.numero_nota,
      data_nota: nota.data_nota,
      valor: nota.valor.toString(),
      data_saida: nota.data_saida || '',
      observacao: nota.observacao || '',
    });
    setDialogOpen(true);
  };

  const resetForm = () => {
    setEditingNota(null);
    setFormData({
      data_entrada: '',
      empenho: '',
      empresa: '',
      setor: '',
      numero_nota: '',
      data_nota: '',
      valor: '',
      data_saida: '',
      observacao: '',
    });
  };

  const formatDate = (dateString) => {
    if (!dateString) return '';
    // Adiciona 'T00:00:00' para forçar interpretação como horário local
    const [year, month, day] = dateString.split('-');
    const date = new Date(year, month - 1, day);
    return date.toLocaleDateString('pt-BR');
  };

  const formatCurrency = (value) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL',
    }).format(value);
  };

  const toggleNotaSelection = (notaId) => {
    setSelectedNotas((prev) =>
      prev.includes(notaId)
        ? prev.filter((id) => id !== notaId)
        : [...prev, notaId]
    );
  };

  const handleGerarProtocolo = () => {
    if (selectedNotas.length === 0) {
      alert('Selecione pelo menos uma nota para gerar o protocolo');
      return;
    }
    setProtocoloOpen(true);
  };

  return (
    <div className="space-y-6">
      {/* Header com botões */}
      <div className="flex justify-between items-center">
        <div>
          <h3 className="text-lg font-semibold text-gray-900">Lista de Notas Fiscais</h3>
          <p className="text-sm text-gray-500">
            Gerencie todas as notas fiscais cadastradas
          </p>
        </div>
        <div className="flex space-x-2">
          {selectedNotas.length > 0 && (
            <Button
              onClick={handleGerarProtocolo}
              className="bg-green-600 hover:bg-green-700"
            >
              <Printer className="h-4 w-4 mr-2" />
              Gerar Protocolo ({selectedNotas.length})
            </Button>
          )}
          <Dialog
            open={dialogOpen}
            onOpenChange={(open) => {
              setDialogOpen(open);
              if (!open) resetForm();
            }}
          >
            <DialogTrigger asChild>
              <Button className="bg-blue-600 hover:bg-blue-700">
                <Plus className="h-4 w-4 mr-2" />
                Nova Nota
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
              <DialogHeader>
                <DialogTitle>
                  {editingNota ? 'Editar Nota Fiscal' : 'Nova Nota Fiscal'}
                </DialogTitle>
                <DialogDescription>
                  Preencha os dados da nota fiscal abaixo
                </DialogDescription>
              </DialogHeader>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="data_entrada">Data de Entrada</Label>
                    <Input
                      id="data_entrada"
                      type="date"
                      value={formData.data_entrada}
                      onChange={(e) =>
                        setFormData({ ...formData, data_entrada: e.target.value })
                      }
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="empenho">Empenho</Label>
                    <Input
                      id="empenho"
                      value={formData.empenho}
                      onChange={(e) =>
                        setFormData({ ...formData, empenho: e.target.value })
                      }
                      required
                    />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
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
                    <Label htmlFor="setor">Setor</Label>
                    <Input
                      id="setor"
                      value={formData.setor}
                      onChange={(e) =>
                        setFormData({ ...formData, setor: e.target.value })
                      }
                      required
                    />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="numero_nota">Número da Nota</Label>
                    <Input
                      id="numero_nota"
                      value={formData.numero_nota}
                      onChange={(e) =>
                        setFormData({ ...formData, numero_nota: e.target.value })
                      }
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="data_nota">Data da Nota</Label>
                    <Input
                      id="data_nota"
                      type="date"
                      value={formData.data_nota}
                      onChange={(e) =>
                        setFormData({ ...formData, data_nota: e.target.value })
                      }
                      required
                    />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="valor">Valor</Label>
                    <Input
                      id="valor"
                      type="number"
                      step="0.01"
                      value={formData.valor}
                      onChange={(e) =>
                        setFormData({ ...formData, valor: e.target.value })
                      }
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="data_saida">Data de Saída</Label>
                    <Input
                      id="data_saida"
                      type="date"
                      value={formData.data_saida}
                      onChange={(e) =>
                        setFormData({ ...formData, data_saida: e.target.value })
                      }
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="observacao">Observação</Label>
                  <Textarea
                    id="observacao"
                    value={formData.observacao}
                    onChange={(e) =>
                      setFormData({ ...formData, observacao: e.target.value })
                    }
                    rows={3}
                  />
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
                    {editingNota ? 'Atualizar' : 'Criar'}
                  </Button>
                </div>
              </form>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      {/* Tabela de notas */}
      <div className="bg-white rounded-lg border border-gray-200 shadow-sm overflow-x-auto">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="w-12">
                <Checkbox
                    checked={selectedNotas.length > 0 && Array.isArray(notas) && selectedNotas.length === notas.length}
                    onCheckedChange={(checked) => {
                      if (checked && Array.isArray(notas)) {
                        setSelectedNotas(notas.map((n) => n.id));
                      } else {
                        setSelectedNotas([]);
                      }
                    }}
                  />
              </TableHead>
              <TableHead>Data Entrada</TableHead>
              <TableHead>Empenho</TableHead>
              <TableHead>Empresa</TableHead>
              <TableHead>Setor</TableHead>
              <TableHead>Nº Nota</TableHead>
              <TableHead>Data Nota</TableHead>
              <TableHead>Valor</TableHead>
              <TableHead>Data Saída</TableHead>
              <TableHead className="text-right">Ações</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {loading ? (
              <TableRow>
                <TableCell colSpan={10} className="text-center py-8 text-gray-500">
                  Carregando...
                </TableCell>
              </TableRow>
            ) : !Array.isArray(notas) || notas.length === 0 ? (
              <TableRow>
                <TableCell colSpan={10} className="text-center py-8 text-gray-500">
                  Nenhuma nota cadastrada
                </TableCell>
              </TableRow>
            ) : (
              notas.map((nota) => (
                <TableRow key={nota.id}>
                  <TableCell>
                    <Checkbox
                      checked={selectedNotas.includes(nota.id)}
                      onCheckedChange={() => toggleNotaSelection(nota.id)}
                    />
                  </TableCell>
                  <TableCell>{formatDate(nota.data_entrada)}</TableCell>
                  <TableCell className="font-medium">{nota.empenho}</TableCell>
                  <TableCell>{nota.empresa}</TableCell>
                  <TableCell>{nota.setor}</TableCell>
                  <TableCell>{nota.numero_nota}</TableCell>
                  <TableCell>{formatDate(nota.data_nota)}</TableCell>
                  <TableCell>{formatCurrency(nota.valor)}</TableCell>
                  <TableCell>
                    {nota.data_saida ? formatDate(nota.data_saida) : '-'}
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="flex justify-end space-x-2">
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => handleEdit(nota)}
                      >
                        <Edit className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => handleDelete(nota.id)}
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

      {/* Protocolo Dialog */}
      <ProtocoloDialog
        open={protocoloOpen}
        onOpenChange={setProtocoloOpen}
        notas={Array.isArray(notas) ? notas.filter((n) => selectedNotas.includes(n.id)) : []}
        onSuccess={() => {
          setSelectedNotas([]);
          setProtocoloOpen(false);
        }}
      />
    </div>
  );
}

