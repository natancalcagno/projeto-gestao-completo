import { useState, useEffect } from 'react';
import { Button } from '../components/ui/button.jsx';
import { 
  FileText, 
  Receipt, 
  Users, 
  BarChart3, 
  LogOut, 
  Menu,
  X
} from 'lucide-react';
import Contratos from './Contratos';
import Notas from './Notas';
import Usuarios from './Usuarios';
import Relatorios from './Relatorios';

export default function Dashboard({ user, onLogout }) {
  const [activeTab, setActiveTab] = useState('contratos');
  const [sidebarOpen, setSidebarOpen] = useState(true);

  const menuItems = [
    { id: 'contratos', label: 'Contratos', icon: FileText },
    { id: 'notas', label: 'Notas Fiscais', icon: Receipt },
    ...(user.tipo_usuario === 'admin' ? [{ id: 'usuarios', label: 'Usuários', icon: Users }] : []),
    { id: 'relatorios', label: 'Relatórios', icon: BarChart3 },
  ];

  const handleLogout = async () => {
    try {
      await fetch('/api/auth/logout', {
        method: 'POST',
        credentials: 'include' // Importante para enviar cookies de sessão
      });
      onLogout();
    } catch (err) {
      console.error('Erro ao fazer logout:', err);
      onLogout();
    }
  };

  return (
    <div className="flex h-screen bg-gray-50">
      {/* Sidebar */}
      <aside
        className={`${
          sidebarOpen ? 'w-64' : 'w-0'
        } bg-gradient-to-b from-blue-600 to-purple-700 text-white transition-all duration-300 overflow-hidden flex flex-col`}
      >
        <div className="p-6 border-b border-white/10">
          <div className="flex items-center justify-between">
            <h1 className="text-xl font-bold">Gestão</h1>
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setSidebarOpen(false)}
              className="text-white hover:bg-white/10 lg:hidden"
            >
              <X className="h-5 w-5" />
            </Button>
          </div>
          <p className="text-sm text-white/70 mt-1">Contratos e Notas</p>
        </div>

        <nav className="flex-1 p-4 space-y-2">
          {menuItems.map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`w-full flex items-center space-x-3 px-4 py-3 rounded-lg transition-all duration-200 ${
                  activeTab === item.id
                    ? 'bg-white text-blue-600 shadow-lg'
                    : 'text-white hover:bg-white/10'
                }`}
              >
                <Icon className="h-5 w-5" />
                <span className="font-medium">{item.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="p-4 border-t border-white/10">
          <div className="bg-white/10 rounded-lg p-4 mb-3">
            <p className="text-sm font-medium">{user.nome}</p>
            <p className="text-xs text-white/70">{user.email}</p>
            <p className="text-xs text-white/70 mt-1 capitalize">{user.tipo_usuario}</p>
          </div>
          <Button
            onClick={handleLogout}
            variant="ghost"
            className="w-full justify-start text-white hover:bg-white/10"
          >
            <LogOut className="h-4 w-4 mr-2" />
            Sair
          </Button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Header */}
        <header className="bg-white border-b border-gray-200 px-6 py-4 flex items-center justify-between">
          <div className="flex items-center space-x-4">
            {!sidebarOpen && (
              <Button
                variant="ghost"
                size="icon"
                onClick={() => setSidebarOpen(true)}
              >
                <Menu className="h-5 w-5" />
              </Button>
            )}
            <h2 className="text-2xl font-bold text-gray-800">
              {menuItems.find((item) => item.id === activeTab)?.label}
            </h2>
          </div>
        </header>

        {/* Content Area */}
        <main className="flex-1 overflow-auto p-6">
          {activeTab === 'contratos' && <Contratos />}
          {activeTab === 'notas' && <Notas />}
          {activeTab === 'usuarios' && user.tipo_usuario === 'admin' && <Usuarios />}
          {activeTab === 'relatorios' && <Relatorios />}
        </main>
      </div>
    </div>
  );
}

