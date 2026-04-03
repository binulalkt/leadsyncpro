import { clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs) {
  return twMerge(clsx(inputs));
}

// ------------------------------------
// CRM Calculations
// ------------------------------------

export function calculateLeadScore(lead) {
  let score = 0;

  // Base points on status
  switch (lead.status) {
    case 'Interested':
      score += 40;
      break;
    case 'Demo':
      score += 30;
      break;
    case 'Follow-up':
      score += 15;
      break;
    case 'Not Interested':
    case 'Dead':
    case 'RNRW':
      score += 0;
      break;
    default:
      break;
  }

  // Source bonuses
  if (lead.leadSource === 'DM') {
    score += 10;
  }

  // Contact attempts deduction 
  // e.g. After 1 attempt, deduct 2 points per subsequent attempt
  if (lead.contactAttempts > 1) {
    score -= (lead.contactAttempts - 1) * 2;
  }
  
  // High intent bonus (if due date is very close and still active)
  score = Math.max(0, Math.min(100, score)); // clamp between 0 and 100

  return score;
}

export const getPriorityColor = (priority) => {
  switch(priority) {
    case 'Hot': return 'bg-red-100 text-red-800 border-red-200';
    case 'Warm': return 'bg-amber-100 text-amber-800 border-amber-200';
    case 'Cold': return 'bg-blue-100 text-blue-800 border-blue-200';
    default: return 'bg-slate-100 text-slate-800 border-slate-200';
  }
};

export const getStatusColor = (status) => {
  switch(status) {
    case 'Demo':
    case 'Interested': return 'bg-green-100 text-green-800';
    case 'Follow-up': return 'bg-blue-100 text-blue-800';
    case 'Not Interested':
    case 'Dead':
    case 'RNRW': return 'bg-gray-100 text-gray-800';
    default: return 'bg-gray-100 text-gray-800';
  }
};

export function getCleanPhoneNumber(phone) {
  if (!phone) return '';
  return phone.replace(/\D/g, '');
}
