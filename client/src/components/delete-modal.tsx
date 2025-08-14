import { AlertTriangle } from "lucide-react";
import { Button } from "@/components/ui/button";

interface DeleteModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  isLoading?: boolean;
}

export function DeleteModal({ isOpen, onClose, onConfirm, isLoading = false }: DeleteModalProps) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50" data-testid="modal-delete">
      <div className="bg-white rounded-lg shadow-xl max-w-md w-full">
        <div className="p-6">
          <div className="flex items-center mb-4">
            <div className="mx-auto flex-shrink-0 flex items-center justify-center h-12 w-12 rounded-full bg-red-100">
              <AlertTriangle className="text-red-600" size={24} />
            </div>
          </div>
          <div className="text-center">
            <h3 className="text-lg font-medium text-slate-900 mb-2" data-testid="text-delete-title">
              Delete Record
            </h3>
            <p className="text-sm text-slate-600 mb-6" data-testid="text-delete-message">
              Are you sure you want to delete this record? This action cannot be undone.
            </p>
            <div className="flex items-center justify-center space-x-3">
              <Button
                variant="outline"
                onClick={onClose}
                disabled={isLoading}
                data-testid="button-cancel-delete"
              >
                Cancel
              </Button>
              <Button
                variant="destructive"
                onClick={onConfirm}
                disabled={isLoading}
                data-testid="button-confirm-delete"
              >
                {isLoading ? 'Deleting...' : 'Delete'}
              </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
