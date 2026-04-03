import React, { createContext, useContext, useState, useEffect } from 'react';
import { calculateLeadScore } from '../lib/utils';

export const LeadContext = createContext();

// Default Data
const initialSources = ["DM", "Generated", "Old Shelve", "Others"];
const statusOptions = ["Follow-up", "Demo", "Interested", "Not Interested", "Dead", "RNRW"];
const courseOptions = [
  "Web Development Bootcamp",
  "Data Science Masterclass",
  "UI/UX Design Course",
  "Digital Marketing Pro",
  "Python for Beginners"
];

const initialTemplates = [
  { id: '1', name: 'Demo Follow-up', content: 'Hi {firstName}, thanks for attending the demo for {courseName}! Do you have any questions?' },
  { id: '2', name: 'Intro', content: 'Hello {firstName}! I saw you were interested in our {courseName}. Here is a quick link to check it out!' }
];

export const LeadProvider = ({ children }) => {
  const [leads, setLeads] = useState(() => {
    const saved = localStorage.getItem('leadsync_leads');
    // Compute score for existing leads just in case they don't have it
    if (saved) {
      const parsed = JSON.parse(saved);
      return parsed.map(l => ({ ...l, score: calculateLeadScore(l) }));
    }
    return [];
  });
  
  const [sources, setSources] = useState(() => {
    const saved = localStorage.getItem('leadsync_sources');
    return saved ? JSON.parse(saved) : initialSources;
  });

  const [templates, setTemplates] = useState(() => {
    const saved = localStorage.getItem('leadsync_templates');
    return saved ? JSON.parse(saved) : initialTemplates;
  });

  // Persist states
  useEffect(() => { localStorage.setItem('leadsync_leads', JSON.stringify(leads)); }, [leads]);
  useEffect(() => { localStorage.setItem('leadsync_sources', JSON.stringify(sources)); }, [sources]);
  useEffect(() => { localStorage.setItem('leadsync_templates', JSON.stringify(templates)); }, [templates]);

  const addLead = (leadData) => {
    const newLead = {
      ...leadData,
      id: `lead_${Date.now()}`,
      interactions: [],
      score: calculateLeadScore(leadData),
      createdAt: new Date().toISOString()
    };
    setLeads(prev => [...prev, newLead]);
  };

  const updateLead = (id, updatedData) => {
    setLeads(prev => prev.map(lead => {
      if (lead.id === id) {
        const updatedLead = { ...lead, ...updatedData, updatedAt: new Date().toISOString() };
        updatedLead.score = calculateLeadScore(updatedLead);
        return updatedLead;
      }
      return lead;
    }));
  };
  
  const deleteLead = (id) => {
    setLeads(prev => prev.filter(lead => lead.id !== id));
  };

  const addInteraction = (leadId, type, note) => {
    setLeads(prev => prev.map(lead => {
      if (lead.id === leadId) {
        const interactions = lead.interactions || [];
        return {
          ...lead,
          interactions: [...interactions, {
            id: `int_${Date.now()}`,
            type, // 'whatsapp', 'call', 'email', 'note'
            note,
            timestamp: new Date().toISOString()
          }],
          // Also automatically update lastContactDate
          lastContactDate: new Date().toISOString().split('T')[0]
        };
      }
      return lead;
    }));
  };

  const addSource = (source) => {
    if (!sources.includes(source)) {
      setSources(prev => [...prev, source]);
    }
  };

  const addTemplate = (template) => {
    setTemplates(prev => [...prev, { ...template, id: `tpl_${Date.now()}` }]);
  };
  
  const deleteTemplate = (id) => {
    setTemplates(prev => prev.filter(t => t.id !== id));
  };

  const calculatePriority = (status) => {
    if (['Demo', 'Interested'].includes(status)) return 'Hot';
    if (['Follow-up'].includes(status)) return 'Warm';
    return 'Cold';
  };

  return (
    <LeadContext.Provider value={{ 
      leads, sources, templates, statusOptions, courseOptions, 
      addLead, updateLead, deleteLead, addSource, calculatePriority,
      addInteraction, addTemplate, deleteTemplate
    }}>
      {children}
    </LeadContext.Provider>
  );
};
