import React, { useState } from 'react';
import { Modal } from '../ui/Modal';
import { Button } from '../ui/Button';
import { Input } from '../ui/Input';
import { Select } from '../ui/Select';
import type { Opportunity, OpportunityStage } from '../../types';

interface CloseOpportunityModalProps {
  isOpen: boolean;
  onClose: () => void;
  onCloseOpportunity: (stage: 'closed-won' | 'closed-lost', comment?: string) => void;
  opportunity: Opportunity | null;
  isUpdating: boolean;
}

const closeStageOptions = [
  { value: 'closed-won', label: 'Closed Won' },
  { value: 'closed-lost', label: 'Closed Lost' },
];

export const CloseOpportunityModal: React.FC<CloseOpportunityModalProps> = ({
  isOpen,
  onClose,
  onCloseOpportunity,
  opportunity,
  isUpdating
}) => {
  const [selectedStage, setSelectedStage] = useState<'closed-won' | 'closed-lost'>('closed-won');
  const [comment, setComment] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onCloseOpportunity(selectedStage, comment.trim() || undefined);
    setComment('');
    setSelectedStage('closed-won');
  };

  const handleClose = () => {
    onClose();
    setComment('');
    setSelectedStage('closed-won');
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={handleClose}
      title="Close Opportunity"
      size="md"
    >
      {opportunity && (
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="bg-gray-50 dark:bg-gray-700 p-4 rounded-lg">
            <h4 className="font-medium text-gray-900 dark:text-white mb-2">Opportunity Details</h4>
            <p className="text-sm text-gray-600 dark:text-gray-400">
              <strong>Name:</strong> {opportunity.name}<br />
              <strong>Account:</strong> {opportunity.accountName}<br />
              <strong>Amount:</strong> {opportunity.amount ? `$${opportunity.amount.toLocaleString()}` : 'Not specified'}<br />
              <strong>Current Stage:</strong> {opportunity.stage.replace('-', ' ')}
            </p>
          </div>
          
          <Select
            label="Close as *"
            options={closeStageOptions}
            value={selectedStage}
            onChange={(e) => setSelectedStage(e.target.value as 'closed-won' | 'closed-lost')}
          />

          <Input
            label="Comment (Optional)"
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            placeholder="Add a comment about closing this opportunity..."
            helperText="This comment will be added to the opportunity history"
          />

          <div className="flex justify-end space-x-3 pt-4 border-t border-gray-200 dark:border-gray-700">
            <Button
              type="button"
              variant="secondary"
              onClick={handleClose}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={isUpdating}
              variant={selectedStage === 'closed-won' ? 'primary' : 'danger'}
            >
              {isUpdating ? 'Closing...' : `Close as ${selectedStage === 'closed-won' ? 'Won' : 'Lost'}`}
            </Button>
          </div>
        </form>
      )}
    </Modal>
  );
};
