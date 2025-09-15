import React, { useState, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { Input } from '../components/ui/Input';
import { Select } from '../components/ui/Select';
import { Button } from '../components/ui/Button';
import { Pagination } from '../components/ui/Pagination';
import { CreateLeadModal } from '../components/leads/CreateLeadModal';
import { EditLeadModal } from '../components/leads/EditLeadModal';
import { ConvertToOpportunityModal } from '../components/leads/ConvertToOpportunityModal';
import { LeadsSummary } from '../components/leads/LeadsSummary';
import { LeadDetailPanel } from '../components/leads/LeadDetailPanel';
import type { Lead, LeadStatus, FilterState, SortState, Opportunity } from '../types';
import { fetchLeads, convertLeadToOpportunity, updateLead } from '../data/mockData';

const leadStatusOptions: { value: LeadStatus; label: string }[] = [
  { value: 'new', label: 'New' },
  { value: 'contacted', label: 'Contacted' },
  { value: 'qualified', label: 'Qualified' },
  { value: 'unqualified', label: 'Unqualified' },
  { value: 'nurturing', label: 'Nurturing' },
];

const sourceOptions = [
  { value: 'Website', label: 'Website' },
  { value: 'Referral', label: 'Referral' },
  { value: 'Cold Call', label: 'Cold Call' },
  { value: 'Email Campaign', label: 'Email Campaign' },
  { value: 'Social Media', label: 'Social Media' },
  { value: 'Trade Show', label: 'Trade Show' },
  { value: 'Partner', label: 'Partner' },
];

export const LeadsPage: React.FC = () => {
  const navigate = useNavigate();
  const [leads, setLeads] = useState<Lead[]>([]);
  const [selectedLead, setSelectedLead] = useState<Lead | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | undefined>();
  const [showConvertModal, setShowConvertModal] = useState(false);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [isDetailPanelOpen, setIsDetailPanelOpen] = useState(false);
  const [editingField, setEditingField] = useState<string | null>(null);
  const [editingLeadId, setEditingLeadId] = useState<string | null>(null);
  const [editValues, setEditValues] = useState<Partial<Lead>>({});
  
  // Filter and sort state
  const [filters, setFilters] = useState<FilterState>({});
  const [sortState, setSortState] = useState<SortState>({ field: 'score', direction: 'desc' });
  
  // Pagination state
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(20);

  // Helper function to save leads to localStorage
  const saveLeadsToStorage = (leadsToSave: Lead[]) => {
    try {
      localStorage.setItem('mini-seller-leads', JSON.stringify(leadsToSave));
    } catch (error) {
      console.error('Error saving leads to localStorage:', error);
    }
  };

  // Load leads on mount
  useEffect(() => {
    const loadLeads = async () => {
      try {
        setIsLoading(true);
        setError(undefined);
        const data = await fetchLeads();
        setLeads(data);
        saveLeadsToStorage(data);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to load leads');
      } finally {
        setIsLoading(false);
      }
    };

    loadLeads();
  }, []);

  // Filter and sort leads
  const filteredAndSortedLeads = useMemo(() => {
    let filtered = leads.filter(lead => {
      // Search filter
      if (filters.search) {
        const searchTerm = filters.search.toLowerCase();
        const matchesSearch = 
          lead.name.toLowerCase().includes(searchTerm) ||
          lead.company.toLowerCase().includes(searchTerm) ||
          lead.email.toLowerCase().includes(searchTerm);
        if (!matchesSearch) return false;
      }

      // Status filter
      if (filters.status && lead.status !== filters.status) {
        return false;
      }

      // Source filter
      if (filters.source && lead.source !== filters.source) {
        return false;
      }

      return true;
    });

    // Sort leads
    filtered.sort((a, b) => {
      const aValue = a[sortState.field];
      const bValue = b[sortState.field];
      
      if (aValue < bValue) return sortState.direction === 'asc' ? -1 : 1;
      if (aValue > bValue) return sortState.direction === 'asc' ? 1 : -1;
      return 0;
    });

    return filtered;
  }, [leads, filters, sortState]);

  // Paginated leads
  const paginatedLeads = useMemo(() => {
    const startIndex = (currentPage - 1) * pageSize;
    const endIndex = startIndex + pageSize;
    return filteredAndSortedLeads.slice(startIndex, endIndex);
  }, [filteredAndSortedLeads, currentPage, pageSize]);

  const totalPages = Math.ceil(filteredAndSortedLeads.length / pageSize);

  const handleConvertLead = async (opportunityData: Omit<Opportunity, 'id' | 'createdAt' | 'updatedAt'>): Promise<Opportunity> => {
    if (!selectedLead) throw new Error('No lead selected');

    const opportunity = await convertLeadToOpportunity(selectedLead, opportunityData);
    
    // Update the lead status to qualified (since it's being converted)
    setLeads(prev => {
      const updated = prev.map(lead => 
        lead.id === selectedLead.id 
          ? { ...lead, status: 'qualified' as LeadStatus, updatedAt: new Date() }
          : lead
      );
      saveLeadsToStorage(updated);
      return updated;
    });
    
    // Don't navigate here - let the success handler do it
    return opportunity;
  };

  const handleEditLead = (updatedLead: Lead) => {
    setLeads(prev => {
      const updated = prev.map(lead => 
        lead.id === updatedLead.id ? updatedLead : lead
      );
      saveLeadsToStorage(updated);
      return updated;
    });
    setShowEditModal(false);
    setSelectedLead(null);
  };

  const handleLeadSelect = (lead: Lead) => {
    setSelectedLead(lead);
    setIsDetailPanelOpen(true);
  };

  const handleCloseDetailPanel = () => {
    setIsDetailPanelOpen(false);
    setSelectedLead(null);
  };

  const handleLeadUpdate = async (leadId: string, updates: Partial<Lead>) => {
    setLeads(prev => {
      const updated = prev.map(lead => 
        lead.id === leadId 
          ? { ...lead, ...updates, updatedAt: new Date() }
          : lead
      );
      saveLeadsToStorage(updated);
      return updated;
    });
  };

  const handleInlineEditStart = (leadId: string, field: keyof Lead, value: string) => {
    setEditingLeadId(leadId);
    setEditingField(field);
    setEditValues({ [field]: value });
  };

  const handleInlineEditCancel = () => {
    setEditingLeadId(null);
    setEditingField(null);
    setEditValues({});
  };

  const handleInlineEditSave = async (leadId: string) => {
    if (!editingField) return;

    // Email validation
    if (editingField === 'email') {
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(editValues.email || '')) {
        alert('Please enter a valid email address');
        return;
      }
    }

    try {
      await handleLeadUpdate(leadId, editValues);
      handleInlineEditCancel();
    } catch (error) {
      console.error('Failed to update lead:', error);
    }
  };

  const handleInlineInputChange = (field: keyof Lead, value: string) => {
    setEditValues(prev => ({ ...prev, [field]: value }));
  };

  const handleConvertToOpportunity = (lead: Lead) => {
    setSelectedLead(lead);
    setShowConvertModal(true);
    setIsDetailPanelOpen(false);
  };

  const handleConversionSuccess = () => {
    // Direct redirect to opportunities page with success message
    navigate('/opportunities?converted=true');
  };

  const handleSort = (field: keyof Lead) => {
    setSortState(prev => ({
      field,
      direction: prev.field === field && prev.direction === 'asc' ? 'desc' : 'asc'
    }));
  };

  const handleCreateLead = async (newLead: Omit<Lead, 'id' | 'createdAt' | 'updatedAt'>) => {
    try {
      const lead: Lead = {
        ...newLead,
        id: `lead-${Date.now()}`,
        createdAt: new Date(),
        updatedAt: new Date()
      };
      
      setLeads(prev => {
        const updated = [lead, ...prev];
        saveLeadsToStorage(updated);
        return updated;
      });
      setShowCreateModal(false);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to create lead');
    }
  };

  const handlePageChange = (page: number) => {
    setCurrentPage(page);
  };

  const handlePageSizeChange = (size: number) => {
    setPageSize(size);
    setCurrentPage(1); // Reset to first page when changing page size
  };

  const getStatusColor = (status: LeadStatus) => {
    const colors = {
      'new': 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200',
      'contacted': 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200',
      'qualified': 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200',
      'unqualified': 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200',
      'nurturing': 'bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-200',
    };
    return colors[status];
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-96">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600 mx-auto mb-4"></div>
          <p className="text-gray-600 dark:text-gray-400">Loading leads...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="text-center py-12">
        <div className="text-red-600 dark:text-red-400 mb-4">
          <svg className="w-12 h-12 mx-auto" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.732 16.5c-.77.833.192 2.5 1.732 2.5z" />
          </svg>
        </div>
        <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">Error Loading Leads</h3>
        <p className="text-gray-600 dark:text-gray-400 mb-4">{error}</p>
        <Button onClick={() => window.location.reload()}>Try Again</Button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Leads</h1>
          <p className="text-gray-600 dark:text-gray-400">
            Manage and convert your leads into opportunities
          </p>
        </div>
        <div className="flex items-center space-x-4">
          <div className="text-sm text-gray-500 dark:text-gray-400">
            {filteredAndSortedLeads.length} of {leads.length} leads
          </div>
          <Button onClick={() => setShowCreateModal(true)}>
            <svg className="w-4 h-4 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
            </svg>
            Create Lead
          </Button>
        </div>
      </div>

      {/* Summary Cards */}
      <LeadsSummary leads={leads} />

      {/* Filters */}
      <div className="card p-6">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <Input
            placeholder="Search leads..."
            value={filters.search || ''}
            onChange={(e) => setFilters(prev => ({ ...prev, search: e.target.value }))}
          />
          <Select
            placeholder="All Statuses"
            options={leadStatusOptions}
            value={filters.status || ''}
            onChange={(e) => setFilters(prev => ({ ...prev, status: e.target.value as LeadStatus || undefined }))}
          />
          <Select
            placeholder="All Sources"
            options={sourceOptions}
            value={filters.source || ''}
            onChange={(e) => setFilters(prev => ({ ...prev, source: e.target.value || undefined }))}
          />
          <Button
            variant="secondary"
            onClick={() => setFilters({})}
          >
            Clear Filters
          </Button>
        </div>
      </div>

      {/* Leads Table */}
      <div className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
            <thead className="bg-gray-50 dark:bg-gray-700">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider cursor-pointer hover:text-gray-700 dark:hover:text-gray-100" onClick={() => handleSort('name')}>
                  Name {sortState.field === 'name' && (sortState.direction === 'asc' ? '↑' : '↓')}
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider cursor-pointer hover:text-gray-700 dark:hover:text-gray-100" onClick={() => handleSort('company')}>
                  Company {sortState.field === 'company' && (sortState.direction === 'asc' ? '↑' : '↓')}
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider cursor-pointer hover:text-gray-700 dark:hover:text-gray-100" onClick={() => handleSort('email')}>
                  Email {sortState.field === 'email' && (sortState.direction === 'asc' ? '↑' : '↓')}
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider cursor-pointer hover:text-gray-700 dark:hover:text-gray-100" onClick={() => handleSort('source')}>
                  Source {sortState.field === 'source' && (sortState.direction === 'asc' ? '↑' : '↓')}
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider cursor-pointer hover:text-gray-700 dark:hover:text-gray-100" onClick={() => handleSort('score')}>
                  Score {sortState.field === 'score' && (sortState.direction === 'asc' ? '↑' : '↓')}
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider cursor-pointer hover:text-gray-700 dark:hover:text-gray-100" onClick={() => handleSort('status')}>
                  Status {sortState.field === 'status' && (sortState.direction === 'asc' ? '↑' : '↓')}
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">Actions</th>
              </tr>
            </thead>
            <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
              {paginatedLeads.map((lead) => (
                <tr 
                  key={lead.id} 
                  className="hover:bg-gray-50 dark:hover:bg-gray-700 cursor-pointer"
                  onClick={() => handleLeadSelect(lead)}
                >
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm font-medium text-gray-900 dark:text-white">{lead.name}</div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm text-gray-900 dark:text-white">{lead.company}</div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    {editingLeadId === lead.id && editingField === 'email' ? (
                      <div className="space-y-2">
                        <Input
                          type="email"
                          value={editValues.email || ''}
                          onChange={(e) => handleInlineInputChange('email', e.target.value)}
                          className="text-sm w-full min-w-[200px]"
                        />
                        <div className="flex space-x-2">
                          <Button size="sm" onClick={() => handleInlineEditSave(lead.id)}>
                            Save
                          </Button>
                          <Button size="sm" variant="secondary" onClick={handleInlineEditCancel}>
                            Cancel
                          </Button>
                        </div>
                      </div>
                    ) : (
                      <div 
                        className="text-sm text-gray-900 dark:text-white cursor-pointer hover:bg-gray-50 dark:hover:bg-gray-700 p-1 rounded"
                        onClick={() => handleInlineEditStart(lead.id, 'email', lead.email)}
                      >
                        {lead.email}
                        <svg className="inline h-3 w-3 ml-1 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                        </svg>
                      </div>
                    )}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm text-gray-900 dark:text-white">{lead.source}</div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm text-gray-900 dark:text-white">{lead.score}</div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    {editingLeadId === lead.id && editingField === 'status' ? (
                      <div className="space-y-2">
                        <Select
                          options={[
                            { value: 'new', label: 'New' },
                            { value: 'contacted', label: 'Contacted' },
                            { value: 'qualified', label: 'Qualified' },
                            { value: 'unqualified', label: 'Unqualified' },
                            { value: 'nurturing', label: 'Nurturing' }
                          ]}
                          value={editValues.status || lead.status}
                          onChange={(e) => handleInlineInputChange('status', e.target.value)}
                          className="text-sm w-full min-w-[120px]"
                        />
                        <div className="flex space-x-2">
                          <Button size="sm" onClick={() => handleInlineEditSave(lead.id)}>
                            Save
                          </Button>
                          <Button size="sm" variant="secondary" onClick={handleInlineEditCancel}>
                            Cancel
                          </Button>
                        </div>
                      </div>
                    ) : (
                      <div 
                        className="cursor-pointer hover:bg-gray-50 dark:hover:bg-gray-700 p-1 rounded"
                        onClick={() => handleInlineEditStart(lead.id, 'status', lead.status)}
                      >
                        <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${getStatusColor(lead.status)}`}>
                          {lead.status.replace('-', ' ')}
                        </span>
                        <svg className="inline h-3 w-3 ml-1 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                        </svg>
                      </div>
                    )}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                    <div className="flex space-x-2" onClick={(e) => e.stopPropagation()}>
                      <Button
                        size="sm"
                        variant="secondary"
                        onClick={() => {
                          setSelectedLead(lead);
                          setShowEditModal(true);
                        }}
                      >
                        Edit
                      </Button>
                      {lead.status === 'qualified' && (
                        <Button
                          size="sm"
                          onClick={() => {
                            setSelectedLead(lead);
                            setShowConvertModal(true);
                          }}
                        >
                          Convert
                        </Button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {paginatedLeads.length === 0 && (
          <div className="text-center py-12">
            <div className="text-gray-400 dark:text-gray-500 mb-4">
              <svg className="w-12 h-12 mx-auto" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
              </svg>
            </div>
            <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">No leads found</h3>
            <p className="text-gray-600 dark:text-gray-400">
              {filters.search || filters.status || filters.source 
                ? 'Try adjusting your filters to see more results.'
                : 'No leads available at the moment.'
              }
            </p>
          </div>
        )}
      </div>

      {/* Pagination */}
      {filteredAndSortedLeads.length > 0 && (
        <Pagination
          currentPage={currentPage}
          totalPages={totalPages}
          onPageChange={handlePageChange}
          pageSize={pageSize}
          totalItems={filteredAndSortedLeads.length}
          onPageSizeChange={handlePageSizeChange}
        />
      )}

      {/* Lead Detail Panel */}
      <LeadDetailPanel
        lead={selectedLead}
        isOpen={isDetailPanelOpen}
        onClose={handleCloseDetailPanel}
        onLeadUpdate={handleLeadUpdate}
        onConvertToOpportunity={handleConvertToOpportunity}
      />

      {/* Convert Lead Modal */}
      <ConvertToOpportunityModal
        isOpen={showConvertModal}
        onClose={() => {
          setShowConvertModal(false);
          setSelectedLead(null);
        }}
        onConvert={handleConvertLead}
        onSuccess={handleConversionSuccess}
        lead={selectedLead}
      />

      {/* Create Lead Modal */}
      <CreateLeadModal
        isOpen={showCreateModal}
        onClose={() => setShowCreateModal(false)}
        onCreateLead={handleCreateLead}
      />

      {/* Edit Lead Modal */}
      <EditLeadModal
        isOpen={showEditModal}
        onClose={() => {
          setShowEditModal(false);
          setSelectedLead(null);
        }}
        onSave={handleEditLead}
        lead={selectedLead}
      />
    </div>
  );
};
