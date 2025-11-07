import { useState, useEffect } from 'react';
import { Button } from '../components/ui/button.jsx';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card.jsx';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '../components/ui/select.jsx';
import { Label } from '../components/ui/label.jsx';
import { Input } from '../components/ui/input.jsx';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import { FileText, Receipt, TrendingUp, DollarSign, Download, Calendar } from 'lucide-react';

export default function Relatorios() {
  const [contratos, setContratos] = useState([]);
  const [notas, setNotas] = useState([]);
  const [loading, setLoading] = useState(true);
  const [tipoRelatorio, setTipoRelatorio] = useState('geral');
  const [dataInicio, setDataInicio] = useState('');
  const [dataFim, setDataFim] = useState('');

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [contratosRes, notasRes] = await Promise.all([
        fetch('/api/contratos', { credentials: 'include' }),
        fetch('/api/notas', { credentials: 'include' }),
      ]);

      if (contratosRes.ok && notasRes.ok) {
        const contratosData = await contratosRes.json();
        const notasData = await notasRes.json();
        setContratos(contratosData);
        setNotas(notasData);
      }
    } catch (err) {
      console.error('Erro ao buscar dados:', err);
    } finally {
      setLoading(false);
    }
  };

  // Estatísticas gerais
  const totalContratos = contratos.length;
  const contratosAtivos = contratos.filter((c) => c.status_contrato === 'ativo').length;
  const contratosVencidos = contratos.filter((c) => c.status_contrato === 'vencido').length;
  const contratosComAlerta = contratos.filter((c) => c.alerta_vencimento).length;

  const totalNotas = notas.length;
  const valorTotalNotas = notas.reduce((sum, nota) => sum + nota.valor, 0);
  const notasComSaida = notas.filter((n) => n.data_saida).length;
  const notasSemSaida = totalNotas - notasComSaida;

  // Dados para gráfico de contratos por status
  const contratosStatusData = [
    { name: 'Ativos', value: contratosAtivos, color: '#3b82f6' },
    { name: 'Vencidos', value: contratosVencidos, color: '#ef4444' },
    { name: 'Cancelados', value: contratos.filter((c) => c.status_contrato === 'cancelado').length, color: '#6b7280' },
  ];

  // Dados para gráfico de notas por empresa
  const notasPorEmpresa = notas.reduce((acc, nota) => {
    const empresa = nota.empresa;
    if (!acc[empresa]) {
      acc[empresa] = { empresa, quantidade: 0, valor: 0 };
    }
    acc[empresa].quantidade += 1;
    acc[empresa].valor += nota.valor;
    return acc;
  }, {});

  const notasEmpresaData = Object.values(notasPorEmpresa)
    .sort((a, b) => b.valor - a.valor)
    .slice(0, 10);

  // Dados para gráfico de notas por mês
  const notasPorMes = notas.reduce((acc, nota) => {
    const date = new Date(nota.data_entrada);
    const mes = date.toLocaleDateString('pt-BR', { month: 'short', year: 'numeric' });
    if (!acc[mes]) {
      acc[mes] = { mes, quantidade: 0, valor: 0 };
    }
    acc[mes].quantidade += 1;
    acc[mes].valor += nota.valor;
    return acc;
  }, {});

  const notasMesData = Object.values(notasPorMes).slice(-6);

  const formatCurrency = (value) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL',
    }).format(value);
  };

  const exportarRelatorio = () => {
    let conteudo = 'RELATÓRIO DO SISTEMA DE GESTÃO\n\n';
    conteudo += `Data: ${new Date().toLocaleDateString('pt-BR')}\n\n`;
    conteudo += '=== CONTRATOS ===\n';
    conteudo += `Total de Contratos: ${totalContratos}\n`;
    conteudo += `Contratos Ativos: ${contratosAtivos}\n`;
    conteudo += `Contratos Vencidos: ${contratosVencidos}\n`;
    conteudo += `Contratos com Alerta: ${contratosComAlerta}\n\n`;
    conteudo += '=== NOTAS FISCAIS ===\n';
    conteudo += `Total de Notas: ${totalNotas}\n`;
    conteudo += `Valor Total: ${formatCurrency(valorTotalNotas)}\n`;
    conteudo += `Notas com Saída: ${notasComSaida}\n`;
    conteudo += `Notas sem Saída: ${notasSemSaida}\n\n`;

    const blob = new Blob([conteudo], { type: 'text/plain' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `relatorio-${new Date().toISOString().split('T')[0]}.txt`;
    a.click();
    window.URL.revokeObjectURL(url);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <p className="text-gray-500">Carregando relatórios...</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h3 className="text-lg font-semibold text-gray-900">Relatórios e Estatísticas</h3>
          <p className="text-sm text-gray-500">
            Visualize dados e métricas do sistema
          </p>
        </div>
        <Button onClick={exportarRelatorio} className="bg-green-600 hover:bg-green-700">
          <Download className="h-4 w-4 mr-2" />
          Exportar Relatório
        </Button>
      </div>

      {/* Cards de estatísticas */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total de Contratos</CardTitle>
            <FileText className="h-4 w-4 text-blue-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalContratos}</div>
            <p className="text-xs text-gray-500 mt-1">
              {contratosAtivos} ativos, {contratosVencidos} vencidos
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Alertas de Vencimento</CardTitle>
            <Calendar className="h-4 w-4 text-orange-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{contratosComAlerta}</div>
            <p className="text-xs text-gray-500 mt-1">
              Contratos vencem em até 30 dias
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total de Notas</CardTitle>
            <Receipt className="h-4 w-4 text-purple-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalNotas}</div>
            <p className="text-xs text-gray-500 mt-1">
              {notasComSaida} com saída, {notasSemSaida} pendentes
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Valor Total</CardTitle>
            <DollarSign className="h-4 w-4 text-green-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{formatCurrency(valorTotalNotas)}</div>
            <p className="text-xs text-gray-500 mt-1">
              Soma de todas as notas fiscais
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Gráficos */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Gráfico de Contratos por Status */}
        <Card>
          <CardHeader>
            <CardTitle>Contratos por Status</CardTitle>
            <CardDescription>Distribuição dos contratos cadastrados</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={contratosStatusData}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ name, value }) => `${name}: ${value}`}
                  outerRadius={80}
                  fill="#8884d8"
                  dataKey="value"
                >
                  {contratosStatusData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Gráfico de Notas por Mês */}
        <Card>
          <CardHeader>
            <CardTitle>Notas por Mês</CardTitle>
            <CardDescription>Evolução das notas fiscais nos últimos meses</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={notasMesData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="mes" />
                <YAxis />
                <Tooltip formatter={(value) => formatCurrency(value)} />
                <Legend />
                <Bar dataKey="quantidade" fill="#3b82f6" name="Quantidade" />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Gráfico de Top Empresas */}
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Top 10 Empresas por Valor</CardTitle>
            <CardDescription>Empresas com maior valor em notas fiscais</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={400}>
              <BarChart data={notasEmpresaData} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis type="number" />
                <YAxis dataKey="empresa" type="category" width={150} />
                <Tooltip formatter={(value) => formatCurrency(value)} />
                <Legend />
                <Bar dataKey="valor" fill="#10b981" name="Valor Total" />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

