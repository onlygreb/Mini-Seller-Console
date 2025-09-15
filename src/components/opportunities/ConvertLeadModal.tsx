import React, { useState } from 'react';
import type { Lead, Opportunity, OpportunityStage } from '../../types';
import { Modal } from '../ui/Modal';
import { Button } from '../ui/Button';
import { Input } from '../ui/Input';
import { Select } from '../ui/Select';

interface ConvertLeadModalProps {
  lead: Lead | null;
  isOpen: boolean;
  onClose: () => void;
  onConvert: (opportunity: Omit<Opportunity, 'id'>) => Promise<void>;
}

const OPPORTUNITY_STAGE_OPTIONS = [
  { value: 'prospecting', label: 'Prospecting' },
  { value: 'qualification', label: 'Qualification' },
  { value: 'proposal', label: 'Proposal' },
  { value: 'negotiation', label: 'Negotiation' },
  { value: 'closed-won', label: 'Closed Won' },
  { value: 'closed-lost', label: 'Closed Lost' }
];

export const ConvertLeadModal: React.FC<ConvertLeadModalProps> = ({
  lead,
  isOpen,
  onClose,
  onConvert
}) => {
  const [formData, setFormData] = useState({
    name: '',
    stage: 'prospecting' as OpportunityStage,
    amount: '',
    accountName: ''
  });
  const [errors, setErrors] = useState<string[]>([]);
  const [isConverting, setIsConverting] = useState(false);

  React.useEffect(() => {
    if (lead && isOpen) {
      setFormData({
        name: lead.name,
        stage: 'prospecting',
        amount: '',
        accountName: lead.company
      });
      setErrors([]);
    }
  }, [lead, isOpen]);

  const handleInputChange = (field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    // Clear errors when user starts typing
    if (errors.length > 0) {
      setErrors([]);
    }
  };

  const validateForm = () => {
    const newErrors: string[] = [];

    if (!formData.name.trim()) {
      newErrors.push('Opportunity name is required');
    }

    if (!formData.accountName.trim()) {
      newErrors.push('Account name is required');
    }

    if (formData.amount && isNaN(Number(formData.amount))) {
      newErrors.push('Amount must be a valid number');
    }

    if (formData.amount && Number(formData.amount) < 0) {
      newErrors.push('Amount must be positive');
    }

    return newErrors;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    const validationErrors = validateForm();
    if (validationErrors.length > 0) {
      setErrors(validationErrors);
      return;
    }

    setIsConverting(true);
    try {
      const opportunityData: Omit<Opportunity, 'id'> = {
        name: formData.name.trim(),
        stage: formData.stage,
        amount: formData.amount ? Number(formData.amount) : undefined,
        accountName: formData.accountName.trim(),
        leadId: lead?.id
      };

      await onConvert(opportunityData);
      onClose();
    } catch (error) {
      console.error('Failed to convert lead:', error);
      setErrors(['Failed to convert lead. Please try again.']);
    } finally {
      setIsConverting(false);
    }
  };

  const handleClose = () => {
    if (!isConverting) {
      onClose();
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={handleClose} title="Convert Lead to Opportunity" size="md">
      {lead && (
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Lead Information */}
          <div className="bg-gray-50 p-4 rounded-lg">
            <h4 className="text-sm font-medium text-gray-900 mb-2">Converting Lead:</h4>
            <div className="text-sm text-gray-600">
              <div><strong>Name:</strong> {lead.name}</div>
              <div><strong>Company:</strong> {lead.company}</div>
              <div><strong>Email:</strong> {lead.email}</div>
            </div>
          </div>

          {/* Error Messages */}
          {errors.length > 0 && (
            <div className="p-3 bg-red-50 border border-red-200 rounded-md">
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

          {/* Form Fields */}
          <div className="space-y-4">
            <Input
              label="Opportunity Name"
              value={formData.name}
              onChange={(e) => handleInputChange('name', e.target.value)}
              error={errors.some(e => e.includes('Opportunity name')) ? 'Required' : undefined}
              required
            />

            <Input
              label="Account Name"
              value={formData.accountName}
              onChange={(e) => handleInputChange('accountName', e.target.value)}
              error={errors.some(e => e.includes('Account name')) ? 'Required' : undefined}
              required
            />

            <Select
              label="Stage"
              options={OPPORTUNITY_STAGE_OPTIONS}
              value={formData.stage}
              onChange={(e) => handleInputChange('stage', e.target.value)}
            />

            <Input
              label="Amount (Optional)"
              type="number"
              value={formData.amount}
              onChange={(e) => handleInputChange('amount', e.target.value)}
              placeholder="Enter amount in USD"
              helperText="Leave empty if amount is not determined yet"
              error={errors.some(e => e.includes('Amount')) ? 'Invalid amount' : undefined}
            />
          </div>

          {/* Actions */}
          <div className="flex justify-end space-x-3 pt-4 border-t border-gray-200">
            <Button
              type="button"
              variant="secondary"
              onClick={handleClose}
              disabled={isConverting}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              loading={isConverting}
            >
              Convert to Opportunity
            </Button>
          </div>
        </form>
      )}
    </Modal>
  );
};
