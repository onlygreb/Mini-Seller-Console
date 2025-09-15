import React, { useState } from 'react';
import { Modal } from '../ui/Modal';
import { Button } from '../ui/Button';
import { Input } from '../ui/Input';
import type { Opportunity, OpportunityStage } from '../../types';

interface AdvanceStageModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAdvanceStage: (comment?: string) => void;
  opportunity: Opportunity | null;
  nextStage: OpportunityStage | null;
  isUpdating: boolean;
}

export const AdvanceStageModal: React.FC<AdvanceStageModalProps> = ({
  isOpen,
  onClose,
  onAdvanceStage,
  opportunity,
  nextStage,
  isUpdating
}) => {
  const [comment, setComment] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onAdvanceStage(comment.trim() || undefined);
    setComment('');
  };

  const handleClose = () => {
    onClose();
    setComment('');
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={handleClose}
      title="Advance Stage"
      size="md"
    >
      {opportunity && nextStage && (
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="bg-gray-50 dark:bg-gray-700 p-4 rounded-lg">
            <h4 className="font-medium text-gray-900 dark:text-white mb-2">Stage Advancement</h4>
            <p className="text-sm text-gray-600 dark:text-gray-400">
              <strong>Opportunity:</strong> {opportunity.name}<br />
              <strong>Current Stage:</strong> {opportunity.stage.replace('-', ' ')}<br />
              <strong>Next Stage:</strong> {nextStage.replace('-', ' ')}
            </p>
          </div>
          
          <Input
            label="Comment (Optional)"
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            placeholder="Add a comment about advancing to the next stage..."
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
            >
              {isUpdating ? 'Advancing...' : `Advance to ${nextStage.replace('-', ' ')}`}
            </Button>
          </div>
        </form>
      )}
    </Modal>
  );
};
