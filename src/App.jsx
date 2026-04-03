import React, { useState } from 'react';
import { 
  PlusCircle, 
  List, 
  BarChart2, 
  Settings as SettingsIcon,
  Filter,
  Kanban
} from 'lucide-react';
import { LeadProvider } from './context/LeadContext';

// Components
import QuickEntryForm from './components/QuickEntryForm';
import LeadsList from './components/LeadsList';
import KanbanBoard from './components/KanbanBoard';
import Dashboard from './components/Dashboard';
import Settings from './components/Settings';

function MainApp() {
  const [activeTab, setActiveTab] = useState('entry');

  const navItems = [
    { id: 'entry', label: 'Quick Entry', icon: PlusCircle },
    { id: 'list', label: 'Leads List', icon: List },
    { id: 'kanban', label: 'Kanban Board', icon: Kanban },
    { id: 'dashboard', label: 'Dashboard', icon: BarChart2 },
    { id: 'settings', label: 'Settings', icon: SettingsIcon },
  ];

  return (
    <div className="flex flex-col md:flex-row min-h-screen bg-slate-50 text-slate-900 overflow-hidden text-sm">
      {/* Sidebar Navigation */}
      <aside className="w-full md:w-64 bg-white border-r border-slate-200 flex flex-col shadow-sm z-10 shrink-0">
        <div className="p-6 border-b border-slate-100">
          <h1 className="text-2xl font-black bg-clip-text text-transparent bg-gradient-to-r from-blue-600 to-indigo-600 flex items-center">
            <Filter className="mr-2 text-blue-600 w-6 h-6" /> LeadSync
          </h1>
          <p className="text-xs text-slate-500 mt-1 font-medium tracking-wide uppercase">CRM Edition</p>
        </div>
        <nav className="flex-1 p-4 space-y-1 overflow-y-auto">
          {navItems.map(item => (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={`w-full flex items-center px-4 py-3 text-sm font-medium rounded-xl transition-all ${
                activeTab === item.id 
                  ? 'bg-blue-50 text-blue-700 shadow-sm border border-blue-100' 
                  : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
              }`}
            >
              <item.icon className={`w-5 h-5 mr-3 ${activeTab === item.id ? 'text-blue-600' : 'text-slate-400'}`} />
              {item.label}
            </button>
          ))}
        </nav>
        <div className="p-4 border-t border-slate-100 text-xs text-slate-400 text-center">
          LeadSync v2.0
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 p-4 md:p-8 overflow-y-auto h-screen relative">
        <div className="max-w-7xl mx-auto h-full"> 
          {activeTab === 'entry' && <QuickEntryForm onSuccess={() => setActiveTab('list')} />}
          {activeTab === 'list' && <LeadsList />}
          {activeTab === 'kanban' && <KanbanBoard />}
          {activeTab === 'dashboard' && <Dashboard />}
          {activeTab === 'settings' && <Settings />}
        </div>
      </main>
    </div>
  );
}

export default function App() {
  return (
    <LeadProvider>
      <MainApp />
    </LeadProvider>
  );
}
