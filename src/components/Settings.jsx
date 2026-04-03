import React, { useContext, useState } from 'react';
import { LeadContext } from '../context/LeadContext';
import { Download, Plus, Trash2, MessageCircle } from 'lucide-react';

export default function Settings() {
  const { sources, addSource, leads, templates, addTemplate, deleteTemplate } = useContext(LeadContext);
  const [newSource, setNewSource] = useState('');
  
  // Template Form
  const [templateName, setTemplateName] = useState('');
  const [templateContent, setTemplateContent] = useState('');

  const handleAddSource = (e) => {
    e.preventDefault();
    if(newSource.trim()) {
      addSource(newSource.trim());
      setNewSource('');
    }
  };

  const handleAddTemplate = (e) => {
    e.preventDefault();
    if(templateName.trim() && templateContent.trim()) {
      addTemplate({ name: templateName, content: templateContent });
      setTemplateName('');
      setTemplateContent('');
    }
  };

  const downloadCSV = () => {
    if(leads.length === 0) return alert('No leads to export');
    
    const headers = ['ID', 'Phone', 'First Name', 'Last Name', 'Course', 'Source', 'Status', 'Score', 'Format', 'Due Date', 'Attempts', 'Remarks'];
    const csvContent = [
      headers.join(','),
      ...leads.map(l => [
        l.id, `="${l.phone}"`, `"${l.firstName}"`, `"${l.lastName}"`, `"${l.courseName}"`, `"${l.leadSource}"`, 
        l.status, l.score, l.format, l.dueDate, l.contactAttempts, `"${(l.remarks||'').replace(/"/g, '""')}"`
      ].join(','))
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `leadsync_export_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6 pb-20">
      
      {/* Templates Setup */}
      <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100 flex flex-col md:flex-row gap-8">
         <div className="md:w-1/2">
            <h3 className="text-xl font-bold text-slate-800 mb-4 flex items-center">
              <MessageCircle className="mr-2 text-green-500" /> WhatsApp Templates
            </h3>
            <p className="text-slate-600 mb-4 text-sm">Create 1-click templates for quick responses. Available variables: <code className="bg-slate-100 px-1 rounded text-xs">{'{firstName}'}</code>, <code className="bg-slate-100 px-1 rounded text-xs">{'{lastName}'}</code>, <code className="bg-slate-100 px-1 rounded text-xs">{'{courseName}'}</code>.</p>
            
            <form onSubmit={handleAddTemplate} className="space-y-4">
              <div>
                <input required type="text" value={templateName} onChange={e=>setTemplateName(e.target.value)} placeholder="Template Name (e.g. Intro Follow-up)" className="w-full p-2 border border-slate-300 rounded-lg outline-none focus:ring-2 focus:ring-blue-500"/>
              </div>
              <div>
                <textarea required rows="4" value={templateContent} onChange={e=>setTemplateContent(e.target.value)} placeholder="Hi {firstName}, thanks for exploring {courseName}!" className="w-full p-2 border border-slate-300 rounded-lg outline-none focus:ring-2 focus:ring-blue-500 resize-none"/>
              </div>
              <button type="submit" className="w-full bg-slate-800 hover:bg-slate-900 text-white font-medium py-2 rounded-lg flex items-center justify-center transition-colors">
                <Plus className="w-4 h-4 mr-2" /> Save Template
              </button>
            </form>
         </div>
         <div className="md:w-1/2 border-t md:border-t-0 md:border-l border-slate-100 md:pl-8 pt-6 md:pt-0">
             <h4 className="font-bold text-slate-800 mb-4">Saved Templates</h4>
             <div className="space-y-3">
               {templates.length === 0 && <span className="text-slate-500 text-sm">No templates yet.</span>}
               {templates.map(t => (
                 <div key={t.id} className="p-3 border border-slate-200 rounded-lg relative group bg-slate-50">
                    <p className="font-bold text-sm text-slate-800 mb-1 pr-8">{t.name}</p>
                    <p className="text-xs text-slate-500 line-clamp-2">{t.content}</p>
                    <button onClick={()=>deleteTemplate(t.id)} className="absolute top-2 right-2 p-1.5 bg-white text-red-500 rounded-md border border-slate-200 opacity-0 group-hover:opacity-100 transition-opacity"><Trash2 className="w-3 h-3"/></button>
                 </div>
               ))}
             </div>
         </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100">
          <h3 className="text-xl font-bold text-slate-800 mb-4">Manage Lead Sources</h3>
          <ul className="mb-4 flex flex-wrap gap-2">
            {sources.map(s => (
              <li key={s} className="bg-slate-100 border border-slate-200 text-slate-800 px-3 py-1 rounded-full text-sm font-medium">
                {s}
              </li>
            ))}
          </ul>
          <form onSubmit={handleAddSource} className="flex space-x-2">
            <input 
              type="text" 
              value={newSource} 
              onChange={e=>setNewSource(e.target.value)} 
              placeholder="New custom source..."
              className="flex-1 p-2 border border-slate-300 rounded-lg outline-none focus:ring-2 focus:ring-blue-500"
            />
            <button type="submit" className="bg-slate-800 hover:bg-slate-900 text-white px-4 py-2 rounded-lg font-medium transition-colors">
              Add
            </button>
          </form>
        </div>

        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100 flex flex-col justify-between">
          <div>
            <h3 className="text-xl font-bold text-slate-800 mb-2 flex items-center">
              <Download className="mr-2 text-blue-600" /> Export Data
            </h3>
            <p className="text-slate-600 mb-4 text-sm">Export all your leads to a CSV file compatible with Google Sheets and Excel.</p>
          </div>
          <button onClick={downloadCSV} className="w-full bg-green-600 hover:bg-green-700 text-white font-medium py-3 rounded-lg shadow-sm transition-colors flex items-center justify-center">
            <Download className="w-5 h-5 mr-2" /> Export to CSV
          </button>
        </div>
      </div>
      
      <div className="bg-red-50 p-6 rounded-xl border border-red-100">
        <h3 className="text-xl font-bold text-red-800 mb-2">Danger Zone</h3>
        <p className="text-red-600 mb-4 text-sm">Clear all leads data. This cannot be undone.</p>
        <button 
          onClick={() => {
            if(window.confirm('Are you ABSOLUTELY sure you want to delete ALL leads?')) {
              localStorage.removeItem('leadsync_leads');
              window.location.reload();
            }
          }}
          className="bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors"
        >
          Reset All Data
        </button>
      </div>
    </div>
  );
}
