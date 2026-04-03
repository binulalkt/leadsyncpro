import React, { useContext, useState } from 'react';
import { X, Phone, User, Calendar, MessageCircle, Save, Clock, Menu } from 'lucide-react';
import { LeadContext } from '../context/LeadContext';
import { getCleanPhoneNumber } from '../lib/utils';

export default function LeadDrawer({ leadId, onClose }) {
  const { leads, updateLead, addInteraction, templates } = useContext(LeadContext);
  const lead = leads.find(l => l.id === leadId);
  const [activeTab, setActiveTab] = useState('details'); // details, history
  const [newNote, setNewNote] = useState('');
  
  if (!lead) return null;

  const handleWhatsapp = (templateId) => {
    let message = '';
    if (templateId) {
      const template = templates.find(t => t.id === templateId);
      if (template) {
        message = template.content
          .replace(/{firstName}/g, lead.firstName)
          .replace(/{lastName}/g, lead.lastName || '')
          .replace(/{courseName}/g, lead.courseName);
      }
    }
    
    // Log interaction
    addInteraction(lead.id, 'whatsapp', `Sent WhatsApp${templateId ? ' template' : ''}`);
    
    const phone = getCleanPhoneNumber(lead.phone);
    const url = `https://wa.me/${phone}?text=${encodeURIComponent(message)}`;
    window.open(url, '_blank');
  };

  const saveNote = () => {
    if (!newNote.trim()) return;
    addInteraction(lead.id, 'note', newNote.trim());
    setNewNote('');
  };

  return (
    <>
      {/* Backdrop */}
      <div className="fixed inset-0 bg-slate-900/20 backdrop-blur-sm z-40" onClick={onClose} />
      
      {/* Drawer */}
      <div className="fixed top-0 right-0 h-full w-full max-w-md bg-white shadow-2xl z-50 flex flex-col transform transition-transform duration-300">
        <div className="flex justify-between items-center p-4 border-b border-slate-100 bg-slate-50">
          <div>
            <h2 className="text-xl font-bold text-slate-800">{lead.firstName} {lead.lastName}</h2>
            <div className="text-sm font-medium text-slate-500">Score: {lead.score} • {lead.status}</div>
          </div>
          <button onClick={onClose} className="p-2 text-slate-400 hover:bg-slate-200 rounded-full">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex border-b border-slate-100">
          <button onClick={() => setActiveTab('details')} className={`flex-1 py-3 text-sm font-medium ${activeTab === 'details' ? 'border-b-2 border-blue-600 text-blue-600' : 'text-slate-500 hover:bg-slate-50'}`}>
            Details
          </button>
          <button onClick={() => setActiveTab('history')} className={`flex-1 py-3 text-sm font-medium ${activeTab === 'history' ? 'border-b-2 border-blue-600 text-blue-600' : 'text-slate-500 hover:bg-slate-50'}`}>
            History & CRM
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-6 bg-white">
          {activeTab === 'details' && (
            <div className="space-y-6">
               <div>
                 <h3 className="text-sm font-bold text-slate-800 mb-2 uppercase tracking-wide">Quick Actions</h3>
                 <div className="flex space-x-2">
                    <button onClick={() => handleWhatsapp()} className="flex-1 bg-green-500 hover:bg-green-600 text-white p-2 rounded-lg flex items-center justify-center font-medium shadow-sm transition-colors text-sm">
                      <MessageCircle className="w-4 h-4 mr-2" /> WhatsApp
                    </button>
                    {templates.length > 0 && (
                      <div className="relative group">
                         <button className="h-full bg-slate-100 hover:bg-slate-200 text-slate-700 px-3 rounded-lg flex items-center justify-center transition-colors">
                           <Menu className="w-4 h-4" />
                         </button>
                         <div className="absolute right-0 mt-1 w-48 bg-white border border-slate-100 rounded-lg shadow-lg opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all z-10">
                           {templates.map(t => (
                             <button key={t.id} onClick={() => handleWhatsapp(t.id)} className="block w-full text-left px-4 py-2 text-sm text-slate-700 hover:bg-slate-50 border-b border-slate-50 last:border-0 truncate">
                               {t.name}
                             </button>
                           ))}
                         </div>
                      </div>
                    )}
                    <button onClick={() => { addInteraction(lead.id, 'call', 'Called lead'); window.open(`tel:${lead.phone}`, '_self'); }} className="flex-1 bg-blue-500 hover:bg-blue-600 text-white p-2 rounded-lg flex items-center justify-center font-medium shadow-sm transition-colors text-sm">
                      <Phone className="w-4 h-4 mr-2" /> Call
                    </button>
                 </div>
               </div>

               <div className="space-y-4">
                  <h3 className="text-sm font-bold text-slate-800 mb-2 uppercase tracking-wide">Contact Info</h3>
                  <div className="grid grid-cols-2 gap-4">
                     <div><span className="block text-xs text-slate-400 font-medium">Source</span> <span className="text-slate-800 font-medium">{lead.leadSource}</span></div>
                     <div><span className="block text-xs text-slate-400 font-medium">Course</span> <span className="text-slate-800 font-medium">{lead.courseName}</span></div>
                     <div><span className="block text-xs text-slate-400 font-medium">Phone</span> <span className="text-slate-800 font-medium">{lead.phone}</span></div>
                     <div><span className="block text-xs text-slate-400 font-medium">Format</span> <span className="text-slate-800 font-medium">{lead.format}</span></div>
                     <div><span className="block text-xs text-slate-400 font-medium">Due Date</span> <span className="text-slate-800 font-medium">{lead.dueDate}</span></div>
                     <div><span className="block text-xs text-slate-400 font-medium">Attempts</span> <span className="text-slate-800 font-medium">{lead.contactAttempts}</span></div>
                  </div>
               </div>
               
               <div>
                  <h3 className="text-sm font-bold text-slate-800 mb-2 uppercase tracking-wide">Initial Remarks</h3>
                  <div className="p-3 bg-slate-50 rounded-lg text-sm text-slate-700 border border-slate-100">
                    {lead.remarks || 'No initial remarks.'}
                  </div>
               </div>
            </div>
          )}

          {activeTab === 'history' && (
            <div className="space-y-6">
               <div>
                 <textarea 
                   rows="3" 
                   value={newNote}
                   onChange={e => setNewNote(e.target.value)}
                   placeholder="Add a fast note or log an action..."
                   className="w-full p-3 border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-blue-500 text-sm resize-none"
                 />
                 <button onClick={saveNote} className="mt-2 bg-slate-800 hover:bg-slate-900 text-white font-medium px-4 py-2 rounded-lg text-sm transition-colors flex items-center">
                   <Save className="w-4 h-4 mr-2" /> Log Note
                 </button>
               </div>

               <div className="space-y-4 relative before:absolute before:inset-0 before:ml-5 before:-translate-x-px md:before:mx-auto md:before:translate-x-0 before:h-full before:w-0.5 before:bg-gradient-to-b before:from-transparent before:via-slate-200 before:to-transparent">
                  {(!lead.interactions || lead.interactions.length === 0) && (
                    <div className="text-center text-sm text-slate-400 py-4">No interactions logged yet.</div>
                  )}
                  {[...(lead.interactions || [])].reverse().map(int => (
                    <div key={int.id} className="relative flex items-center justify-between md:justify-normal md:odd:flex-row-reverse group is-active">
                      <div className="flex items-center justify-center w-10 h-10 rounded-full border-4 border-white bg-slate-100 text-slate-500 shrink-0 z-10 shadow-sm">
                        {int.type === 'whatsapp' && <MessageCircle className="w-4 h-4 text-green-500" />}
                        {int.type === 'call' && <Phone className="w-4 h-4 text-blue-500" />}
                        {int.type === 'note' && <User className="w-4 h-4" />}
                      </div>
                      <div className="w-[calc(100%-4rem)] md:w-[calc(50%-2.5rem)] p-4 rounded-xl border border-slate-100 bg-white shadow-sm ml-4 md:ml-0">
                        <div className="flex items-center justify-between mb-1">
                          <span className="font-bold text-slate-800 text-sm capitalize">{int.type}</span>
                          <time className="text-xs font-medium text-slate-400 flex items-center"><Clock className="w-3 h-3 mr-1"/>{new Date(int.timestamp).toLocaleDateString()}</time>
                        </div>
                        <div className="text-sm text-slate-600">{int.note}</div>
                      </div>
                    </div>
                  ))}
               </div>
            </div>
          )}
        </div>
      </div>
    </>
  );
}
