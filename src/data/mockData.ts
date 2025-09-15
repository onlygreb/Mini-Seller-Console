import type { Lead, Opportunity, LeadStatus, OpportunityStage, OpportunityComment } from '../types';

/**
 * Mock data generation utilities for development and testing
 * Provides realistic sample data for leads and opportunities
 */

const leadStatuses: LeadStatus[] = ['new', 'contacted', 'qualified', 'unqualified', 'nurturing'];
const sources = ['Website', 'Referral', 'Cold Call', 'Email Campaign', 'Social Media', 'Trade Show', 'Partner'];
const companies = [
  'TechCorp Inc.', 'Innovate Solutions', 'Global Dynamics', 'Future Systems', 'Digital Partners',
  'Cloud Ventures', 'Data Analytics Co.', 'Smart Solutions', 'NextGen Technologies', 'Cyber Security Ltd.',
  'AI Innovations', 'Blockchain Systems', 'Quantum Computing', 'IoT Solutions', 'Machine Learning Corp'
];

const names = [
  'John Smith', 'Sarah Johnson', 'Michael Brown', 'Emily Davis', 'David Wilson',
  'Lisa Anderson', 'Robert Taylor', 'Jennifer Thomas', 'Christopher Jackson', 'Amanda White',
  'Daniel Harris', 'Jessica Martin', 'Matthew Thompson', 'Ashley Garcia', 'James Martinez'
];
/**
 * Generates mock lead data with realistic attributes
 * @returns Array of 100 mock leads with random properties
 */
export const generateMockLeads = (): Lead[] => {
  return Array.from({ length: 100 }, (_, index) => {
    const createdAt = new Date();
    createdAt.setDate(createdAt.getDate() - Math.floor(Math.random() * 90));
    
    return {
      id: `lead-${index + 1}`,
      name: names[Math.floor(Math.random() * names.length)],
      company: companies[Math.floor(Math.random() * companies.length)],
      email: `lead${index + 1}@${companies[Math.floor(Math.random() * companies.length)].toLowerCase().replace(/\s+/g, '')}.com`,
      source: sources[Math.floor(Math.random() * sources.length)],
      score: Math.floor(Math.random() * 100) + 1,
      status: leadStatuses[Math.floor(Math.random() * leadStatuses.length)],
      createdAt,
      updatedAt: new Date(createdAt.getTime() + Math.random() * 86400000)
    };
  });
};

/**
 * Generates mock opportunity data with realistic pipeline stages
 * @returns Array of 25 mock opportunities with comments and stage progression
 */
export const generateMockOpportunities = (): Opportunity[] => {
  const stages: OpportunityStage[] = ['prospecting', 'qualification', 'proposal', 'negotiation', 'closed-won', 'closed-lost'];
  
  return Array.from({ length: 25 }, (_, index) => {
    const createdAt = new Date();
    createdAt.setDate(createdAt.getDate() - Math.floor(Math.random() * 60));
    
    const stage = stages[Math.floor(Math.random() * stages.length)];
    
    const comments: OpportunityComment[] = [];
    if (Math.random() > 0.3) {
      const commentCount = Math.floor(Math.random() * 3) + 1;
      for (let i = 0; i < commentCount; i++) {
        const commentDate = new Date(createdAt.getTime() + Math.random() * 86400000 * 7);
        comments.push({
          id: `comment-${index}-${i}`,
          text: `Sample comment ${i + 1} for opportunity ${index + 1}`,
          stage: i === commentCount - 1 ? stage : undefined,
          createdAt: commentDate,
          type: i === commentCount - 1 && stage.includes('closed') ? 'close' : 'stage_advancement'
        });
      }
    }
    
    return {
      id: `opp-${index + 1}`,
      name: `Opportunity ${index + 1}`,
      stage,
      amount: Math.floor(Math.random() * 500000) + 10000,
      accountName: companies[Math.floor(Math.random() * companies.length)],
      leadId: `lead-${Math.floor(Math.random() * 100) + 1}`,
      createdAt,
      updatedAt: new Date(createdAt.getTime() + Math.random() * 86400000),
      notes: Math.random() > 0.5 ? `Sample notes for opportunity ${index + 1}` : undefined,
      comments: comments.length > 0 ? comments : undefined
    };
  });
};

/**
 * Simulates API delay for realistic loading states
 * @param ms - Delay in milliseconds (default: 500ms)
 */
export const simulateApiDelay = (ms: number = 500): Promise<void> => {
  return new Promise(resolve => setTimeout(resolve, ms));
};

/**
 * Simulates occasional API failures for error handling testing
 * @returns true if API should fail (10% chance when enabled)
 */
export const simulateApiFailure = (): boolean => {
  const ENABLE_ERRORS = false;
  return ENABLE_ERRORS && Math.random() < 0.1;
};

// Mock API functions
export const fetchLeads = async (): Promise<Lead[]> => {
  await simulateApiDelay();
  
  if (simulateApiFailure()) {
    throw new Error('Failed to fetch leads');
  }
  
  return getStoredLeads();
};

// Storage keys
const OPPORTUNITIES_STORAGE_KEY = 'mini-seller-opportunities';
const LEADS_STORAGE_KEY = 'mini-seller-leads';

// Get stored opportunities or generate new ones
const getStoredOpportunities = (): Opportunity[] => {
  try {
    const stored = localStorage.getItem(OPPORTUNITIES_STORAGE_KEY);
    if (stored) {
      const parsed = JSON.parse(stored);
      // Convert date strings back to Date objects
      return parsed.map((opp: any) => ({
        ...opp,
        createdAt: new Date(opp.createdAt),
        updatedAt: new Date(opp.updatedAt),
        comments: opp.comments?.map((comment: any) => ({
          ...comment,
          createdAt: new Date(comment.createdAt)
        })) || []
      }));
    }
  } catch (error) {
    console.error('Error loading stored opportunities:', error);
  }
  return generateMockOpportunities();
};

// Save opportunities to localStorage
const saveOpportunities = (opportunities: Opportunity[]): void => {
  try {
    localStorage.setItem(OPPORTUNITIES_STORAGE_KEY, JSON.stringify(opportunities));
  } catch (error) {
    console.error('Error saving opportunities:', error);
  }
};

// Get stored leads or generate new ones
const getStoredLeads = (): Lead[] => {
  try {
    const stored = localStorage.getItem(LEADS_STORAGE_KEY);
    if (stored) {
      const parsed = JSON.parse(stored);
      // Convert date strings back to Date objects
      return parsed.map((lead: any) => ({
        ...lead,
        createdAt: new Date(lead.createdAt),
        updatedAt: new Date(lead.updatedAt)
      }));
    }
  } catch (error) {
    console.error('Error loading stored leads:', error);
  }
  return generateMockLeads();
};

// Save leads to localStorage
const saveLeads = (leads: Lead[]): void => {
  try {
    localStorage.setItem(LEADS_STORAGE_KEY, JSON.stringify(leads));
  } catch (error) {
    console.error('Error saving leads:', error);
  }
};

export const fetchOpportunities = async (): Promise<Opportunity[]> => {
  await simulateApiDelay();
  
  if (simulateApiFailure()) {
    throw new Error('Failed to fetch opportunities');
  }
  
  return getStoredOpportunities();
};

export const convertLeadToOpportunity = async (lead: Lead, opportunityData: Omit<Opportunity, 'id' | 'createdAt' | 'updatedAt'>): Promise<Opportunity> => {
  await simulateApiDelay(300);
  
  if (simulateApiFailure()) {
    throw new Error('Failed to convert lead');
  }
  
  const opportunity: Opportunity = {
    id: `opp-${Date.now()}`,
    name: opportunityData.name || `${lead.company} - ${lead.name}`,
    stage: opportunityData.stage || 'prospecting',
    amount: opportunityData.amount,
    accountName: opportunityData.accountName || lead.company,
    leadId: lead.id,
    createdAt: new Date(),
    updatedAt: new Date(),
    notes: opportunityData.notes || `Converted from lead: ${lead.name}`,
    comments: opportunityData.comments || []
  };
  
  // Save the new opportunity to storage
  const existingOpportunities = getStoredOpportunities();
  const updatedOpportunities = [...existingOpportunities, opportunity];
  saveOpportunities(updatedOpportunities);
  
  return opportunity;
};

export const updateOpportunity = async (opportunity: Opportunity): Promise<Opportunity> => {
  await simulateApiDelay(200);
  
  if (simulateApiFailure()) {
    throw new Error('Failed to update opportunity');
  }
  
  return {
    ...opportunity,
    updatedAt: new Date()
  };
};

export const updateLead = async (lead: Lead): Promise<Lead> => {
  await simulateApiDelay(200);
  
  if (simulateApiFailure()) {
    throw new Error('Failed to update lead');
  }
  
  const updatedLead = {
    ...lead,
    updatedAt: new Date()
  };
  
  const existingLeads = getStoredLeads();
  const updatedLeads = existingLeads.map(l => l.id === lead.id ? updatedLead : l);
  saveLeads(updatedLeads);
  
  return updatedLead;
};

// Export generated mock data
export const mockLeads = generateMockLeads();
export const mockOpportunities = generateMockOpportunities();
export const leads = mockLeads;
export const opportunities = mockOpportunities;