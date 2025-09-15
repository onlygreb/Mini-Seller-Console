import React, { useState, useEffect, useMemo } from 'react';
import { useLocation } from 'react-router-dom';
import { Input } from '../components/ui/Input';
import { Select } from '../components/ui/Select';
import { Button } from '../components/ui/Button';
import { Modal } from '../components/ui/Modal';
import { Pagination } from '../components/ui/Pagination';
import { OpportunitiesSummary } from '../components/opportunities/OpportunitiesSummary';
import { AdvanceStageModal } from '../components/opportunities/AdvanceStageModal';
import { CloseOpportunityModal } from '../components/opportunities/CloseOpportunityModal';
import { ReopenOpportunityModal } from '../components/opportunities/ReopenOpportunityModal';
import type { Opportunity, OpportunityStage, OpportunityComment } from '../types';
import { fetchOpportunities, updateOpportunity } from '../data/mockData';

const stageOptions: { value: OpportunityStage; label: string }[] = [
  { value: 'prospecting', label: 'Prospecting' },
  { value: 'qualification', label: 'Qualification' },
  { value: 'proposal', label: 'Proposal' },
  { value: 'negotiation', label: 'Negotiation' },
  { value: 'closed-won', label: 'Closed Won' },
  { value: 'closed-lost', label: 'Closed Lost' },
];

const stageOrder: OpportunityStage[] = ['prospecting', 'qualification', 'proposal', 'negotiation', 'closed-won', 'closed-lost'];

export const OpportunitiesPage: React.FC = () => {
  const location = useLocation();
  const [opportunities, setOpportunities] = useState<Opportunity[]>([]);
  const [selectedOpportunity, setSelectedOpportunity] = useState<Opportunity | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [showSuccessMessage, setShowSuccessMessage] = useState(false);
  const [error, setError] = useState<string | undefined>();
  const [showEditModal, setShowEditModal] = useState(false);
  const [showAdvanceModal, setShowAdvanceModal] = useState(false);
  const [showCloseModal, setShowCloseModal] = useState(false);
  const [showReopenModal, setShowReopenModal] = useState(false);
  const [editingOpportunity, setEditingOpportunity] = useState<Opportunity | null>(null);
  const [isUpdating, setIsUpdating] = useState(false);
  
  // Filter and sort state
  const [searchTerm, setSearchTerm] = useState('');
  const [stageFilter, setStageFilter] = useState<OpportunityStage | ''>('');
  const [sortField, setSortField] = useState<keyof Opportunity>('createdAt');
  const [sortDirection, setSortDirection] = useState<'asc' | 'desc'>('desc');
  
  // Pagination state
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(20);

  // Load opportunities on mount
  useEffect(() => {
    const loadOpportunities = async () => {
      try {
        setIsLoading(true);
        setError(undefined);
        const data = await fetchOpportunities();
        setOpportunities(data);
        
        // Check if we have a new opportunity from lead conversion
        const newOpportunity = location.state?.newOpportunity;
        if (newOpportunity) {
          setOpportunities(prev => [newOpportunity, ...prev]);
          setSelectedOpportunity(newOpportunity);
        }
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to load opportunities');
      } finally {
        setIsLoading(false);
      }
    };

    loadOpportunities();
  }, [location.state]);

  // Check for conversion success parameter
  useEffect(() => {
    const urlParams = new URLSearchParams(location.search);
    if (urlParams.get('converted') === 'true') {
      setShowSuccessMessage(true);
      
      // Find and select the newest opportunity (most recently converted)
      if (opportunities.length > 0) {
        const newestOpportunity = opportunities.reduce((newest, current) => 
          new Date(current.createdAt) > new Date(newest.createdAt) ? current : newest
        );
        setSelectedOpportunity(newestOpportunity);
      }
      
      // Remove the parameter from URL
      window.history.replaceState({}, '', '/opportunities');
      // Auto-hide success message after 3 seconds
      setTimeout(() => {
        setShowSuccessMessage(false);
      }, 3000);
    }
  }, [location.search, opportunities]);

  // Filter and sort opportunities
  const filteredAndSortedOpportunities = useMemo(() => {
    let filtered = opportunities.filter(opp => {
      const matchesSearch = !searchTerm || 
        opp.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        opp.accountName.toLowerCase().includes(searchTerm.toLowerCase());
      
      const matchesStage = !stageFilter || opp.stage === stageFilter;
      
      return matchesSearch && matchesStage;
    });

    // Sort opportunities
    filtered.sort((a, b) => {
      let aValue: any = a[sortField];
      let bValue: any = b[sortField];
      
      // Handle date sorting
      if (sortField === 'createdAt' || sortField === 'updatedAt') {
        aValue = new Date(aValue).getTime();
        bValue = new Date(bValue).getTime();
      }
      
      // Handle amount sorting
      if (sortField === 'amount') {
        aValue = aValue || 0;
        bValue = bValue || 0;
      }
      
      if (aValue < bValue) return sortDirection === 'asc' ? -1 : 1;
      if (aValue > bValue) return sortDirection === 'asc' ? 1 : -1;
      return 0;
    });

    return filtered;
  }, [opportunities, searchTerm, stageFilter, sortField, sortDirection]);

  // Paginated opportunities
  const paginatedOpportunities = useMemo(() => {
    const startIndex = (currentPage - 1) * pageSize;
    const endIndex = startIndex + pageSize;
    return filteredAndSortedOpportunities.slice(startIndex, endIndex);
  }, [filteredAndSortedOpportunities, currentPage, pageSize]);

  const totalPages = Math.ceil(filteredAndSortedOpportunities.length / pageSize);

  const handleUpdateOpportunity = async (updatedOpp: Opportunity) => {
    try {
      setIsUpdating(true);
      const result = await updateOpportunity(updatedOpp);
      
      setOpportunities(prev => 
        prev.map(opp => opp.id === result.id ? result : opp)
      );
      
      if (selectedOpportunity?.id === result.id) {
        setSelectedOpportunity(result);
      }
      
      setShowEditModal(false);
      setEditingOpportunity(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update opportunity');
    } finally {
      setIsUpdating(false);
    }
  };

  const addCommentToOpportunity = (opportunity: Opportunity, comment: OpportunityComment) => {
    return {
      ...opportunity,
      comments: [...(opportunity.comments || []), comment],
      updatedAt: new Date()
    };
  };

  const getStageColor = (stage: OpportunityStage) => {
    const colors = {
      'prospecting': 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200',
      'qualification': 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200',
      'proposal': 'bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-200',
      'negotiation': 'bg-orange-100 text-orange-800 dark:bg-orange-900 dark:text-orange-200',
      'closed-won': 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200',
      'closed-lost': 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200',
    };
    return colors[stage];
  };

  const getStageProgress = (stage: OpportunityStage) => {
    if (stage.includes('closed')) {
      return 100; // Closed opportunities are at 100%
    }
    
    // Active stages progress: prospecting(25%) -> qualification(50%) -> proposal(75%) -> negotiation(75%)
    // Negotiation doesn't reach 100% until closed
    const progressMap: Record<OpportunityStage, number> = {
      'prospecting': 20,
      'qualification': 40,
      'proposal': 60,
      'negotiation': 80, // Stays at 80% until closed
      'closed-won': 100,
      'closed-lost': 100,
    };
    
    return progressMap[stage] || 0;
  };

  const canAdvanceStage = (currentStage: OpportunityStage) => {
    const currentIndex = stageOrder.indexOf(currentStage);
    // Can't advance from negotiation, closed-won, or closed-lost
    return currentIndex < stageOrder.length - 3; // negotiation is second to last in active stages
  };

  const advanceStage = (opportunity: Opportunity, comment?: string) => {
    const currentIndex = stageOrder.indexOf(opportunity.stage);
    if (currentIndex < stageOrder.length - 2) {
      const newStage = stageOrder[currentIndex + 1];
      let updatedOpp = { ...opportunity, stage: newStage };
      
      if (comment) {
        const stageComment: OpportunityComment = {
          id: `comment-${Date.now()}`,
          text: comment,
          stage: newStage,
          createdAt: new Date(),
          type: 'stage_advancement'
        };
        updatedOpp = addCommentToOpportunity(updatedOpp, stageComment);
      }
      
      handleUpdateOpportunity(updatedOpp);
    }
  };

  const closeOpportunity = (opportunity: Opportunity, stage: 'closed-won' | 'closed-lost', comment?: string) => {
    let updatedOpp: Opportunity = { ...opportunity, stage };
    
    if (comment) {
      const closeComment: OpportunityComment = {
        id: `comment-${Date.now()}`,
        text: comment,
        stage,
        createdAt: new Date(),
        type: 'close'
      };
      updatedOpp = addCommentToOpportunity(updatedOpp, closeComment);
    }
    
    handleUpdateOpportunity(updatedOpp);
  };

  const reopenOpportunity = (opportunity: Opportunity, comment?: string) => {
    let updatedOpp: Opportunity = { 
      ...opportunity, 
      stage: 'prospecting' // Start fresh as prospecting
    };
    
    if (comment) {
      const reopenComment: OpportunityComment = {
        id: `comment-${Date.now()}`,
        text: comment,
        stage: 'prospecting',
        createdAt: new Date(),
        type: 'note'
      };
      updatedOpp = addCommentToOpportunity(updatedOpp, reopenComment);
    }
    
    handleUpdateOpportunity(updatedOpp);
  };

  const handleSort = (field: keyof Opportunity) => {
    if (sortField === field) {
      setSortDirection(prev => prev === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortDirection('asc');
    }
  };

  const handlePageChange = (page: number) => {
    setCurrentPage(page);
  };

  const handlePageSizeChange = (size: number) => {
    setPageSize(size);
    setCurrentPage(1);
  };

  const handleAdvanceStage = (comment?: string) => {
    if (selectedOpportunity) {
      advanceStage(selectedOpportunity, comment);
      setShowAdvanceModal(false);
    }
  };

  const handleCloseOpportunity = (stage: 'closed-won' | 'closed-lost', comment?: string) => {
    if (selectedOpportunity) {
      closeOpportunity(selectedOpportunity, stage, comment);
      setShowCloseModal(false);
    }
  };

  const handleReopenOpportunity = (comment?: string) => {
    if (selectedOpportunity) {
      reopenOpportunity(selectedOpportunity, comment);
    }
  };

  const getNextStage = (currentStage: OpportunityStage): OpportunityStage | null => {
    const currentIndex = stageOrder.indexOf(currentStage);
    if (currentIndex < stageOrder.length - 2) {
      return stageOrder[currentIndex + 1];
    }
    return null;
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-96">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600 mx-auto mb-4"></div>
          <p className="text-gray-600 dark:text-gray-400">Loading opportunities...</p>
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
        <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">Error Loading Opportunities</h3>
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
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Opportunities</h1>
          <p className="text-gray-600 dark:text-gray-400">
            Track and manage your sales opportunities
          </p>
        </div>
        <div className="text-sm text-gray-500 dark:text-gray-400">
          {filteredAndSortedOpportunities.length} of {opportunities.length} opportunities
        </div>
      </div>

      {/* Success Message */}
      {showSuccessMessage && (
        <div className="fixed top-4 right-4 z-50 bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 text-green-600 dark:text-green-400 px-4 py-3 rounded-md shadow-lg flex items-center space-x-2">
          <svg className="w-5 h-5 text-green-500" fill="currentColor" viewBox="0 0 20 20">
            <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
          </svg>
          <span className="font-medium">Lead converted to opportunity successfully!</span>
        </div>
      )}

      {/* Summary Cards */}
      <OpportunitiesSummary opportunities={opportunities} />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main Content */}
        <div className="lg:col-span-2 space-y-6">

        {/* Filters */}
        <div className="card p-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Input
              placeholder="Search opportunities..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
            <Select
              placeholder="All Stages"
              options={stageOptions}
              value={stageFilter}
              onChange={(e) => setStageFilter(e.target.value as OpportunityStage || '')}
            />
          </div>
        </div>

        {/* Opportunities List */}
        <div className="card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
            <thead className="bg-gray-50 dark:bg-gray-700">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider cursor-pointer hover:text-gray-700 dark:hover:text-gray-100" onClick={() => handleSort('name')}>
                  Name {sortField === 'name' && (sortDirection === 'asc' ? '↑' : '↓')}
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider cursor-pointer hover:text-gray-700 dark:hover:text-gray-100" onClick={() => handleSort('accountName')}>
                  Account {sortField === 'accountName' && (sortDirection === 'asc' ? '↑' : '↓')}
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider cursor-pointer hover:text-gray-700 dark:hover:text-gray-100" onClick={() => handleSort('amount')}>
                  Amount {sortField === 'amount' && (sortDirection === 'asc' ? '↑' : '↓')}
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider cursor-pointer hover:text-gray-700 dark:hover:text-gray-100" onClick={() => handleSort('stage')}>
                  Stage {sortField === 'stage' && (sortDirection === 'asc' ? '↑' : '↓')}
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider cursor-pointer hover:text-gray-700 dark:hover:text-gray-100" onClick={() => handleSort('createdAt')}>
                  Created {sortField === 'createdAt' && (sortDirection === 'asc' ? '↑' : '↓')}
                </th>
              </tr>
            </thead>
            <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
              {paginatedOpportunities.map((opp) => (
                  <tr 
                    key={opp.id} 
                    className={`hover:bg-gray-50 dark:hover:bg-gray-700 cursor-pointer ${
                      selectedOpportunity?.id === opp.id ? 'bg-primary-50 dark:bg-primary-900/20' : ''
                    }`}
                    onClick={() => setSelectedOpportunity(opp)}
                  >
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm font-medium text-gray-900 dark:text-white">{opp.name}</div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm text-gray-900 dark:text-white">{opp.accountName}</div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm text-gray-900 dark:text-white">
                        {opp.amount ? `$${opp.amount.toLocaleString()}` : 'Not specified'}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${getStageColor(opp.stage)}`}>
                        {opp.stage.replace('-', ' ')}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm text-gray-900 dark:text-white">
                        {new Date(opp.createdAt).toLocaleDateString()}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {paginatedOpportunities.length === 0 && (
            <div className="text-center py-12">
              <div className="text-gray-400 dark:text-gray-500 mb-4">
                <svg className="w-12 h-12 mx-auto" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
              <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">No opportunities found</h3>
              <p className="text-gray-600 dark:text-gray-400">
                {searchTerm || stageFilter 
                  ? 'Try adjusting your filters to see more results.'
                  : 'No opportunities available. Convert some leads to get started!'
                }
              </p>
            </div>
          )}
        </div>

        {/* Pagination */}
        {filteredAndSortedOpportunities.length > 0 && (
          <Pagination
            currentPage={currentPage}
            totalPages={totalPages}
            onPageChange={handlePageChange}
            pageSize={pageSize}
            totalItems={filteredAndSortedOpportunities.length}
            onPageSizeChange={handlePageSizeChange}
          />
        )}
      </div>

        {/* Side Panel */}
        <div className="lg:col-span-1">
          {selectedOpportunity ? (
            <div className="card p-6 sticky top-32 max-h-[calc(100vh-8rem)] flex flex-col">
            <div className="space-y-6 flex-1 overflow-y-auto pr-2">
              {/* Header */}
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                  Opportunity Details
                </h3>
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={() => {
                    setEditingOpportunity(selectedOpportunity);
                    setShowEditModal(true);
                  }}
                >
                  Edit
                </Button>
              </div>

              {/* Progress */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm font-medium text-gray-700 dark:text-gray-300">Progress</span>
                  <span className="text-sm text-gray-500 dark:text-gray-400">
                    {Math.round(getStageProgress(selectedOpportunity.stage))}%
                  </span>
                </div>
                <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-3">
                  <div 
                    className="bg-primary-600 h-3 rounded-full transition-all duration-300"
                    style={{ width: `${getStageProgress(selectedOpportunity.stage)}%` }}
                  ></div>
                </div>
              </div>

              {/* Stage Progression */}
              <div>
                <h4 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-3">Stage Progression</h4>
                <div className="space-y-2">
                  {stageOrder.slice(0, -2).map((stage, index) => {
                    const isActive = stage === selectedOpportunity.stage;
                    const isCompleted = stageOrder.indexOf(selectedOpportunity.stage) > index;
                    const isNext = stageOrder.indexOf(selectedOpportunity.stage) === index - 1;
                    
                    return (
                      <div key={stage} className="flex items-center space-x-3">
                        <div className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-medium ${
                          isCompleted ? 'bg-green-500 text-white' :
                          isActive ? 'bg-primary-500 text-white' :
                          isNext ? 'bg-gray-300 dark:bg-gray-600 text-gray-700 dark:text-gray-300' :
                          'bg-gray-200 dark:bg-gray-700 text-gray-500 dark:text-gray-400'
                        }`}>
                          {isCompleted ? '✓' : index + 1}
                        </div>
                        <span className={`text-sm ${
                          isActive ? 'text-primary-600 dark:text-primary-400 font-medium' :
                          isCompleted ? 'text-green-600 dark:text-green-400' :
                          'text-gray-500 dark:text-gray-400'
                        }`}>
                          {stage.replace('-', ' ')}
                        </span>
                      </div>
                    );
                  })}
                  
                  {/* Closed stage */}
                  <div className="flex items-center space-x-3">
                    <div className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-medium ${
                      selectedOpportunity.stage.includes('closed') ? 'bg-green-500 text-white' : 'bg-gray-200 dark:bg-gray-700 text-gray-500 dark:text-gray-400'
                    }`}>
                      {selectedOpportunity.stage.includes('closed') ? '✓' : '5'}
                    </div>
                    <span className={`text-sm ${
                      selectedOpportunity.stage.includes('closed') ? 'text-green-600 dark:text-green-400' : 'text-gray-500 dark:text-gray-400'
                    }`}>
                      Closed
                    </span>
                  </div>
                </div>
              </div>

              {/* Details */}
              <div className="space-y-4">
                <div>
                  <label className="text-sm font-medium text-gray-700 dark:text-gray-300">Name</label>
                  <p className="text-sm text-gray-900 dark:text-white">{selectedOpportunity.name}</p>
                </div>
                
                <div>
                  <label className="text-sm font-medium text-gray-700 dark:text-gray-300">Account</label>
                  <p className="text-sm text-gray-900 dark:text-white">{selectedOpportunity.accountName}</p>
                </div>
                
                <div>
                  <label className="text-sm font-medium text-gray-700 dark:text-gray-300">Amount</label>
                  <p className="text-sm text-gray-900 dark:text-white">
                    {selectedOpportunity.amount ? `$${selectedOpportunity.amount.toLocaleString()}` : 'Not specified'}
                  </p>
                </div>
                
                <div>
                  <label className="text-sm font-medium text-gray-700 dark:text-gray-300">Stage</label>
                  <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${getStageColor(selectedOpportunity.stage)}`}>
                    {selectedOpportunity.stage.replace('-', ' ')}
                  </span>
                </div>

                {selectedOpportunity.notes && (
                  <div>
                    <label className="text-sm font-medium text-gray-700 dark:text-gray-300">Notes</label>
                    <p className="text-sm text-gray-900 dark:text-white">{selectedOpportunity.notes}</p>
                  </div>
                )}

                {/* Comments/History */}
                {selectedOpportunity.comments && selectedOpportunity.comments.length > 0 && (
                  <div>
                    <label className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2 block">Activity History</label>
                    <div className="space-y-3 max-h-32 overflow-y-auto pr-4">
                      {selectedOpportunity.comments
                        .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
                        .map((comment) => (
                        <div key={comment.id} className="bg-gray-50 dark:bg-gray-700 p-3 rounded-lg">
                          <div className="flex items-center justify-between mb-1">
                            <span className={`text-xs font-medium ${
                              comment.type === 'stage_advancement' ? 'text-blue-600 dark:text-blue-400' :
                              comment.type === 'close' ? 'text-red-600 dark:text-red-400' :
                              'text-gray-600 dark:text-gray-400'
                            }`}>
                              {comment.type === 'stage_advancement' ? 'Stage Advanced' :
                               comment.type === 'close' ? 'Opportunity Closed' :
                               comment.type === 'edit' ? 'Details Updated' : 'Note Added'}
                              {comment.stage && ` to ${comment.stage.replace('-', ' ')}`}
                            </span>
                            <span className="text-xs text-gray-500 dark:text-gray-400">
                              {new Date(comment.createdAt).toLocaleDateString()}
                            </span>
                          </div>
                          <p className="text-sm text-gray-900 dark:text-white">{comment.text}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* Actions - Fixed at bottom */}
              <div className="pt-4 border-t border-gray-200 dark:border-gray-700 space-y-3 flex-shrink-0">
                {/* Advance Stage - only show for non-negotiation, non-closed stages */}
                {canAdvanceStage(selectedOpportunity.stage) && selectedOpportunity.stage !== 'negotiation' && (
                  <Button
                    className="w-full"
                    onClick={() => setShowAdvanceModal(true)}
                  >
                    Advance Stage
                  </Button>
                )}
                
                {/* Close Opportunity - show for negotiation and other active stages */}
                {selectedOpportunity.stage === 'negotiation' ? (
                  <Button
                    variant="primary"
                    className="w-full"
                    onClick={() => setShowCloseModal(true)}
                  >
                    Close Opportunity
                  </Button>
                ) : !selectedOpportunity.stage.includes('closed') && (
                  <Button
                    variant="danger"
                    className="w-full"
                    onClick={() => setShowCloseModal(true)}
                  >
                    Close Opportunity
                  </Button>
                )}
                
                {/* Reopen Opportunity - only for closed opportunities */}
                {selectedOpportunity.stage.includes('closed') && (
                  <Button
                    variant="secondary"
                    className="w-full"
                    onClick={() => setShowReopenModal(true)}
                  >
                    Reopen Opportunity
                  </Button>
                )}
                
                {/* Edit Details - always available */}
                <Button
                  variant="secondary"
                  className="w-full"
                  onClick={() => {
                    setEditingOpportunity(selectedOpportunity);
                    setShowEditModal(true);
                  }}
                >
                  Edit Details
                </Button>
              </div>
            </div>
          </div>
        ) : (
          <div className="card p-6 text-center">
            <div className="text-gray-400 dark:text-gray-500 mb-4">
              <svg className="w-12 h-12 mx-auto" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
            <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">Select an Opportunity</h3>
            <p className="text-gray-600 dark:text-gray-400">
              Choose an opportunity from the list to view details and manage its progression.
            </p>
          </div>
        )}
      </div>

      {/* Edit Opportunity Modal */}
      <Modal
        isOpen={showEditModal}
        onClose={() => {
          setShowEditModal(false);
          setEditingOpportunity(null);
        }}
        title="Edit Opportunity"
      >
        {editingOpportunity && (
          <div className="space-y-4">
            <Input
              label="Opportunity Name"
              value={editingOpportunity.name}
              onChange={(e) => setEditingOpportunity(prev => prev ? { ...prev, name: e.target.value } : null)}
            />
            
            <Input
              label="Account Name"
              value={editingOpportunity.accountName}
              onChange={(e) => setEditingOpportunity(prev => prev ? { ...prev, accountName: e.target.value } : null)}
            />
            
            <Input
              label="Amount"
              type="number"
              value={editingOpportunity.amount?.toString() || ''}
              onChange={(e) => setEditingOpportunity(prev => prev ? { 
                ...prev, 
                amount: e.target.value ? parseFloat(e.target.value) : undefined 
              } : null)}
            />
            
            <Select
              label="Stage"
              options={stageOptions}
              value={editingOpportunity.stage}
              onChange={(e) => setEditingOpportunity(prev => prev ? { 
                ...prev, 
                stage: e.target.value as OpportunityStage 
              } : null)}
            />

            <div className="flex justify-end space-x-3 pt-4">
              <Button
                variant="secondary"
                onClick={() => {
                  setShowEditModal(false);
                  setEditingOpportunity(null);
                }}
              >
                Cancel
              </Button>
              <Button
                onClick={() => editingOpportunity && handleUpdateOpportunity(editingOpportunity)}
                disabled={isUpdating}
              >
                {isUpdating ? 'Updating...' : 'Update Opportunity'}
              </Button>
            </div>
          </div>
        )}
      </Modal>

      {/* Advance Stage Modal */}
      <AdvanceStageModal
        isOpen={showAdvanceModal}
        onClose={() => setShowAdvanceModal(false)}
        onAdvanceStage={handleAdvanceStage}
        opportunity={selectedOpportunity}
        nextStage={selectedOpportunity ? getNextStage(selectedOpportunity.stage) : null}
        isUpdating={isUpdating}
      />

      {/* Close Opportunity Modal */}
      <CloseOpportunityModal
        isOpen={showCloseModal}
        onClose={() => setShowCloseModal(false)}
        onCloseOpportunity={handleCloseOpportunity}
        opportunity={selectedOpportunity}
        isUpdating={isUpdating}
      />

      {/* Reopen Opportunity Modal */}
      <ReopenOpportunityModal
        isOpen={showReopenModal}
        onClose={() => setShowReopenModal(false)}
        onReopenOpportunity={handleReopenOpportunity}
        opportunity={selectedOpportunity}
        isUpdating={isUpdating}
      />
      </div>
    </div>
  );
};