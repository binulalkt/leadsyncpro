import React, { useContext, useMemo } from 'react';
import { LeadContext } from '../context/LeadContext';
import { 
  BarChart, Bar, LineChart, Line, XAxis, YAxis, CartesianGrid, 
  Tooltip as RechartsTooltip, ResponsiveContainer, Legend
} from 'recharts';
import { Activity, Clock, Users, Calendar } from 'lucide-react';

export default function Reports() {
  const { leads } = useContext(LeadContext);

  // Parse and Aggregate Data
  const {
    dailyLeadsData,
    hourlyLeadsData,
    hourlyActivityData,
    totalInteractions,
    totalLeads
  } = useMemo(() => {
    const dailyLeads = {};
    const hourlyLeads = Array(24).fill(0);
    const hourlyActivity = Array(24).fill(0);
    let interactionsCount = 0;

    leads.forEach(lead => {
      // 1. Group daily leads
      if (lead.createdAt) {
        try {
          const date = new Date(lead.createdAt);
          if (!isNaN(date.getTime())) {
            const dateStr = date.toISOString().split('T')[0];
            dailyLeads[dateStr] = (dailyLeads[dateStr] || 0) + 1;
            
            // 2. Group hourly leads
            const hour = date.getHours();
            hourlyLeads[hour] += 1;
          }
        } catch(e) {}
      }

      // 3. Group hourly activity (interactions)
      if (lead.interactions && Array.isArray(lead.interactions)) {
        lead.interactions.forEach(interaction => {
          interactionsCount++;
          if (interaction.timestamp) {
            try {
              const dt = new Date(interaction.timestamp);
              if (!isNaN(dt.getTime())) {
                hourlyActivity[dt.getHours()] += 1;
              }
            } catch(e) {}
          }
        });
      }
    });

    // Formatting output arrays for Recharts
    const sortedDates = Object.keys(dailyLeads).sort();
    // take the last 30 days
    const slicedDates = sortedDates.slice(-30);
    const dailyLeadsFormatted = slicedDates.map(date => ({
      date: new Date(date).toLocaleDateString(undefined, { month: 'short', day: 'numeric' }),
      Leads: dailyLeads[date]
    }));

    const hourlyLeadsFormatted = hourlyLeads.map((count, index) => ({
      hour: `${index.toString().padStart(2, '0')}:00`,
      Leads: count
    }));

    const hourlyActivityFormatted = hourlyActivity.map((count, index) => ({
      hour: `${index.toString().padStart(2, '0')}:00`,
      Actions: count
    }));

    return { 
      dailyLeadsData: dailyLeadsFormatted, 
      hourlyLeadsData: hourlyLeadsFormatted, 
      hourlyActivityData: hourlyActivityFormatted,
      totalInteractions: interactionsCount,
      totalLeads: leads.length
    };
  }, [leads]);

  return (
    <div className="space-y-6 pb-20">
      <div className="flex items-center space-x-3 mb-8">
        <div className="p-3 bg-blue-100 text-blue-600 rounded-xl">
          <Activity className="w-6 h-6" />
        </div>
        <div>
          <h2 className="text-2xl font-bold text-slate-800">Analytics & Reports</h2>
          <p className="text-sm text-slate-500">Track your deal velocity and performance metrics.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
        <div className="bg-white p-5 rounded-xl shadow-sm border border-slate-100 flex items-center">
           <div className="p-4 bg-indigo-50 text-indigo-600 rounded-full mr-4"><Users className="w-6 h-6"/></div>
           <div>
             <div className="text-sm font-medium text-slate-500">Total Leads Captured</div>
             <div className="text-2xl font-bold text-slate-800">{totalLeads}</div>
           </div>
        </div>
        <div className="bg-white p-5 rounded-xl shadow-sm border border-slate-100 flex items-center">
           <div className="p-4 bg-rose-50 text-rose-600 rounded-full mr-4"><Clock className="w-6 h-6"/></div>
           <div>
             <div className="text-sm font-medium text-slate-500">Total Interactions Logged</div>
             <div className="text-2xl font-bold text-slate-800">{totalInteractions}</div>
           </div>
        </div>
      </div>

      <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100">
        <h3 className="text-lg font-bold text-slate-800 mb-6 flex items-center">
          <Calendar className="w-5 h-5 mr-2 text-blue-500"/> Daily Leads Volume (Last 30 Active Days)
        </h3>
        <div className="h-80 w-full">
          {dailyLeadsData.length === 0 ? (
             <div className="h-full flex justify-center items-center text-slate-400 font-medium">Not enough data to display</div>
          ) : (
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={dailyLeadsData} margin={{ top: 5, right: 20, bottom: 5, left: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                <XAxis dataKey="date" tick={{fontSize: 12, fill: '#64748b'}} axisLine={false} tickLine={false} />
                <YAxis tick={{fontSize: 12, fill: '#64748b'}} axisLine={false} tickLine={false} />
                <RechartsTooltip contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }} />
                <Line type="monotone" dataKey="Leads" stroke="#3b82f6" strokeWidth={3} dot={{r: 4, strokeWidth: 2}} activeDot={{r: 6}} />
              </LineChart>
            </ResponsiveContainer>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100">
          <div className="mb-6">
            <h3 className="text-lg font-bold text-slate-800 flex items-center">
              <Clock className="w-5 h-5 mr-2 text-indigo-500"/> Peak Generation Hours
            </h3>
            <p className="text-xs text-slate-500 mt-1">Historically, what time of day do leads most frequently enter the pipeline?</p>
          </div>
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={hourlyLeadsData} margin={{ top: 5, right: 5, bottom: 5, left: -20 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                <XAxis dataKey="hour" tick={{fontSize: 10, fill: '#64748b'}} interval="preserveStartEnd" minTickGap={20} axisLine={false} tickLine={false} />
                <YAxis tick={{fontSize: 12, fill: '#64748b'}} axisLine={false} tickLine={false} allowDecimals={false} />
                <RechartsTooltip cursor={{fill: '#f1f5f9'}} contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }} />
                <Bar dataKey="Leads" fill="#6366f1" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100">
          <div className="mb-6">
            <h3 className="text-lg font-bold text-slate-800 flex items-center">
              <Activity className="w-5 h-5 mr-2 text-rose-500"/> Your Activity Timeline
            </h3>
            <p className="text-xs text-slate-500 mt-1">What time of day are you logging notes, texts, or calls?</p>
          </div>
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={hourlyActivityData} margin={{ top: 5, right: 5, bottom: 5, left: -20 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                <XAxis dataKey="hour" tick={{fontSize: 10, fill: '#64748b'}} interval="preserveStartEnd" minTickGap={20} axisLine={false} tickLine={false} />
                <YAxis tick={{fontSize: 12, fill: '#64748b'}} axisLine={false} tickLine={false} allowDecimals={false} />
                <RechartsTooltip cursor={{fill: '#f1f5f9'}} contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }} />
                <Bar dataKey="Actions" fill="#f43f5e" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

    </div>
  );
}
