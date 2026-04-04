import React, { useContext, useState, useEffect } from 'react';
import { LeadContext } from '../context/LeadContext';
import { PlusCircle, Phone, Clock, Save, AlertTriangle } from 'lucide-react';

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
  const [isDuplicateStrict, setIsDuplicateStrict] = useState(false);

  const cleanPhone = (p) => p.replace(/\D/g, '');

  const handlePhoneChange = (e) => {
    const rawPhone = e.target.value;
    setFormData({ ...formData, phone: rawPhone });
    
    // Auto-search for existing lead strictly
    const numericInput = cleanPhone(rawPhone);
    if (numericInput.length >= 6) {
      const existing = leads.find(l => cleanPhone(l.phone) === numericInput);
      if (existing) {
        setIsDuplicateStrict(true);
        setExistingLeadMessage(`CRITICAL: Lead already exists as ${existing.firstName} ${existing.lastName} (${existing.status}). Duplicate entry is locked.`);
      } else {
        // partial checks
        const partial = leads.find(l => l.phone.includes(rawPhone));
        if (partial) {
            setIsDuplicateStrict(false);
            setExistingLeadMessage(`Notice: Found similar partial match: ${partial.firstName} ${partial.lastName}`);
        } else {
            setIsDuplicateStrict(false);
            setExistingLeadMessage(null);
        }
      }
    } else {
      setIsDuplicateStrict(false);
      setExistingLeadMessage(null);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (isDuplicateStrict) {
      return alert("Duplicate phone numbers are not allowed in the CRM. Update the existing lead instead.");
    }
    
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
  };

  return (
    <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100 max-w-2xl mx-auto pb-20">
      <h2 className="text-2xl font-bold text-slate-800 mb-6 flex items-center">
        <PlusCircle className="mr-2 text-blue-600" /> Quick Entry
      </h2>
      
      {existingLeadMessage && (
        <div className={`mb-4 p-4 rounded-xl text-sm border flex items-start shadow-sm ${isDuplicateStrict ? 'bg-red-50 text-red-800 border-red-200 font-bold' : 'bg-amber-50 text-amber-800 border-amber-200'}`}>
          {isDuplicateStrict ? <AlertTriangle className="w-5 h-5 mr-3 shrink-0" /> : <Clock className="w-5 h-5 mr-3 shrink-0" />} 
          <div>{existingLeadMessage}</div>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        {/* ... form inputs remain mostly similar ... */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Phone *</label>
            <div className="relative">
              <span className="absolute left-3 top-2.5 text-slate-400"><Phone className="w-5 h-5" /></span>
              <input type="tel" required value={formData.phone} onChange={handlePhoneChange} className={`pl-10 w-full p-2.5 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-colors ${isDuplicateStrict ? 'border-red-400 bg-red-50 text-red-900' : 'border-slate-300'}`} placeholder="+91 XXXXX XXXXX" />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">First Name *</label>
              <input type="text" required value={formData.firstName} onChange={(e) => setFormData({...formData, firstName: e.target.value})} className="w-full p-2.5 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none" placeholder="First Name" />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Last Name</label>
              <input type="text" value={formData.lastName} onChange={(e) => setFormData({...formData, lastName: e.target.value})} className="w-full p-2.5 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none" placeholder="Last Name" />
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
             <label className="block text-sm font-medium text-slate-700 mb-1">Course Name</label>
             <input 
               list="course-options"
               value={formData.courseName} 
               onChange={e => setFormData({...formData, courseName: e.target.value})} 
               className="w-full p-2.5 border border-slate-300 rounded-lg outline-none focus:ring-2 focus:ring-blue-500"
               placeholder="Type or select a course..."
             />
             <datalist id="course-options">
               {courseOptions.map(c => <option key={c} value={c} />)}
             </datalist>
          </div>
          <div>
             <label className="block text-sm font-medium text-slate-700 mb-1">Lead Source</label>
             <select value={formData.leadSource} onChange={e => setFormData({...formData, leadSource: e.target.value})} className="w-full p-2.5 border border-slate-300 rounded-lg outline-none focus:ring-2 focus:ring-blue-500">
               {sources.map(s => <option key={s} value={s}>{s}</option>)}
             </select>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Status</label>
            <select value={formData.status} onChange={e => setFormData({...formData, status: e.target.value})} className="w-full p-2.5 border border-slate-300 rounded-lg outline-none focus:ring-2 focus:ring-blue-500">
               {statusOptions.map(s => <option key={s} value={s}>{s}</option>)}
             </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Format</label>
            <select value={formData.format} onChange={e => setFormData({...formData, format: e.target.value})} className="w-full p-2.5 border border-slate-300 rounded-lg outline-none focus:ring-2 focus:ring-blue-500">
               <option value="Online">Online</option>
               <option value="Offline">Offline</option>
             </select>
          </div>
          <div className="flex items-center space-x-3 pt-6 w-full bg-slate-50 p-2.5 rounded-lg border border-slate-100 mt-0">
            <input type="checkbox" id="dm_lead" checked={formData.dmLead} onChange={e => setFormData({...formData, dmLead: e.target.checked})} className="w-5 h-5 text-blue-600 rounded bg-white" />
            <label htmlFor="dm_lead" className="text-sm font-bold text-slate-700 cursor-pointer">DM Lead?</label>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
             <label className="block text-sm font-medium text-slate-700 mb-1">Due Date</label>
             <input type="date" value={formData.dueDate} onChange={e => setFormData({...formData, dueDate: e.target.value})} className="w-full p-2.5 border border-slate-300 rounded-lg outline-none focus:ring-2 focus:ring-blue-500 bg-white" />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Contact Attempts</label>
             <input type="number" min="1" value={formData.contactAttempts} onChange={e => setFormData({...formData, contactAttempts: parseInt(e.target.value)})} className="w-full p-2.5 border border-slate-300 rounded-lg outline-none focus:ring-2 focus:ring-blue-500" />
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">Remarks</label>
          <textarea rows="3" value={formData.remarks} onChange={e => setFormData({...formData, remarks: e.target.value})} className="w-full p-2.5 border border-slate-300 rounded-lg outline-none focus:ring-2 focus:ring-blue-500 resize-none" placeholder="Add custom notes here..."></textarea>
        </div>

        <button disabled={isDuplicateStrict} type="submit" className={`w-full font-bold py-4 rounded-xl shadow-md transition-all flex justify-center items-center text-lg ${isDuplicateStrict ? 'bg-slate-300 text-slate-500 cursor-not-allowed' : 'bg-blue-600 hover:bg-blue-700 text-white'}`}>
          <Save className="w-6 h-6 mr-3" /> {isDuplicateStrict ? 'Duplicate Phone - Locked' : 'Save Lead & Upload'}
        </button>
      </form>
    </div>
  );
}
