import React, { useState, useEffect } from 'react';
import type { Lead, Opportunity, AppState } from '../types';
import { mockLeads, simulateApiDelay, simulateApiFailure } from '../data/mockData';
import { useLocalStorage } from '../hooks/useLocalStorage';
import { LeadsList } from '../components/leads/LeadsList';
import { LeadDetailPanel } from '../components/leads/LeadDetailPanel';
import { AddLeadModal } from '../components/leads/AddLeadModal';
import { OpportunitiesTable } from '../components/opportunities/OpportunitiesTable';
import { ConvertLeadModal } from '../components/opportunities/ConvertLeadModal';
import { LoadingSpinner } from '../components/ui/LoadingSpinner';
import { EmptyState } from '../components/ui/EmptyState';

export const Dashboard: React.FC = () => {
  const [state, setState] = useState<AppState>({
    leads: [],
    opportunities: [],
    filterState: {},
    sortState: { field: 'score', direction: 'desc' },
    isLoading: true
  });
  
  const [selectedLead, setSelectedLead] = useState<Lead | null>(null);
  const [isDetailPanelOpen, setIsDetailPanelOpen] = useState(false);
  const [isConvertModalOpen, setIsConvertModalOpen] = useState(false);
  const [isAddLeadModalOpen, setIsAddLeadModalOpen] = useState(false);
  // const [error, setError] = useState<string | null>(null); // Unused for now

  // Persist opportunities in localStorage
  const [storedOpportunities, setStoredOpportunities] = useLocalStorage<Opportunity[]>('opportunities', []);

  // Load initial data
  useEffect(() => {
    loadLeads();
    setState(prev => ({ ...prev, opportunities: storedOpportunities }));
  }, [storedOpportunities]);

  const loadLeads = async () => {
    setState(prev => ({ ...prev, isLoading: true, error: undefined }));
    
    try {
      // Simulate API delay
      await simulateApiDelay(800);
      
      // Simulate API failure occasionally
      if (simulateApiFailure()) {
        throw new Error('Failed to load leads. Please try again.');
      }
      
      setState(prev => ({
        ...prev,
        leads: mockLeads,
        isLoading: false
      }));
    } catch (err) {
      setState(prev => ({
        ...prev,
        isLoading: false,
        error: err instanceof Error ? err.message : 'An unexpected error occurred'
      }));
    }
  };

  const handleLeadSelect = (lead: Lead) => {
    setSelectedLead(lead);
    setIsDetailPanelOpen(true);
  };

  const handleLeadUpdate = async (leadId: string, updates: Partial<Lead>) => {
    setState(prev => ({
      ...prev,
      leads: prev.leads.map(lead =>
        lead.id === leadId ? { ...lead, ...updates } : lead
      )
    }));

    // Update selectedLead if it's the same lead being updated
    if (selectedLead && selectedLead.id === leadId) {
      setSelectedLead(prev => prev ? { ...prev, ...updates } : null);
    }

    // Simulate API delay
    await simulateApiDelay(300);
    
    // Simulate occasional API failure
    if (simulateApiFailure()) {
      // Rollback optimistic update
      setState(prev => ({
        ...prev,
        leads: prev.leads.map(lead =>
          lead.id === leadId ? { ...lead, ...updates } : lead
        )
      }));
      
      // Rollback selectedLead update
      if (selectedLead && selectedLead.id === leadId) {
        setSelectedLead(prev => prev ? { ...prev, ...updates } : null);
      }
      
      throw new Error('Failed to update lead. Please try again.');
    }
  };

  const handleConvertToOpportunity = (lead: Lead) => {
    setSelectedLead(lead);
    setIsConvertModalOpen(true);
  };

  const handleConvert = async (opportunityData: Omit<Opportunity, 'id'>) => {
    // Simulate API delay
    await simulateApiDelay(500);
    
    // Simulate occasional API failure
    if (simulateApiFailure()) {
      throw new Error('Failed to convert lead. Please try again.');
    }

    const newOpportunity: Opportunity = {
      ...opportunityData,
      id: `opp_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`
    };

    const updatedOpportunities = [...state.opportunities, newOpportunity];
    setState(prev => ({ ...prev, opportunities: updatedOpportunities }));
    setStoredOpportunities(updatedOpportunities);
    setIsConvertModalOpen(false);
  };

  const handleCloseDetailPanel = () => {
    setIsDetailPanelOpen(false);
    setSelectedLead(null);
  };

  const handleCloseConvertModal = () => {
    setIsConvertModalOpen(false);
    setSelectedLead(null);
  };

  const handleCreateLead = async (leadData: Omit<Lead, 'id'>) => {
    // Simulate API delay
    await simulateApiDelay(500);
    
    // Simulate occasional API failure
    if (simulateApiFailure()) {
      throw new Error('Failed to create lead. Please try again.');
    }

    const newLead: Lead = {
      ...leadData,
      id: `lead_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`
    };

    setState(prev => ({
      ...prev,
      leads: [newLead, ...prev.leads] // Add new lead at the beginning
    }));
    setIsAddLeadModalOpen(false);
  };

  if (state.isLoading && state.leads.length === 0) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <LoadingSpinner size="lg" />
          <p className="mt-4 text-gray-600">Loading leads...</p>
        </div>
      </div>
    );
  }

  if (state.error && state.leads.length === 0) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <EmptyState
          title="Failed to load leads"
          description={state.error}
          icon={
            <svg className="h-12 w-12 text-red-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.732 16.5c-.77.833.192 2.5 1.732 2.5z" />
            </svg>
          }
          action={
            <button
              onClick={loadLeads}
              className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
            >
              Try Again
            </button>
          }
        />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-6">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Mini Seller Console</h1>
              <p className="mt-1 text-sm text-gray-500">
                Manage leads and convert them to opportunities
              </p>
            </div>
            <div className="flex items-center space-x-4">
              <div className="text-sm text-gray-500">
                {state.leads.length} leads • {state.opportunities.length} opportunities
              </div>
              <button
                onClick={() => setIsAddLeadModalOpen(true)}
                className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 transition-colors"
              >
                <svg className="h-4 w-4 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
                </svg>
                Create Lead
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Leads Section */}
          <div>
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-semibold text-gray-900">Leads</h2>
              {state.error && (
                <div className="flex items-center text-sm text-red-600">
                  <svg className="h-4 w-4 mr-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.732 16.5c-.77.833.192 2.5 1.732 2.5z" />
                  </svg>
                  {state.error}
                </div>
              )}
            </div>
            <LeadsList
              leads={state.leads}
              isLoading={state.isLoading}
              onLeadSelect={handleLeadSelect}
              onLeadUpdate={handleLeadUpdate}
              selectedLeadId={selectedLead?.id}
            />
          </div>

          {/* Opportunities Section */}
          <div>
            <h2 className="text-xl font-semibold text-gray-900 mb-6">Opportunities</h2>
            <OpportunitiesTable opportunities={state.opportunities} />
          </div>
        </div>
      </div>

      {/* Lead Detail Panel */}
      <LeadDetailPanel
        lead={selectedLead}
        isOpen={isDetailPanelOpen}
        onClose={handleCloseDetailPanel}
        onLeadUpdate={handleLeadUpdate}
        onConvertToOpportunity={handleConvertToOpportunity}
      />

      {/* Convert Lead Modal */}
      <ConvertLeadModal
        lead={selectedLead}
        isOpen={isConvertModalOpen}
        onClose={handleCloseConvertModal}
        onConvert={handleConvert}
      />

      {/* Add Lead Modal */}
      <AddLeadModal
        isOpen={isAddLeadModalOpen}
        onClose={() => setIsAddLeadModalOpen(false)}
        onCreate={handleCreateLead}
      />
    </div>
  );
};
