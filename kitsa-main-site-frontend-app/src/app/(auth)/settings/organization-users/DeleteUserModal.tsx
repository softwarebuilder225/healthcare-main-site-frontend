import { DeleteOutlined, CloseOutlined } from "@ant-design/icons";
import Button from "@/components/ui/Button";

// Delete Confirmation Modal Component
export const DeleteConfirmModal = ({
  isOpen,
  onClose,
  onConfirm,
  userName,
  loading
}: {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  userName: string;
  loading: boolean;
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg max-w-md w-full overflow-hidden">
        {/* Modal Header */}
        <div className="flex items-center justify-between p-6 border-b">
          <h2 className="text-xl font-semibold text-red-600">Delete User</h2>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 transition-colors"
            disabled={loading}
          >
            <CloseOutlined className="text-lg" />
          </button>
        </div>

        {/* Modal Content */}
        <div className="p-6">
          <div className="text-center">
            <h3 className="text-lg font-medium text-gray-900 mb-2">
              Are you sure you want to delete this user?
            </h3>
            <p className="text-sm text-gray-500 mb-4">
              You are about to delete <span className="font-semibold">"{userName}"</span>.
              This action cannot be undone and will permanently remove the user from the system.
            </p>
          </div>
        </div>

        {/* Modal Footer */}
        <div className="flex justify-end gap-3 p-4 border-t bg-gray-50">
          <Button
            title="Cancel"
            variant="tertiary"
            size="large"
            onClick={onClose}
            disabled={loading}
          />
          <Button
            title={loading ? "Deleting..." : "Delete User"}
            variant="tertiary"
            size="large"
            onClick={onConfirm}
            disabled={loading}
          />
        </div>
      </div>
    </div>
  );
};