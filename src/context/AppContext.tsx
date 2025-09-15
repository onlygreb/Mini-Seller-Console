import React, { createContext, useContext, useReducer, useEffect } from 'react';
import type { Lead, Opportunity, AppState } from '../types';
import { mockLeads, simulateApiDelay, simulateApiFailure } from '../data/mockData';
import { useLocalStorage } from '../hooks/useLocalStorage';

/**
 * Application context for managing global state
 * Provides centralized state management for leads, opportunities, and API operations
 */

interface AppContextType {
  state: AppState;
  dispatch: React.Dispatch<AppAction>;
  createLead: (leadData: Omit<Lead, 'id'>) => Promise<void>;
  updateLead: (leadId: string, updates: Partial<Lead>) => Promise<void>;
  createOpportunity: (opportunityData: Omit<Opportunity, 'id'>, leadId: string) => Promise<void>;
  updateOpportunity: (opportunityId: string, updates: Partial<Opportunity>) => Promise<void>;
  loadLeads: () => Promise<void>;
}

type AppAction =
  | { type: 'SET_LOADING'; payload: boolean }
  | { type: 'SET_ERROR'; payload: string | null }
  | { type: 'SET_LEADS'; payload: Lead[] }
  | { type: 'SET_OPPORTUNITIES'; payload: Opportunity[] }
  | { type: 'ADD_LEAD'; payload: Lead }
  | { type: 'UPDATE_LEAD'; payload: { id: string; updates: Partial<Lead> } }
  | { type: 'ADD_OPPORTUNITY'; payload: Opportunity }
  | { type: 'UPDATE_OPPORTUNITY'; payload: { id: string; updates: Partial<Opportunity> } };

const initialState: AppState = {
  leads: [],
  opportunities: [],
  filterState: {},
  sortState: { field: 'score', direction: 'desc' },
  isLoading: true,
  error: undefined
};

const appReducer = (state: AppState, action: AppAction): AppState => {
  switch (action.type) {
    case 'SET_LOADING':
      return { ...state, isLoading: action.payload };
    case 'SET_ERROR':
      return { ...state, error: action.payload || undefined, isLoading: false };
    case 'SET_LEADS':
      return { ...state, leads: action.payload, isLoading: false, error: undefined };
    case 'SET_OPPORTUNITIES':
      return { ...state, opportunities: action.payload };
    case 'ADD_LEAD':
      return { ...state, leads: [action.payload, ...state.leads] };
    case 'UPDATE_LEAD':
      return {
        ...state,
        leads: state.leads.map(lead =>
          lead.id === action.payload.id ? { ...lead, ...action.payload.updates } : lead
        )
      };
    case 'ADD_OPPORTUNITY':
      return { ...state, opportunities: [...state.opportunities, action.payload] };
    case 'UPDATE_OPPORTUNITY':
      return {
        ...state,
        opportunities: state.opportunities.map(opp =>
          opp.id === action.payload.id ? { ...opp, ...action.payload.updates } : opp
        )
      };
    default:
      return state;
  }
};

const AppContext = createContext<AppContextType | undefined>(undefined);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [state, dispatch] = useReducer(appReducer, initialState);
  const [storedOpportunities, setStoredOpportunities] = useLocalStorage<Opportunity[]>('opportunities', []);

  // Load initial data
  useEffect(() => {
    dispatch({ type: 'SET_OPPORTUNITIES', payload: storedOpportunities });
    loadLeads();
  }, [storedOpportunities]);

  const loadLeads = async () => {
    dispatch({ type: 'SET_LOADING', payload: true });
    
    try {
      await simulateApiDelay(800);
      
      if (simulateApiFailure()) {
        throw new Error('Failed to load leads. Please try again.');
      }
      
      dispatch({ type: 'SET_LEADS', payload: mockLeads });
    } catch (err) {
      dispatch({ type: 'SET_ERROR', payload: err instanceof Error ? err.message : 'An unexpected error occurred' });
    }
  };

  const createLead = async (leadData: Omit<Lead, 'id'>) => {
    await simulateApiDelay(500);
    
    if (simulateApiFailure()) {
      throw new Error('Failed to create lead. Please try again.');
    }

    const newLead: Lead = {
      ...leadData,
      id: `lead_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`
    };

    dispatch({ type: 'ADD_LEAD', payload: newLead });
  };

  const updateLead = async (leadId: string, updates: Partial<Lead>) => {
    dispatch({ type: 'UPDATE_LEAD', payload: { id: leadId, updates } });

    await simulateApiDelay(300);
    
    if (simulateApiFailure()) {
      // Rollback optimistic update
      dispatch({ type: 'UPDATE_LEAD', payload: { id: leadId, updates } });
      throw new Error('Failed to update lead. Please try again.');
    }
  };

  const createOpportunity = async (opportunityData: Omit<Opportunity, 'id'>, leadId: string) => {
    await simulateApiDelay(500);
    
    if (simulateApiFailure()) {
      throw new Error('Failed to create opportunity. Please try again.');
    }

    const newOpportunity: Opportunity = {
      ...opportunityData,
      id: `opp_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      leadId
    };

    dispatch({ type: 'ADD_OPPORTUNITY', payload: newOpportunity });
    setStoredOpportunities(prev => [...prev, newOpportunity]);
  };

  const updateOpportunity = async (opportunityId: string, updates: Partial<Opportunity>) => {
    dispatch({ type: 'UPDATE_OPPORTUNITY', payload: { id: opportunityId, updates } });

    await simulateApiDelay(300);
    
    if (simulateApiFailure()) {
      // Rollback optimistic update
      dispatch({ type: 'UPDATE_OPPORTUNITY', payload: { id: opportunityId, updates } });
      throw new Error('Failed to update opportunity. Please try again.');
    }

    // Update localStorage
    const updatedOpportunities = state.opportunities.map(opp =>
      opp.id === opportunityId ? { ...opp, ...updates } : opp
    );
    setStoredOpportunities(updatedOpportunities);
  };

  const contextValue: AppContextType = {
    state,
    dispatch,
    createLead,
    updateLead,
    createOpportunity,
    updateOpportunity,
    loadLeads
  };

  return (
    <AppContext.Provider value={contextValue}>
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (context === undefined) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
};
