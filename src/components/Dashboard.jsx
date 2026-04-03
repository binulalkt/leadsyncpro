import React, { useContext } from 'react';
import { LeadContext } from '../context/LeadContext';
import { User, CheckCircle, Calendar, BarChart2, AlertCircle } from 'lucide-react';
import { PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, Legend, ResponsiveContainer } from 'recharts';
import LeadDrawer from './LeadDrawer';

export default function Dashboard() {
  const { leads } = useContext(LeadContext);
  const [selectedLeadId, setSelectedLeadId] = React.useState(null);

  const totalLeads = leads.length;
  const interestedCount = leads.filter(l => l.status === 'Interested').length;
  const demoBookedCount = leads.filter(l => l.status === 'Demo').length;
  
  // CRM Calculation 2: Conversion Rate calculated only with totalLeads
  const conversionRate = totalLeads ? Math.round(((interestedCount + demoBookedCount) / totalLeads) * 100) : 0;

  // Pie chart data
  const statusDataRaw = leads.reduce((acc, lead) => {
    acc[lead.status] = (acc[lead.status] || 0) + 1;
    return acc;
  }, {});
  const statusData = Object.keys(statusDataRaw).map(key => ({ name: key, value: statusDataRaw[key] }));

  // Bar chart data
  const sourceDataRaw = leads.reduce((acc, lead) => {
    acc[lead.leadSource] = (acc[lead.leadSource] || 0) + 1;
    return acc;
  }, {});
  const sourceData = Object.keys(sourceDataRaw).map(key => ({ name: key, count: sourceDataRaw[key] }));

  const COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#64748b'];

  // Smart Tasks: leads that are active and due <= today
  const todayStr = new Date().toISOString().split('T')[0];
  const activeLeads = leads.filter(l => !['Not Interested', 'Dead', 'RNRW', 'Interested'].includes(l.status));
  const tasks = activeLeads.filter(l => l.dueDate <= todayStr).sort((a,b) => b.score - a.score);

  return (
    <div className="space-y-6 pb-20">
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="bg-white p-4 rounded-xl shadow-sm border border-slate-100">
          <div className="text-slate-500 text-sm font-medium mb-1 flex items-center"><User className="w-4 h-4 mr-1"/> Total Leads</div>
          <div className="text-3xl font-bold text-slate-800">{totalLeads}</div>
        </div>
        <div className="bg-white p-4 rounded-xl shadow-sm border border-slate-100">
          <div className="text-green-600 text-sm font-medium mb-1 flex items-center"><CheckCircle className="w-4 h-4 mr-1"/> Interested</div>
          <div className="text-3xl font-bold text-slate-800">{interestedCount}</div>
        </div>
        <div className="bg-white p-4 rounded-xl shadow-sm border border-slate-100">
          <div className="text-blue-600 text-sm font-medium mb-1 flex items-center"><Calendar className="w-4 h-4 mr-1"/> Demos Booked</div>
          <div className="text-3xl font-bold text-slate-800">{demoBookedCount}</div>
        </div>
        <div className="bg-white p-4 rounded-xl shadow-sm border border-slate-100">
          <div className="text-purple-600 text-sm font-medium mb-1 flex items-center"><BarChart2 className="w-4 h-4 mr-1"/> Conversion</div>
          <div className="text-3xl font-bold text-slate-800">{conversionRate}%</div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Today's Tasks */}
        <div className="bg-white p-4 rounded-xl shadow-sm border border-slate-100 flex flex-col h-[400px]">
          <h3 className="text-lg font-bold text-slate-800 mb-4 flex items-center">
             <AlertCircle className="w-5 h-5 mr-2 text-red-500"/> Today's Focus
          </h3>
          <div className="flex-1 overflow-y-auto space-y-3 pr-2">
            {tasks.length === 0 ? (
              <div className="text-center text-slate-500 py-10">You're all caught up!</div>
            ) : (
              tasks.map(lead => (
                <div key={lead.id} onClick={() => setSelectedLeadId(lead.id)} className="p-3 border border-slate-200 rounded-lg hover:bg-slate-50 cursor-pointer transition-colors">
                  <div className="flex justify-between items-start">
                    <div className="font-bold text-slate-800">{lead.firstName} {lead.lastName}</div>
                    <span className="text-xs font-bold px-2 py-0.5 rounded uppercase border bg-red-50 text-red-700 border-red-200">Score {lead.score}</span>
                  </div>
                  <div className="text-xs text-slate-500 mt-1">{lead.status} • Due: {lead.dueDate}</div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Charts */}
        <div className="col-span-1 lg:col-span-2 grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="bg-white p-4 rounded-xl shadow-sm border border-slate-100 h-[400px] flex flex-col">
            <h3 className="text-lg font-bold text-slate-800 mb-4">Status Distribution</h3>
            <div className="flex-1">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={statusData} cx="50%" cy="50%" innerRadius={60} outerRadius={80} paddingAngle={5} dataKey="value">
                    {statusData.map((entry, index) => <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />)}
                  </Pie>
                  <RechartsTooltip />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </div>
          
          <div className="bg-white p-4 rounded-xl shadow-sm border border-slate-100 h-[400px] flex flex-col">
            <h3 className="text-lg font-bold text-slate-800 mb-4">Leads by Source</h3>
            <div className="flex-1">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={sourceData}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} />
                  <XAxis dataKey="name" axisLine={false} tickLine={false} />
                  <YAxis axisLine={false} tickLine={false} />
                  <RechartsTooltip cursor={{fill: '#f1f5f9'}} />
                  <Bar dataKey="count" fill="#3b82f6" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

      </div>
      {selectedLeadId && <LeadDrawer leadId={selectedLeadId} onClose={() => setSelectedLeadId(null)} />}
    </div>
  );
}
