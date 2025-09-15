import React, { useState, useEffect } from 'react';
import { Modal } from '../ui/Modal';
import { Button } from '../ui/Button';
import { Input } from '../ui/Input';
import type { Lead, Opportunity } from '../../types';

interface ConvertToOpportunityModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConvert: (opportunity: Omit<Opportunity, 'id' | 'createdAt' | 'updatedAt'>) => Promise<Opportunity>;
  onSuccess?: () => void;
  lead: Lead | null;
}

export const ConvertToOpportunityModal: React.FC<ConvertToOpportunityModalProps> = ({
  isOpen,
  onClose,
  lead,
  onConvert,
  onSuccess,
}) => {
  const [formData, setFormData] = useState({
    name: '',
    amount: '',
    notes: '',
  });
  const [isConverting, setIsConverting] = useState(false);

  useEffect(() => {
    if (lead) {
      // Generate default opportunity name based on lead
      const defaultName = `${lead.company} - ${lead.name}`;
      setFormData({
        name: defaultName,
        amount: '',
        notes: `Converted from lead: ${lead.name} (${lead.company})`,
      });
    }
  }, [lead]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (lead) {
      setIsConverting(true);
      try {
        const opportunity = {
          name: formData.name,
          stage: 'prospecting' as const,
          amount: formData.amount ? parseFloat(formData.amount) : undefined,
          accountName: lead.company,
          leadId: lead.id,
          notes: formData.notes || undefined,
        };
        await onConvert(opportunity);
        
        // Show loading for additional time to simulate processing
        await new Promise(resolve => setTimeout(resolve, 1500));
        
        onClose();
        onSuccess?.();
      } catch (error) {
        console.error('Failed to convert lead:', error);
      } finally {
        setIsConverting(false);
      }
    }
  };

  if (!lead) return null;

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Convert Lead to Opportunity" size="md">
      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Lead Information Display */}
        <div className="bg-gray-50 dark:bg-gray-800 p-4 rounded-lg">
          <h4 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Converting Lead:</h4>
          <div className="space-y-1 text-sm">
            <div><span className="font-medium">Name:</span> {lead.name}</div>
            <div><span className="font-medium">Company:</span> {lead.company}</div>
            <div><span className="font-medium">Email:</span> {lead.email}</div>
            <div><span className="font-medium">Score:</span> {lead.score}/100</div>
          </div>
        </div>

        {/* Opportunity Details */}
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              Opportunity Name *
            </label>
            <Input
              type="text"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              placeholder="Enter opportunity name"
              required
            />
            <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
              This will be the name of your opportunity in the pipeline
            </p>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              Estimated Amount
            </label>
            <Input
              type="number"
              value={formData.amount}
              onChange={(e) => setFormData({ ...formData, amount: e.target.value })}
              placeholder="0.00"
              min="0"
              step="0.01"
            />
            <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
              Optional: Enter the estimated deal value
            </p>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              Notes
            </label>
            <textarea
              value={formData.notes}
              onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
              placeholder="Add any additional notes about this opportunity..."
              className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white"
              rows={3}
            />
          </div>
        </div>

        {/* Conversion Info */}
        <div className="bg-blue-50 dark:bg-blue-900/20 p-4 rounded-lg">
          <div className="flex items-start">
            <div className="flex-shrink-0">
              <svg className="h-5 w-5 text-blue-400" viewBox="0 0 20 20" fill="currentColor">
                <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
              </svg>
            </div>
            <div className="ml-3">
              <h3 className="text-sm font-medium text-blue-800 dark:text-blue-200">
                What happens next?
              </h3>
              <div className="mt-2 text-sm text-blue-700 dark:text-blue-300">
                <ul className="list-disc list-inside space-y-1">
                  <li>A new opportunity will be created in "prospecting" stage</li>
                  <li>You'll be redirected to the opportunities page</li>
                </ul>
              </div>
            </div>
          </div>
        </div>

        <div className="flex justify-end space-x-3 pt-4">
          <Button
            type="button"
            variant="secondary"
            onClick={onClose}
          >
            Cancel
          </Button>
          <Button type="submit" loading={isConverting} disabled={isConverting}>
            {isConverting ? 'Converting...' : 'Convert to Opportunity'}
          </Button>
        </div>
      </form>
    </Modal>
  );
};
