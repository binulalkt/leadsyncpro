import React, { useContext, useState, useMemo } from 'react';
import { LeadContext } from '../context/LeadContext';
import { getPriorityColor, getStatusColor, getCleanPhoneNumber } from '../lib/utils';
import { Search, Filter, Phone, Calendar, Clock, Edit2, Trash2, ArrowDown } from 'lucide-react';
import LeadDrawer from './LeadDrawer';

export default function LeadsList() {
  const { leads, statusOptions, deleteLead } = useContext(LeadContext);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [drawerLeadId, setDrawerLeadId] = useState(null);
  
  // Lazy Loading / Virtualization state
  const PAGE_SIZE = 50;
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);

  const filteredLeads = useMemo(() => {
    return leads.filter(lead => {
      const matchesSearch = lead.phone.includes(searchTerm) || 
                            lead.firstName.toLowerCase().includes(searchTerm.toLowerCase()) || 
                            (lead.lastName||'').toLowerCase().includes(searchTerm.toLowerCase());
      const matchesStatus = statusFilter === 'All' || lead.status === statusFilter;
      return matchesSearch && matchesStatus;
    }).sort((a,b) => b.score - a.score);
  }, [leads, searchTerm, statusFilter]);

  const visibleLeads = filteredLeads.slice(0, visibleCount);
  const hasMore = visibleCount < filteredLeads.length;

  return (
    <div className="bg-white rounded-xl shadow-sm border border-slate-100 overflow-hidden mb-20 flex flex-col h-full max-h-screen">
      <div className="p-4 border-b border-slate-100 flex flex-col md:flex-row gap-4 justify-between items-center bg-slate-50 shrink-0">
        <div className="relative w-full md:w-80">
          <Search className="absolute left-3 top-3 text-slate-400 w-5 h-5" />
          <input 
            type="text" 
            placeholder="Search phone or name..." 
            className="pl-10 w-full p-2.5 border border-slate-300 rounded-lg outline-none focus:ring-2 focus:ring-blue-500"
            value={searchTerm}
            onChange={e => { setSearchTerm(e.target.value); setVisibleCount(PAGE_SIZE); }}
          />
        </div>
        <div className="flex items-center w-full md:w-auto space-x-2">
          <Filter className="text-slate-400 w-5 h-5" />
          <select 
            value={statusFilter} 
            onChange={e => { setStatusFilter(e.target.value); setVisibleCount(PAGE_SIZE); }}
            className="p-2.5 w-full md:w-auto border border-slate-300 rounded-lg outline-none focus:ring-2 focus:ring-blue-500 bg-white"
          >
            <option value="All">All Pipeline Statuses</option>
            {statusOptions.map(s => <option key={s} value={s}>{s}</option>)}
          </select>
        </div>
      </div>

      <div className="overflow-y-auto flex-1">
        <table className="w-full text-left text-sm whitespace-nowrap min-w-[700px]">
          <thead className="bg-slate-50 text-slate-600 border-b border-slate-200 sticky top-0 z-10 shadow-sm">
            <tr>
              <th className="p-4 font-bold text-[13px] tracking-wide uppercase">Name & Phone</th>
              <th className="p-4 font-bold text-[13px] tracking-wide uppercase">Score & Status</th>
              <th className="p-4 font-bold text-[13px] tracking-wide uppercase hidden md:table-cell">Source / Detail</th>
              <th className="p-4 font-bold text-[13px] tracking-wide uppercase hidden lg:table-cell">Dates</th>
              <th className="p-4 font-bold text-[13px] tracking-wide uppercase text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {filteredLeads.length === 0 && (
              <tr>
                <td colSpan="5" className="p-12 text-center text-slate-500 font-medium">No leads match your search criteria.</td>
              </tr>
            )}
            
            {visibleLeads.map(lead => (
              <tr 
                key={lead.id} 
                className="hover:bg-blue-50/50 transition-colors cursor-pointer group"
                onClick={() => setDrawerLeadId(lead.id)}
              >
                  <td className="p-4 border-l-4 border-transparent group-hover:border-blue-500 transition-all">
                    <div className="font-extrabold text-slate-900 text-base">{lead.firstName} {lead.lastName}</div>
                    <div className="text-slate-500 font-medium text-xs mt-1 flex items-center"><Phone className="w-3 h-3 mr-1.5"/> {lead.phone}</div>
                  </td>
                  <td className="p-4 space-y-2">
                    <div>
                      <span className={`px-2.5 py-1 rounded-full text-xs font-bold shadow-sm ${getStatusColor(lead.status)}`}>
                        {lead.status}
                      </span>
                    </div>
                    <div>
                      <span className={`px-2 py-0.5 rounded text-[10px] font-black uppercase tracking-wide bg-slate-900 text-white shadow-sm`}>
                        Score: {lead.score}
                      </span>
                    </div>
                  </td>
                  <td className="p-4 hidden md:table-cell text-slate-600">
                    <div className="font-bold text-slate-800 truncate" title={lead.courseName}>{lead.courseName}</div>
                    <div className="text-xs mt-1 text-slate-500 font-medium bg-slate-100 inline-block px-2 py-0.5 rounded-full">{lead.leadSource}</div>
                  </td>
                  <td className="p-4 hidden lg:table-cell text-slate-500 text-xs font-medium space-y-1.5">
                    <div className="flex items-center"><Calendar className="w-3.5 h-3.5 mr-1.5 text-blue-400"/> Due: {lead.dueDate}</div>
                    <div className="flex items-center"><Clock className="w-3.5 h-3.5 mr-1.5 text-amber-400"/> {lead.contactAttempts} Attempts</div>
                  </td>
                  <td className="p-4 text-right align-middle">
                    <div className="flex justify-end space-x-2 md:opacity-0 group-hover:opacity-100 transition-opacity">
                      <a href={`https://wa.me/${getCleanPhoneNumber(lead.phone)}`} onClick={e=>e.stopPropagation()} target="_blank" rel="noopener noreferrer" className="p-2 text-white bg-green-500 hover:bg-green-600 shadow-sm rounded-lg transition-transform hover:scale-105" title="WhatsApp Chat">
                        <svg viewBox="0 0 24 24" fill="currentColor" className="w-4 h-4">
                          <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51a12.8 12.8 0 0 0-.571-.012c-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 0 1-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 0 1-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 0 1 2.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0 0 12.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 0 0 5.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 0 0-3.48-8.413Z"/>
                        </svg>
                      </a>
                      <button onClick={(e) => { e.stopPropagation(); setDrawerLeadId(lead.id); }} className="p-2 text-blue-600 hover:bg-blue-100 hover:text-blue-800 bg-blue-50 shadow-sm rounded-lg transition-transform hover:scale-105" title="Edit/View">
                        <Edit2 className="w-4 h-4" />
                      </button>
                      <button onClick={(e) => { e.stopPropagation(); if(window.confirm('Delete this lead forever?')) deleteLead(lead.id);}} className="p-2 text-red-600 hover:bg-red-100 hover:text-red-800 bg-red-50 shadow-sm rounded-lg transition-transform hover:scale-105" title="Delete">
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
              </tr>
            ))}
          </tbody>
        </table>
        
        {hasMore && (
           <div className="p-6 text-center bg-slate-50 border-t border-slate-100">
             <button 
               onClick={() => setVisibleCount(prev => prev + PAGE_SIZE)} 
               className="bg-white border-2 border-slate-200 text-slate-700 font-bold px-6 py-2.5 rounded-full hover:bg-slate-50 hover:border-slate-300 transition-all flex items-center justify-center mx-auto shadow-sm"
             >
               <ArrowDown className="w-4 h-4 mr-2" /> Load More Leads
             </button>
           </div>
        )}
      </div>
      {drawerLeadId && <LeadDrawer leadId={drawerLeadId} onClose={() => setDrawerLeadId(null)} />}
    </div>
  );
}
