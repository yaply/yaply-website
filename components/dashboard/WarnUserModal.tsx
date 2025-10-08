"use client";

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { AlertTriangle, User } from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogClose,
} from "@/components/ui/dialog";

interface WarnUserModalProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  username: string;
  user_id?: string;
  onWarnUser: (reason: string, commentAction: 'no-change' | 'delete') => void;
}

const WarnUserModal = ({ isOpen, onOpenChange, username, onWarnUser }: WarnUserModalProps) => {
  const [reason, setReason] = useState('');
  const [commentAction, setCommentAction] = useState<'no-change' | 'delete'>('no-change');

  const handleWarn = () => {
    onWarnUser(reason, commentAction);
    handleClose();
  };

  const handleClose = () => {
    setReason('');
    setCommentAction('no-change');
    onOpenChange(false);
  };

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg w-[95vw] max-h-[95vh] flex flex-col rounded-lg">
        <DialogHeader className="pb-2">
          <DialogTitle className="flex items-center gap-2 text-base sm:text-lg">
            <AlertTriangle className="h-4 w-4 sm:h-5 sm:w-5 text-yellow-600" />
            Warn User
          </DialogTitle>
          <DialogDescription className="text-sm">
            Send a warning to this user about their comment behavior
          </DialogDescription>
        </DialogHeader>

        <div className="flex-1 overflow-y-auto py-2 px-1 space-y-4">
          {/* User Info Section */}
          <div className="p-3 bg-muted/50 rounded-md border">
            <div className="flex items-center gap-3">
              {/* User Avatar */}
              <div className="flex-shrink-0">
                <div className="w-10 h-10 sm:w-12 sm:h-12 bg-gradient-to-br from-yellow-500 to-orange-600 rounded-full flex items-center justify-center">
                  <User className="w-5 h-5 sm:w-6 sm:h-6 text-white" />
                </div>
              </div>
              
              {/* User Details */}
              <div className="flex-1 min-w-0">
                <h4 className="text-sm font-medium mb-1">User Information:</h4>
                <div className="space-y-0.5 text-xs sm:text-sm">
                  <p className="truncate"><strong>User:</strong> @{username}</p>
                </div>
              </div>
            </div>
          </div>

          {/* Warning Description */}
          <div className="p-3 bg-yellow-50 dark:bg-yellow-950/30 rounded-md border border-yellow-200 dark:border-yellow-800">
            <p className="text-xs sm:text-sm text-yellow-800 dark:text-yellow-200">
              <strong>Warning:</strong> This will notify the user that their comment behavior needs improvement. 
              The warning will be recorded in their moderation history.

              💡 You can also setup an automated punishment every X amount of warnings via the settings.
            </p>
          </div>

          {/* Action for this comment */}
          <div className="space-y-2">
            <label className="text-sm font-medium">Action for this comment:</label>
            <Select value={commentAction} onValueChange={(value: 'no-change' | 'delete') => setCommentAction(value)}>
              <SelectTrigger className="h-9">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="no-change">No Change - Keep comment</SelectItem>
                <SelectItem value="delete">Delete - Remove this comment</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Reason Section */}
          <div className="space-y-2">
            <label htmlFor="warn-reason" className="text-sm font-medium">
              Reason for warning:
              <span className="text-red-500 ml-1">*</span>
            </label>
            <Textarea
              id="warn-reason"
              placeholder="Explain why you are warning this user about their comment behavior..."
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              className="min-h-[60px] sm:min-h-[80px] text-sm focus:ring-offset-0"
            />
            <p className="text-xs text-muted-foreground">
              This message will be sent to the user as part of their warning notification.
            </p>
          </div>
        </div>

        <DialogFooter className="flex-col sm:flex-row gap-2 pt-4 border-t">
          <DialogClose asChild>
            <Button variant="outline" onClick={handleClose} className="w-full sm:w-auto order-2 sm:order-1">
              Cancel
            </Button>
          </DialogClose>
          <Button 
            onClick={handleWarn}
            disabled={!reason.trim()}
            className="w-full sm:w-auto order-1 sm:order-2 bg-yellow-600 hover:bg-yellow-700"
          >
            <AlertTriangle className="mr-1.5 h-3 w-3 sm:h-4 sm:w-4" />
            <span className="hidden sm:inline">Send Warning</span>
            <span className="sm:hidden">Warn</span>
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default WarnUserModal;