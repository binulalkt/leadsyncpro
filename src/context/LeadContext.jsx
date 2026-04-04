import React, { createContext, useState, useEffect, useContext } from 'react';
import { calculateLeadScore } from '../lib/utils';
import { AuthContext } from './AuthContext';
import { db } from '../lib/firebase';
import { collection, doc, setDoc, deleteDoc, onSnapshot } from 'firebase/firestore';

export const LeadContext = createContext();

const initialSources = ["DM", "Generated", "Old Shelve", "Others"];
const statusOptions = ["Follow-up", "Demo", "Interested", "Not Interested", "Dead", "RNRW"];
const courseOptions = [
  "Digital marketing",
  "Ethical hacking",
  "Hospital Management",
  "Graphic design & video editing",
  "Python and Django",
  "Stock markets",
  "Data science & A.I",
  "Excell, Tally & GST",
  "Autocad, 3ds max, Revit",
  "Autocad, Catia, Solidworks",
  "ECAD, MEP, HVAC",
  "Medical Coding",
  "Mobile Mechanism",
  "UI & UX Design",
  "PHP Fullstack Developer",
  "Android Game Development",
  "Flutter",
  "Relationship Management",
  "Store Management",
  "Corporate Office Associate",
  "AC Repair Engineering",
  "Beautician Course",
  "Android development",
  "Motion Graphics",
  "PSC Coaching",
  "RRB Coaching",
  "SSC Coaching",
  "Travel and Tourism",
  "Tally prime, SAP & QuickBooks",
  "Logistics",
  "HR Specialist",
  "TCS & Infosys Entrance Coaching",
  "IBPS",
  "Spoken English",
  "German (A1,A2,B1,B2,C1,C2)"
];

const initialTemplates = [
  { id: '1', name: 'Demo Follow-up', content: 'Hi {firstName}, thanks for attending the demo for {courseName}! Do you have any questions?' },
  { id: '2', name: 'Intro', content: 'Hello {firstName}! I saw you were interested in our {courseName}. Here is a quick link to check it out!' }
];

export const LeadProvider = ({ children }) => {
  const { currentUser } = useContext(AuthContext);
  const [leads, setLeads] = useState([]);
  const [sources, setSources] = useState(initialSources);
  const [templates, setTemplates] = useState(initialTemplates);

  useEffect(() => {
    if (!currentUser) {
      setLeads([]);
      return;
    }
    
    // Subscribe to leads in Firestore under the active user's document
    const leadsRef = collection(db, 'users', currentUser.uid, 'leads');
    const unsubscribe = onSnapshot(leadsRef, (snapshot) => {
      const data = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      // ensure backward compatibility with scores
      setLeads(data.map(l => ({ ...l, score: calculateLeadScore(l) })));
    }, (error) => {
      console.error("Firestore Error:", error);
    });

    return () => unsubscribe();
  }, [currentUser]);

  // Load remaining local variables (we leave these in LocalStorage for simplicity unless user wants templates synced too)
  useEffect(() => {
    const s = localStorage.getItem('ls_sources');
    const t = localStorage.getItem('ls_templates');
    if (s) setSources(JSON.parse(s));
    if (t) setTemplates(JSON.parse(t));
  }, []);

  useEffect(() => { localStorage.setItem('ls_sources', JSON.stringify(sources)); }, [sources]);
  useEffect(() => { localStorage.setItem('ls_templates', JSON.stringify(templates)); }, [templates]);

  const addLead = async (leadData) => {
    if (!currentUser) return;
    const newId = `lead_${Date.now()}`;
    const newLead = {
      ...leadData,
      interactions: [],
      score: calculateLeadScore(leadData),
      createdAt: new Date().toISOString()
    };
    
    await setDoc(doc(db, 'users', currentUser.uid, 'leads', newId), newLead);
  };

  const updateLead = async (id, updatedData) => {
    if (!currentUser) return;
    const existing = leads.find(l => l.id === id);
    if (!existing) return;

    const merged = { ...existing, ...updatedData, updatedAt: new Date().toISOString() };
    merged.score = calculateLeadScore(merged);
    
    await setDoc(doc(db, 'users', currentUser.uid, 'leads', id), merged);
  };
  
  const deleteLead = async (id) => {
    if (!currentUser) return;
    await deleteDoc(doc(db, 'users', currentUser.uid, 'leads', id));
  };

  const addInteraction = async (leadId, type, note) => {
    if (!currentUser) return;
    const existing = leads.find(l => l.id === leadId);
    if (!existing) return;

    const interactions = existing.interactions || [];
    const merged = {
      ...existing,
      interactions: [...interactions, {
        id: `int_${Date.now()}`,
        type, 
        note,
        timestamp: new Date().toISOString()
      }],
      lastContactDate: new Date().toISOString().split('T')[0]
    };
    
    await setDoc(doc(db, 'users', currentUser.uid, 'leads', leadId), merged);
  };

  const addSource = (source) => { if (!sources.includes(source)) setSources(prev => [...prev, source]); };
  const addTemplate = (template) => { setTemplates(prev => [...prev, { ...template, id: `tpl_${Date.now()}` }]); };
  const deleteTemplate = (id) => { setTemplates(prev => prev.filter(t => t.id !== id)); };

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
