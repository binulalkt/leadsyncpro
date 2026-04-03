import React, { useContext, useState } from 'react';
import { LeadContext } from '../context/LeadContext';
import { getPriorityColor, getStatusColor } from '../lib/utils';
import { Calendar, Phone, MessageCircle } from 'lucide-react';
import LeadDrawer from './LeadDrawer';

export default function KanbanBoard() {
  const { leads, statusOptions, updateLead } = useContext(LeadContext);
  const [selectedLeadId, setSelectedLeadId] = useState(null);

  const onDragStart = (e, leadId) => {
    e.dataTransfer.setData("leadId", leadId);
  };

  const onDragOver = (e) => {
    e.preventDefault(); // allow drop
  };

  const onDrop = (e, status) => {
    const leadId = e.dataTransfer.getData("leadId");
    if (leadId) {
      updateLead(leadId, { status });
    }
  };

  return (
    <div className="h-full flex flex-col">
      <h2 className="text-2xl font-bold text-slate-800 mb-6">Kanban Pipeline</h2>
      
      <div className="flex-1 flex overflow-x-auto space-x-4 pb-4">
        {statusOptions.map(status => {
          const columnLeads = leads.filter(l => l.status === status);
          
          return (
            <div 
              key={status}
              className="flex-shrink-0 w-80 bg-slate-100/50 border border-slate-200 rounded-xl flex flex-col max-h-full"
              onDragOver={onDragOver}
              onDrop={(e) => onDrop(e, status)}
            >
              <div className="p-3 border-b border-slate-200 bg-slate-50/80 rounded-t-xl flex justify-between items-center font-bold text-slate-700">
                <span>{status}</span>
                <span className="bg-slate-200 text-slate-600 px-2 py-0.5 rounded-full text-xs">{columnLeads.length}</span>
              </div>
              
              <div className="p-3 flex-1 overflow-y-auto space-y-3">
                {columnLeads.map(lead => (
                  <div 
                    key={lead.id}
                    draggable
                    onDragStart={(e) => onDragStart(e, lead.id)}
                    onClick={() => setSelectedLeadId(lead.id)}
                    className="bg-white p-4 rounded-xl shadow-sm border border-slate-100 cursor-grab active:cursor-grabbing hover:shadow-md transition-shadow group relative"
                  >
                    <div className="flex justify-between items-start mb-2">
                       <span className={`px-2 py-0.5 rounded text-[10px] font-bold border uppercase tracking-wide ${getPriorityColor(lead.priority)}`}>
                         Score: {lead.score}
                       </span>
                    </div>
                    <div className="font-bold text-slate-800 truncate">{lead.firstName} {lead.lastName}</div>
                    <div className="text-xs text-slate-500 mt-1 truncate">{lead.courseName}</div>
                    
                    <div className="mt-4 pt-3 border-t border-slate-50 flex items-center justify-between text-slate-400 text-xs">
                       <div className="flex items-center"><Calendar className="w-3 h-3 mr-1"/> {new Date(lead.dueDate).toLocaleDateString(undefined, {month:'short', day:'numeric'})}</div>
                       <div className="flex items-center space-x-2">
                          {lead.contactAttempts > 1 && <span className="bg-slate-100 px-1.5 py-0.5 rounded text-[10px]">{lead.contactAttempts} tries</span>}
                       </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          );
        })}
      </div>

      {selectedLeadId && <LeadDrawer leadId={selectedLeadId} onClose={() => setSelectedLeadId(null)} />}
    </div>
  );
}
