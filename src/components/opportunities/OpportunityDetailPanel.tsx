import React, { useState } from 'react';
import type { Opportunity, OpportunityStage } from '../../types';
import { Button } from '../ui/Button';
import { Input } from '../ui/Input';

interface OpportunityDetailPanelProps {
  opportunity: Opportunity | null;
  isOpen: boolean;
  onClose: () => void;
  onOpportunityUpdate: (opportunityId: string, updates: Partial<Opportunity>) => Promise<void>;
}

const OPPORTUNITY_STAGES: OpportunityStage[] = [
  'prospecting',
  'qualification',
  'proposal',
  'negotiation',
  'closed-won',
  'closed-lost'
];

const STAGE_LABELS: Record<OpportunityStage, string> = {
  'prospecting': 'Prospecting',
  'qualification': 'Qualification',
  'proposal': 'Proposal',
  'negotiation': 'Negotiation',
  'closed-won': 'Closed Won',
  'closed-lost': 'Closed Lost'
};

const STAGE_COLORS: Record<OpportunityStage, string> = {
  'prospecting': 'bg-gray-100 text-gray-800',
  'qualification': 'bg-blue-100 text-blue-800',
  'proposal': 'bg-yellow-100 text-yellow-800',
  'negotiation': 'bg-orange-100 text-orange-800',
  'closed-won': 'bg-green-100 text-green-800',
  'closed-lost': 'bg-red-100 text-red-800'
};

export const OpportunityDetailPanel: React.FC<OpportunityDetailPanelProps> = ({
  opportunity,
  isOpen,
  onClose,
  onOpportunityUpdate
}) => {
  const [editingField, setEditingField] = useState<string | null>(null);
  const [editValues, setEditValues] = useState<Partial<Opportunity>>({});
  const [errors, setErrors] = useState<string[]>([]);
  const [isSaving, setIsSaving] = useState(false);

  const handleEditStart = (field: keyof Opportunity, value: any) => {
    setEditingField(field);
    setEditValues({ [field]: value });
    setErrors([]);
  };

  const handleEditCancel = () => {
    setEditingField(null);
    setEditValues({});
    setErrors([]);
  };

  const handleEditSave = async () => {
    if (!opportunity || !editingField) return;

    setIsSaving(true);
    try {
      await onOpportunityUpdate(opportunity.id, editValues);
      setEditingField(null);
      setEditValues({});
      setErrors([]);
    } catch (error) {
      console.error('Failed to update opportunity:', error);
      setErrors(['Failed to update opportunity. Please try again.']);
    } finally {
      setIsSaving(false);
    }
  };

  const handleInputChange = (field: keyof Opportunity, value: any) => {
    setEditValues(prev => ({ ...prev, [field]: value }));
  };

  const handleAdvanceStage = async () => {
    if (!opportunity) return;

    const currentIndex = OPPORTUNITY_STAGES.indexOf(opportunity.stage);
    if (currentIndex < OPPORTUNITY_STAGES.length - 1) {
      const nextStage = OPPORTUNITY_STAGES[currentIndex + 1];
      await onOpportunityUpdate(opportunity.id, { stage: nextStage });
    }
  };

  const getCurrentStageIndex = () => {
    if (!opportunity) return 0;
    return OPPORTUNITY_STAGES.indexOf(opportunity.stage);
  };

  const formatCurrency = (amount?: number) => {
    if (!amount) return 'Not specified';
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    }).format(amount);
  };

  if (!isOpen || !opportunity) return null;

  return (
    <div className="fixed inset-y-0 right-0 z-50 w-96 bg-white dark:bg-gray-800 shadow-xl border-l border-gray-200 dark:border-gray-700 overflow-y-auto">
      <div className="p-6">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl font-semibold text-gray-900 dark:text-white">Opportunity Details</h2>
          <Button variant="ghost" size="sm" onClick={onClose}>
            <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </Button>
        </div>

        {/* Error Messages */}
        {errors.length > 0 && (
          <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-md">
            <div className="flex">
              <svg className="h-5 w-5 text-red-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.732 16.5c-.77.833.192 2.5 1.732 2.5z" />
              </svg>
              <div className="ml-3">
                <ul className="text-sm text-red-700">
                  {errors.map((error, index) => (
                    <li key={index}>{error}</li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        )}

        {/* Stage Progress */}
        <div className="mb-8">
          <h3 className="text-sm font-medium text-gray-700 mb-4">Sales Pipeline Progress</h3>
          <div className="space-y-3">
            {OPPORTUNITY_STAGES.map((stage, index) => {
              const isCompleted = index <= getCurrentStageIndex();
              const isCurrent = index === getCurrentStageIndex();
              
              return (
                <div key={stage} className="flex items-center">
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-medium ${
                    isCompleted 
                      ? 'bg-green-500 text-white' 
                      : isCurrent 
                        ? 'bg-blue-500 text-white' 
                        : 'bg-gray-200 text-gray-500'
                  }`}>
                    {isCompleted ? (
                      <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                      </svg>
                    ) : (
                      index + 1
                    )}
                  </div>
                  <div className="ml-3 flex-1">
                    <div className={`text-sm font-medium ${
                      isCurrent ? 'text-blue-600' : isCompleted ? 'text-green-600' : 'text-gray-500'
                    }`}>
                      {STAGE_LABELS[stage]}
                    </div>
                    {isCurrent && (
                      <div className="text-xs text-blue-500">Current Stage</div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Opportunity Information */}
        <div className="space-y-6">
          {/* Name */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Opportunity Name</label>
            {editingField === 'name' ? (
              <div className="space-y-2">
                <Input
                  value={editValues.name || ''}
                  onChange={(e) => handleInputChange('name', e.target.value)}
                />
                <div className="flex space-x-2">
                  <Button size="sm" onClick={handleEditSave} loading={isSaving}>
                    Save
                  </Button>
                  <Button size="sm" variant="secondary" onClick={handleEditCancel}>
                    Cancel
                  </Button>
                </div>
              </div>
            ) : (
              <div 
                className="p-2 border border-transparent hover:border-gray-300 rounded cursor-pointer"
                onClick={() => handleEditStart('name', opportunity.name)}
              >
                <span className="text-lg font-medium text-gray-900">{opportunity.name}</span>
                <svg className="inline h-4 w-4 ml-2 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                </svg>
              </div>
            )}
          </div>

          {/* Account Name */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Account</label>
            {editingField === 'accountName' ? (
              <div className="space-y-2">
                <Input
                  value={editValues.accountName || ''}
                  onChange={(e) => handleInputChange('accountName', e.target.value)}
                />
                <div className="flex space-x-2">
                  <Button size="sm" onClick={handleEditSave} loading={isSaving}>
                    Save
                  </Button>
                  <Button size="sm" variant="secondary" onClick={handleEditCancel}>
                    Cancel
                  </Button>
                </div>
              </div>
            ) : (
              <div 
                className="p-2 border border-transparent hover:border-gray-300 rounded cursor-pointer"
                onClick={() => handleEditStart('accountName', opportunity.accountName)}
              >
                <span className="text-gray-900">{opportunity.accountName}</span>
                <svg className="inline h-4 w-4 ml-2 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                </svg>
              </div>
            )}
          </div>

          {/* Amount */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Amount</label>
            {editingField === 'amount' ? (
              <div className="space-y-2">
                <Input
                  type="number"
                  value={editValues.amount || ''}
                  onChange={(e) => handleInputChange('amount', Number(e.target.value))}
                  placeholder="Enter amount"
                />
                <div className="flex space-x-2">
                  <Button size="sm" onClick={handleEditSave} loading={isSaving}>
                    Save
                  </Button>
                  <Button size="sm" variant="secondary" onClick={handleEditCancel}>
                    Cancel
                  </Button>
                </div>
              </div>
            ) : (
              <div 
                className="p-2 border border-transparent hover:border-gray-300 rounded cursor-pointer"
                onClick={() => handleEditStart('amount', opportunity.amount)}
              >
                <span className="text-lg font-medium text-gray-900">
                  {formatCurrency(opportunity.amount)}
                </span>
                <svg className="inline h-4 w-4 ml-2 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                </svg>
              </div>
            )}
          </div>

          {/* Current Stage */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Current Stage</label>
            <div className="flex items-center space-x-3">
              <span className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium ${STAGE_COLORS[opportunity.stage]}`}>
                {STAGE_LABELS[opportunity.stage]}
              </span>
              {opportunity.stage !== 'closed-won' && opportunity.stage !== 'closed-lost' && (
                <Button size="sm" onClick={handleAdvanceStage} className="bg-green-700 hover:bg-green-800 focus:ring-green-500 dark:bg-green-600 dark:hover:bg-green-700 shadow-sm">
                  Advance Stage
                </Button>
              )}
            </div>
          </div>

          {/* ID */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Opportunity ID</label>
            <div className="p-2 border border-transparent rounded">
              <span className="text-sm text-gray-500 font-mono">{opportunity.id}</span>
            </div>
          </div>
        </div>

        {/* Actions */}
        <div className="mt-8 pt-6 border-t border-gray-200">
          <div className="space-y-3">
            {opportunity.stage === 'closed-won' && (
              <div className="p-3 bg-green-50 border border-green-200 rounded-md">
                <div className="flex items-center">
                  <svg className="h-5 w-5 text-green-400 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                  <span className="text-sm font-medium text-green-800">Opportunity Won!</span>
                </div>
              </div>
            )}
            
            {opportunity.stage === 'closed-lost' && (
              <div className="p-3 bg-red-50 border border-red-200 rounded-md">
                <div className="flex items-center">
                  <svg className="h-5 w-5 text-red-400 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2m7-2a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                  <span className="text-sm font-medium text-red-800">Opportunity Lost</span>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
