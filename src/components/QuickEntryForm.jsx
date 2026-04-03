import React, { useContext, useState } from 'react';
import { LeadContext } from '../context/LeadContext';
import { PlusCircle, Phone, Clock, Save } from 'lucide-react';

export default function QuickEntryForm({ onSuccess }) {
  const { addLead, sources, courseOptions, statusOptions, leads } = useContext(LeadContext);
  const [formData, setFormData] = useState({
    phone: '',
    firstName: '',
    lastName: '',
    courseName: courseOptions[0],
    leadSource: sources[0],
    status: statusOptions[0],
    format: 'Online',
    dmLead: false,
    dueDate: new Date().toISOString().split('T')[0],
    contactAttempts: 1,
    remarks: ''
  });
  const [existingLeadMessage, setExistingLeadMessage] = useState(null);

  const handlePhoneChange = (e) => {
    const phone = e.target.value;
    setFormData({ ...formData, phone });
    
    // Auto-search for existing lead
    if (phone.length > 5) {
      const existing = leads.find(l => l.phone.includes(phone));
      if (existing) {
        setExistingLeadMessage(`Found existing lead: ${existing.firstName} ${existing.lastName} (${existing.status})`);
      } else {
        setExistingLeadMessage(null);
      }
    } else {
      setExistingLeadMessage(null);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    addLead({
      ...formData,
      firstContactDate: new Date().toISOString().split('T')[0],
      lastContactDate: new Date().toISOString().split('T')[0],
    });
    
    // Reset form
    setFormData({
      phone: '',
      firstName: '',
      lastName: '',
      courseName: courseOptions[0],
      leadSource: sources[0],
      status: statusOptions[0],
      format: 'Online',
      dmLead: false,
      dueDate: new Date().toISOString().split('T')[0],
      contactAttempts: 1,
      remarks: ''
    });
    setExistingLeadMessage(null);
    if(onSuccess) onSuccess();
    alert('Lead saved successfully!');
  };

  return (
    <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100 max-w-2xl mx-auto pb-20">
      <h2 className="text-2xl font-bold text-slate-800 mb-6 flex items-center">
        <PlusCircle className="mr-2 text-blue-600" /> Quick Entry
      </h2>
      
      {existingLeadMessage && (
        <div className="mb-4 p-3 bg-amber-50 text-amber-800 rounded-lg text-sm border border-amber-200 flex items-center">
          <Clock className="w-4 h-4 mr-2" /> {existingLeadMessage}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Phone *</label>
            <div className="relative">
              <span className="absolute left-3 top-2.5 text-slate-400"><Phone className="w-5 h-5" /></span>
              <input type="tel" required value={formData.phone} onChange={handlePhoneChange} className="pl-10 w-full p-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none" placeholder="+91 XXXXX XXXXX" />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">First Name *</label>
              <input type="text" required value={formData.firstName} onChange={(e) => setFormData({...formData, firstName: e.target.value})} className="w-full p-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none" placeholder="First Name" />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Last Name</label>
              <input type="text" value={formData.lastName} onChange={(e) => setFormData({...formData, lastName: e.target.value})} className="w-full p-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none" placeholder="Last Name" />
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
             <label className="block text-sm font-medium text-slate-700 mb-1">Course Name</label>
             <select value={formData.courseName} onChange={e => setFormData({...formData, courseName: e.target.value})} className="w-full p-2 border border-slate-300 rounded-lg outline-none focus:ring-2 focus:ring-blue-500">
               {courseOptions.map(c => <option key={c} value={c}>{c}</option>)}
             </select>
          </div>
          <div>
             <label className="block text-sm font-medium text-slate-700 mb-1">Lead Source</label>
             <select value={formData.leadSource} onChange={e => setFormData({...formData, leadSource: e.target.value})} className="w-full p-2 border border-slate-300 rounded-lg outline-none focus:ring-2 focus:ring-blue-500">
               {sources.map(s => <option key={s} value={s}>{s}</option>)}
             </select>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Status</label>
            <select value={formData.status} onChange={e => setFormData({...formData, status: e.target.value})} className="w-full p-2 border border-slate-300 rounded-lg outline-none focus:ring-2 focus:ring-blue-500">
               {statusOptions.map(s => <option key={s} value={s}>{s}</option>)}
             </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Format</label>
            <select value={formData.format} onChange={e => setFormData({...formData, format: e.target.value})} className="w-full p-2 border border-slate-300 rounded-lg outline-none focus:ring-2 focus:ring-blue-500">
               <option value="Online">Online</option>
               <option value="Offline">Offline</option>
             </select>
          </div>
          <div className="flex items-center space-x-3 pt-6 w-full">
            <input type="checkbox" id="dm_lead" checked={formData.dmLead} onChange={e => setFormData({...formData, dmLead: e.target.checked})} className="w-4 h-4 text-blue-600 rounded" />
            <label htmlFor="dm_lead" className="text-sm font-medium text-slate-700 cursor-pointer">DM Lead?</label>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
             <label className="block text-sm font-medium text-slate-700 mb-1">Due Date</label>
             <input type="date" value={formData.dueDate} onChange={e => setFormData({...formData, dueDate: e.target.value})} className="w-full p-2 border border-slate-300 rounded-lg outline-none focus:ring-2 focus:ring-blue-500" />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Contact Attempts</label>
             <input type="number" min="1" value={formData.contactAttempts} onChange={e => setFormData({...formData, contactAttempts: parseInt(e.target.value)})} className="w-full p-2 border border-slate-300 rounded-lg outline-none focus:ring-2 focus:ring-blue-500" />
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">Remarks</label>
          <textarea rows="3" value={formData.remarks} onChange={e => setFormData({...formData, remarks: e.target.value})} className="w-full p-2 border border-slate-300 rounded-lg outline-none focus:ring-2 focus:ring-blue-500" placeholder="Add notes here..."></textarea>
        </div>

        <button type="submit" className="w-full bg-blue-600 hover:bg-blue-700 text-white font-medium py-3 rounded-xl shadow-md transition-colors flex justify-center items-center">
          <Save className="w-5 h-5 mr-2" /> Save Lead
        </button>
      </form>
    </div>
  );
}
