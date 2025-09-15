/**
 * TypeScript type definitions for the Mini Seller Console application
 * Defines interfaces and types for leads, opportunities, and application state
 */

export interface Lead {
  id: string;
  name: string;
  company: string;
  email: string;
  source: string;
  score: number;
  status: LeadStatus;
  createdAt: Date;
  updatedAt: Date;
}

export type LeadStatus = 'new' | 'contacted' | 'qualified' | 'unqualified' | 'nurturing';

export interface Opportunity {
  id: string;
  name: string;
  stage: OpportunityStage;
  amount?: number;
  accountName: string;
  leadId: string;
  createdAt: Date;
  updatedAt: Date;
  notes?: string;
  comments?: OpportunityComment[];
}

export interface OpportunityComment {
  id: string;
  text: string;
  stage?: OpportunityStage;
  createdAt: Date;
  type: 'stage_advancement' | 'close' | 'edit' | 'note';
}

export type OpportunityStage = 'prospecting' | 'qualification' | 'proposal' | 'negotiation' | 'closed-won' | 'closed-lost';

export interface FilterState {
  status?: LeadStatus;
  source?: string;
  search?: string;
}

export interface SortState {
  field: keyof Lead;
  direction: 'asc' | 'desc';
}

export interface AppState {
  leads: Lead[];
  opportunities: Opportunity[];
  filterState: FilterState;
  sortState: SortState;
  isLoading: boolean;
  error?: string;
}

export type AppAction =
  | { type: 'SET_LEADS'; payload: Lead[] }
  | { type: 'SET_OPPORTUNITIES'; payload: Opportunity[] }
  | { type: 'ADD_OPPORTUNITY'; payload: Opportunity }
  | { type: 'UPDATE_OPPORTUNITY'; payload: Opportunity }
  | { type: 'UPDATE_LEAD'; payload: Lead }
  | { type: 'SET_FILTER'; payload: Partial<FilterState> }
  | { type: 'SET_SORT'; payload: SortState }
  | { type: 'SET_LOADING'; payload: boolean }
  | { type: 'SET_ERROR'; payload?: string };