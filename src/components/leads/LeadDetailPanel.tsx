import React, { useState } from 'react';
import type { Lead, LeadStatus } from '../../types';
import { Button } from '../ui/Button';
import { Input } from '../ui/Input';
import { Select } from '../ui/Select';
import { validateLeadData } from '../../utils/validation';

interface LeadDetailPanelProps {
  lead: Lead | null;
  isOpen: boolean;
  onClose: () => void;
  onLeadUpdate: (leadId: string, updates: Partial<Lead>) => Promise<void>;
  onConvertToOpportunity: (lead: Lead) => void;
}

const LEAD_STATUS_OPTIONS = [
  { value: 'new', label: 'New' },
  { value: 'contacted', label: 'Contacted' },
  { value: 'qualified', label: 'Qualified' },
  { value: 'unqualified', label: 'Unqualified' }
];

export const LeadDetailPanel: React.FC<LeadDetailPanelProps> = ({
  lead,
  isOpen,
  onClose,
  onLeadUpdate,
  onConvertToOpportunity
}) => {
  const [editingField, setEditingField] = useState<string | null>(null);
  const [editValues, setEditValues] = useState<Partial<Lead>>({});
  const [errors, setErrors] = useState<string[]>([]);
  const [isSaving, setIsSaving] = useState(false);
  const [isConverting, setIsConverting] = useState(false);

  const handleEditStart = (field: keyof Lead, value: string) => {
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
    if (!lead || !editingField) return;

    const validationErrors = validateLeadData(editValues);
    if (validationErrors.length > 0) {
      setErrors(validationErrors);
      return;
    }

    setIsSaving(true);
    try {
      await onLeadUpdate(lead.id, editValues);
      setEditingField(null);
      setEditValues({});
      setErrors([]);
    } catch (error) {
      console.error('Failed to update lead:', error);
      setErrors(['Failed to update lead. Please try again.']);
    } finally {
      setIsSaving(false);
    }
  };

  const handleInputChange = (field: keyof Lead, value: string) => {
    setEditValues(prev => ({ ...prev, [field]: value }));
  };

  const handleConvert = async () => {
    if (!lead) return;
    
    setIsConverting(true);
    try {
      // Simulate API call delay
      await new Promise(resolve => setTimeout(resolve, 1500));
      onConvertToOpportunity(lead);
    } catch (error) {
      console.error('Failed to convert lead:', error);
    } finally {
      setIsConverting(false);
    }
  };

  const getStatusBadgeColor = (status: LeadStatus) => {
    switch (status) {
      case 'new': return 'bg-blue-100 text-blue-800';
      case 'contacted': return 'bg-yellow-100 text-yellow-800';
      case 'qualified': return 'bg-green-100 text-green-800';
      case 'unqualified': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  if (!isOpen || !lead) return null;

  return (
    <div className="fixed top-0 right-0 h-screen w-96 bg-white dark:bg-gray-800 shadow-xl border-l border-gray-200 dark:border-gray-700 overflow-y-auto z-40">
      <div className="p-6 pt-20">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl font-semibold text-gray-900 dark:text-white">Lead Details</h2>
          <Button variant="ghost" size="sm" onClick={onClose}>
            <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </Button>
        </div>

        {/* Error Messages */}
        {errors.length > 0 && (
          <div className="mb-4 p-3 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-md">
            <div className="flex">
              <svg className="h-5 w-5 text-red-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.732 16.5c-.77.833.192 2.5 1.732 2.5z" />
              </svg>
              <div className="ml-3">
                <ul className="text-sm text-red-700 dark:text-red-400">
                  {errors.map((error, index) => (
                    <li key={index}>{error}</li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        )}

        {/* Lead Information */}
        <div className="space-y-6">
          {/* Name */}
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Name</label>
            {editingField === 'name' ? (
              <div className="space-y-2">
                <Input
                  value={editValues.name || ''}
                  onChange={(e) => handleInputChange('name', e.target.value)}
                  error={errors.some(e => e.includes('Name')) ? 'Invalid name' : undefined}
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
                className="p-2 border border-transparent hover:border-gray-300 dark:hover:border-gray-600 rounded cursor-pointer"
                onClick={() => handleEditStart('name', lead.name)}
              >
                <span className="text-lg font-medium text-gray-900 dark:text-white">{lead.name}</span>
                <svg className="inline h-4 w-4 ml-2 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                </svg>
              </div>
            )}
          </div>

          {/* Company */}
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Company</label>
            <div className="p-2 border border-transparent rounded">
              <span className="text-gray-900 dark:text-white">{lead.company}</span>
            </div>
          </div>

          {/* Email */}
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Email</label>
            {editingField === 'email' ? (
              <div className="space-y-2">
                <Input
                  type="email"
                  value={editValues.email || ''}
                  onChange={(e) => handleInputChange('email', e.target.value)}
                  error={errors.some(e => e.includes('email')) ? 'Invalid email' : undefined}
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
                className="p-2 border border-transparent hover:border-gray-300 dark:hover:border-gray-600 rounded cursor-pointer"
                onClick={() => handleEditStart('email', lead.email)}
              >
                <span className="text-gray-900 dark:text-white">{lead.email}</span>
                <svg className="inline h-4 w-4 ml-2 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                </svg>
              </div>
            )}
          </div>

          {/* Source */}
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Source</label>
            <div className="p-2 border border-transparent rounded">
              <span className="text-gray-900 dark:text-white">{lead.source}</span>
            </div>
          </div>

          {/* Score */}
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Score</label>
            <div className="p-2 border border-transparent rounded">
              <div className="flex items-center">
                <span className="text-lg font-medium text-gray-900 dark:text-white mr-3">{lead.score}</span>
                <div className="flex-1 bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                  <div 
                    className="bg-blue-600 h-2 rounded-full" 
                    style={{ width: `${lead.score}%` }}
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Status */}
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Status</label>
            {editingField === 'status' ? (
              <div className="space-y-2">
                <Select
                  options={LEAD_STATUS_OPTIONS}
                  value={editValues.status || lead.status}
                  onChange={(e) => handleInputChange('status', e.target.value)}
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
                className="p-2 border border-transparent hover:border-gray-300 dark:hover:border-gray-600 rounded cursor-pointer"
                onClick={() => handleEditStart('status', lead.status)}
              >
                <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusBadgeColor(lead.status)}`}>
                  {lead.status}
                </span>
                <svg className="inline h-4 w-4 ml-2 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                </svg>
              </div>
            )}
          </div>
        </div>

        {/* Actions */}
        <div className="mt-8 pt-6 border-t border-gray-200 dark:border-gray-700">
          <Button
            onClick={handleConvert}
            className="w-full"
            disabled={lead.status !== 'qualified' || isConverting}
            loading={isConverting}
          >
            {isConverting ? 'Converting...' : 'Convert to Opportunity'}
          </Button>
          {lead.status !== 'qualified' && (
            <p className="mt-2 text-xs text-gray-500 dark:text-gray-400 text-center">
              Lead must be qualified to convert to opportunity
            </p>
          )}
        </div>
      </div>
    </div>
  );
};
