import React from 'react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from '@/components/ui/button';
import { CheckCircle, Trash2, AlertTriangle } from 'lucide-react';

interface BulkActionModalProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  action: 'approve' | 'delete' | null;
  selectedCount: number;
  pendingCount?: number;
  onConfirm: () => void;
}

const BulkActionModal: React.FC<BulkActionModalProps> = ({
  isOpen,
  onOpenChange,
  action,
  selectedCount,
  pendingCount = 0,
  onConfirm,
}) => {
  if (!action) return null;

  const isApprove = action === 'approve';
  const isDelete = action === 'delete';

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            {isApprove && <CheckCircle className="h-5 w-5 text-green-600" />}
            {isDelete && <Trash2 className="h-5 w-5 text-red-600" />}
            Bulk {isApprove ? 'Approve' : 'Delete'} Comments
          </DialogTitle>
          <DialogDescription asChild>
            <div className="space-y-2">
              <p>
                You are about to {isApprove ? 'approve' : 'delete'} <strong>{selectedCount}</strong> comment{selectedCount !== 1 ? 's' : ''}.
              </p>
              {isApprove && pendingCount > 0 && (
                <p className="text-sm text-muted-foreground">
                  ({pendingCount} of these {pendingCount === 1 ? 'is' : 'are'} currently pending approval)
                </p>
              )}
              <div className="flex items-start gap-2 p-3 bg-yellow-50 border border-yellow-200 rounded-md dark:bg-yellow-900/20 dark:border-yellow-800">
                <AlertTriangle className="h-4 w-4 text-yellow-600 mt-0.5 flex-shrink-0" />
                <p className="text-sm text-yellow-800 dark:text-yellow-200">
                  This action cannot be undone. Are you sure you want to continue?
                </p>
              </div>
            </div>
          </DialogDescription>
        </DialogHeader>
        <DialogFooter className="flex-col sm:flex-row gap-2">
          <Button
            variant="outline"
            onClick={() => onOpenChange(false)}
            className="w-full sm:w-auto"
          >
            Cancel
          </Button>
          <Button
            variant={isApprove ? "default" : "destructive"}
            onClick={() => {
              onConfirm();
              onOpenChange(false);
            }}
            className="w-full sm:w-auto"
          >
            {isApprove && <CheckCircle className="mr-1.5 h-4 w-4" />}
            {isDelete && <Trash2 className="mr-1.5 h-4 w-4" />}
            {isApprove ? 'Approve' : 'Delete'} {selectedCount} Comment{selectedCount !== 1 ? 's' : ''}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default BulkActionModal;