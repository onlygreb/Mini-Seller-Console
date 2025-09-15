import React, { useState } from 'react';
import type { Lead, LeadStatus } from '../../types';
import { Modal } from '../ui/Modal';
import { Button } from '../ui/Button';
import { Input } from '../ui/Input';
import { Select } from '../ui/Select';
import { validateLeadData } from '../../utils/validation';

interface AddLeadModalProps {
  isOpen: boolean;
  onClose: () => void;
  onCreate: (lead: Omit<Lead, 'id'>) => Promise<void>;
}

const LEAD_STATUS_OPTIONS = [
  { value: 'new', label: 'New' },
  { value: 'contacted', label: 'Contacted' },
  { value: 'qualified', label: 'Qualified' },
  { value: 'unqualified', label: 'Unqualified' }
];

const LEAD_SOURCE_OPTIONS = [
  { value: 'Website', label: 'Website' },
  { value: 'Referral', label: 'Referral' },
  { value: 'LinkedIn', label: 'LinkedIn' },
  { value: 'Cold Call', label: 'Cold Call' },
  { value: 'Trade Show', label: 'Trade Show' },
  { value: 'Email Campaign', label: 'Email Campaign' },
  { value: 'Social Media', label: 'Social Media' }
];

export const AddLeadModal: React.FC<AddLeadModalProps> = ({
  isOpen,
  onClose,
  onCreate
}) => {
  const [formData, setFormData] = useState({
    name: '',
    company: '',
    email: '',
    source: 'Website',
    score: '',
    status: 'new' as LeadStatus
  });
  const [errors, setErrors] = useState<string[]>([]);
  const [isCreating, setIsCreating] = useState(false);

  React.useEffect(() => {
    if (isOpen) {
      // Reset form when modal opens
      setFormData({
        name: '',
        company: '',
        email: '',
        source: 'Website',
        score: '',
        status: 'new'
      });
      setErrors([]);
    }
  }, [isOpen]);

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
      newErrors.push('Name is required');
    }

    if (!formData.company.trim()) {
      newErrors.push('Company is required');
    }

    if (!formData.email.trim()) {
      newErrors.push('Email is required');
    }

    if (!formData.source.trim()) {
      newErrors.push('Source is required');
    }

    if (!formData.score.trim()) {
      newErrors.push('Score is required');
    }

    if (formData.score && (isNaN(Number(formData.score)) || Number(formData.score) < 0 || Number(formData.score) > 100)) {
      newErrors.push('Score must be a number between 0 and 100');
    }

    // Additional validation using existing utility
    const validationErrors = validateLeadData({
      name: formData.name,
      company: formData.company,
      email: formData.email
    });
    newErrors.push(...validationErrors);

    return newErrors;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    const validationErrors = validateForm();
    if (validationErrors.length > 0) {
      setErrors(validationErrors);
      return;
    }

    setIsCreating(true);
    try {
      const leadData: Omit<Lead, 'id'> = {
        name: formData.name.trim(),
        company: formData.company.trim(),
        email: formData.email.trim(),
        source: formData.source,
        score: Number(formData.score),
        status: formData.status
      };

      await onCreate(leadData);
      onClose();
    } catch (error) {
      console.error('Failed to create lead:', error);
      setErrors(['Failed to create lead. Please try again.']);
    } finally {
      setIsCreating(false);
    }
  };

  const handleClose = () => {
    if (!isCreating) {
      onClose();
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={handleClose} title="Add New Lead" size="md">
      <form onSubmit={handleSubmit} className="space-y-6">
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
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Input
            label="Name *"
            value={formData.name}
            onChange={(e) => handleInputChange('name', e.target.value)}
            error={errors.some(e => e.includes('Name')) ? 'Required' : undefined}
            placeholder="Enter lead name"
            required
          />

          <Input
            label="Company *"
            value={formData.company}
            onChange={(e) => handleInputChange('company', e.target.value)}
            error={errors.some(e => e.includes('Company')) ? 'Required' : undefined}
            placeholder="Enter company name"
            required
          />
        </div>

        <Input
          label="Email *"
          type="email"
          value={formData.email}
          onChange={(e) => handleInputChange('email', e.target.value)}
          error={errors.some(e => e.includes('Email')) ? 'Required' : undefined}
          placeholder="Enter email address"
          required
        />

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Select
            label="Source *"
            options={LEAD_SOURCE_OPTIONS}
            value={formData.source}
            onChange={(e) => handleInputChange('source', e.target.value)}
            error={errors.some(e => e.includes('Source')) ? 'Required' : undefined}
          />

          <Select
            label="Status"
            options={LEAD_STATUS_OPTIONS}
            value={formData.status}
            onChange={(e) => handleInputChange('status', e.target.value)}
          />
        </div>

        <Input
          label="Score *"
          type="number"
          value={formData.score}
          onChange={(e) => handleInputChange('score', e.target.value)}
          error={errors.some(e => e.includes('Score')) ? 'Must be 0-100' : undefined}
          placeholder="Enter score (0-100)"
          min="0"
          max="100"
          required
        />

        {/* Actions */}
        <div className="flex justify-end space-x-3 pt-4 border-t border-gray-200">
          <Button
            type="button"
            variant="secondary"
            onClick={handleClose}
            disabled={isCreating}
          >
            Cancel
          </Button>
          <Button
            type="submit"
            loading={isCreating}
          >
            Create Lead
          </Button>
        </div>
      </form>
    </Modal>
  );
};
