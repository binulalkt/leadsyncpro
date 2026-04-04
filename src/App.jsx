import React, { useState, useEffect } from 'react';
import { 
  PlusCircle, 
  List, 
  BarChart2, 
  Settings as SettingsIcon,
  Filter,
  Kanban,
  LogOut,
  Menu,
  X,
  Activity
} from 'lucide-react';
import { AuthProvider, AuthContext } from './context/AuthContext';
import { LeadProvider } from './context/LeadContext';
import Login from './components/Login';

// Components
import QuickEntryForm from './components/QuickEntryForm';
import LeadsList from './components/LeadsList';
import KanbanBoard from './components/KanbanBoard';
import Dashboard from './components/Dashboard';
import Settings from './components/Settings';
import Reports from './components/Reports';

function MainApp() {
  const { logout, currentUser } = React.useContext(AuthContext);
  const [activeTab, setActiveTab] = useState('entry');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const navItems = [
    { id: 'entry', label: 'Quick Entry', icon: PlusCircle },
    { id: 'list', label: 'Leads List', icon: List },
    { id: 'kanban', label: 'Kanban Board', icon: Kanban },
    { id: 'dashboard', label: 'Dashboard', icon: BarChart2 },
    { id: 'reports', label: 'Reports', icon: Activity },
    { id: 'settings', label: 'Settings', icon: SettingsIcon },
  ];

  // Force close mobile menu on tab swap
  useEffect(() => { setMobileMenuOpen(false); }, [activeTab]);

  return (
    <div className="flex flex-col md:flex-row min-h-screen bg-slate-50 text-slate-900 overflow-hidden font-sans">
      
      {/* Mobile Topbar */}
      <div className="md:hidden flex items-center justify-between bg-white p-4 border-b border-slate-200 z-30">
         <h1 className="text-xl font-black bg-clip-text text-transparent bg-gradient-to-r from-blue-600 to-indigo-600 flex items-center">
            <Filter className="mr-2 text-blue-600 w-6 h-6" /> LeadSync
         </h1>
         <button onClick={() => setMobileMenuOpen(!mobileMenuOpen)} className="p-2 text-slate-600">
           {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
         </button>
      </div>

      {/* Sidebar Navigation */}
      <aside className={`fixed md:relative inset-y-0 left-0 transform ${mobileMenuOpen ? 'translate-x-0' : '-translate-x-full'} md:translate-x-0 w-64 bg-slate-900 md:bg-white md:border-r border-slate-200 flex flex-col shadow-2xl md:shadow-sm z-40 transition-transform duration-300 shrink-0`}>
        <div className="hidden md:block p-6 border-b border-slate-100">
          <h1 className="text-2xl font-black bg-clip-text text-transparent bg-gradient-to-r from-blue-600 to-indigo-600 flex items-center">
            <Filter className="mr-2 text-blue-600 w-6 h-6" /> LeadSync
          </h1>
          <p className="text-xs text-slate-500 mt-1 font-medium tracking-wide uppercase">CRM Edition</p>
        </div>
        
        <div className="md:hidden p-6 border-b border-slate-800">
           <p className="text-xs text-slate-400 font-medium tracking-wide uppercase mb-1">Logged in as</p>
           <p className="font-bold text-white truncate">{currentUser?.email}</p>
        </div>

        <nav className="flex-1 p-4 space-y-1 overflow-y-auto">
          {navItems.map(item => (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={`w-full flex items-center px-4 py-3 text-[15px] font-medium rounded-xl transition-all ${
                activeTab === item.id 
                  ? 'bg-blue-600 md:bg-blue-50 text-white md:text-blue-700 shadow-md md:shadow-sm md:border border-blue-100' 
                  : 'text-slate-300 md:text-slate-600 hover:bg-slate-800 md:hover:bg-slate-50'
              }`}
            >
              <item.icon className={`w-5 h-5 mr-3 ${activeTab === item.id ? 'text-white md:text-blue-600' : 'text-slate-400'}`} />
              {item.label}
            </button>
          ))}
        </nav>
        <div className="p-4 border-t border-slate-800 md:border-slate-100">
          <button onClick={logout} className="w-full flex justify-center items-center px-4 py-2 text-sm text-red-400 md:text-red-600 hover:bg-slate-800 md:hover:bg-red-50 rounded-lg transition-colors font-bold">
            <LogOut className="w-4 h-4 mr-2" /> Logout
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 p-4 md:p-8 overflow-y-auto h-[calc(100vh-73px)] md:h-screen relative w-full">
        <div className="max-w-7xl mx-auto h-full"> 
          {activeTab === 'entry' && <QuickEntryForm onSuccess={() => setActiveTab('list')} />}
          {activeTab === 'list' && <LeadsList />}
          {activeTab === 'kanban' && <KanbanBoard />}
          {activeTab === 'dashboard' && <Dashboard />}
          {activeTab === 'reports' && <Reports />}
          {activeTab === 'settings' && <Settings />}
        </div>
      </main>
      
      {/* Mobile Backdrop Overlay */}
      {mobileMenuOpen && <div onClick={() => setMobileMenuOpen(false)} className="md:hidden fixed inset-0 bg-slate-900/60 z-30"></div>}
    </div>
  );
}

function Root() {
  const { currentUser, loadingAuth } = React.useContext(AuthContext);
  
  if (loadingAuth) return <div className="h-screen flex text-blue-600 justify-center items-center font-bold text-xl">Loading Secure CRM...</div>;
  if (!currentUser) return <Login />;

  return (
    <LeadProvider>
      <MainApp />
    </LeadProvider>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <Root />
    </AuthProvider>
  );
}
