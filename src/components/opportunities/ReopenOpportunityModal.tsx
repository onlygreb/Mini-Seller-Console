import React, { useState } from 'react';
import { Modal } from '../ui/Modal';
import { Button } from '../ui/Button';
import { Input } from '../ui/Input';
import type { Opportunity } from '../../types';

interface ReopenOpportunityModalProps {
  isOpen: boolean;
  onClose: () => void;
  onReopenOpportunity: (comment?: string) => void;
  opportunity: Opportunity | null;
  isUpdating: boolean;
}

export const ReopenOpportunityModal: React.FC<ReopenOpportunityModalProps> = ({
  isOpen,
  onClose,
  onReopenOpportunity,
  opportunity,
  isUpdating
}) => {
  const [comment, setComment] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onReopenOpportunity(comment.trim() || undefined);
    setComment('');
    onClose();
  };

  const handleClose = () => {
    onClose();
    setComment('');
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={handleClose}
      title="Reopen Opportunity"
      size="md"
    >
      {opportunity && (
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="bg-blue-50 dark:bg-blue-900/20 p-4 rounded-lg">
            <div className="flex items-center">
              <svg className="w-5 h-5 text-blue-600 dark:text-blue-400 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              <h4 className="font-medium text-blue-900 dark:text-blue-100">Reopen Opportunity</h4>
            </div>
            <p className="text-sm text-blue-700 dark:text-blue-300 mt-2">
              This opportunity will be reopened as a new prospecting opportunity. All previous activity history will be preserved.
            </p>
          </div>
          
          <div className="bg-gray-50 dark:bg-gray-700 p-4 rounded-lg">
            <h4 className="font-medium text-gray-900 dark:text-white mb-2">Current Opportunity</h4>
            <p className="text-sm text-gray-600 dark:text-gray-400">
              <strong>Name:</strong> {opportunity.name}<br />
              <strong>Account:</strong> {opportunity.accountName}<br />
              <strong>Current Stage:</strong> {opportunity.stage.replace('-', ' ')}<br />
              <strong>Amount:</strong> {opportunity.amount ? `$${opportunity.amount.toLocaleString()}` : 'Not specified'}
            </p>
          </div>
          
          <Input
            label="Reopen Comment (Optional)"
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            placeholder="Add a comment about reopening this opportunity..."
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
              variant="primary"
            >
              {isUpdating ? 'Reopening...' : 'Reopen Opportunity'}
            </Button>
          </div>
        </form>
      )}
    </Modal>
  );
};
