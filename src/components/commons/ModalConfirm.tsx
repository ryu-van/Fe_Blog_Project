import * as React from 'react';
import { Check, Plus, Trash2, AlertTriangle } from 'lucide-react';

export interface ModalConfirmProps {
  type: 'create' | 'update' | 'delete';
  message: string;
  isOpen: boolean;
  onConfirm: () => void;
  onCancel: () => void;
  title?: string;
}

const ModalConfirm: React.FC<ModalConfirmProps> = ({
  type,
  message,
  isOpen,
  onConfirm,
  onCancel,
  title = 'Xác nhận',
}) => {
  if (!isOpen) return null;

  const getTypeConfig = () => {
    switch (type) {
      case 'create':
        return {
          confirmText: 'Tạo mới',
          confirmClass: 'bg-blue-600 hover:bg-blue-700 text-white',
          icon: <Plus className="w-5 h-5 text-blue-600" />,
        };
      case 'update':
        return {
          confirmText: 'Cập nhật',
          confirmClass: 'bg-green-600 hover:bg-green-700 text-white',
          icon: <Check className="w-5 h-5 text-green-600" />,
        };
      case 'delete':
        return {
          confirmText: 'Xóa',
          confirmClass: 'bg-red-600 hover:bg-red-700 text-white',
          icon: <Trash2 className="w-5 h-5 text-red-600" />,
        };
      default:
        return {
          confirmText: 'Xác nhận',
          confirmClass: 'bg-gray-600 hover:bg-gray-700 text-white',
          icon: <AlertTriangle className="w-5 h-5 text-yellow-600" />,
        };
    }
  };

  const config = getTypeConfig();

  return (
    <div className="fixed inset-0 z-50 bg-black bg-opacity-50 flex items-center justify-center">
      <div className="bg-white rounded-lg shadow-xl w-full max-w-md mx-4 border border-gray-200">
        <div className="p-6">
          {/* Header */}
          <div className="flex items-center mb-4 gap-3">
            <div className="flex items-center justify-center w-10 h-10 rounded-full bg-gray-100">
              {config.icon}
            </div>
            <h3 className="text-lg font-semibold text-gray-900">{title}</h3>
          </div>

          {/* Message */}
          <p className="text-gray-700 mb-6 leading-relaxed">{message}</p>

          {/* Actions */}
          <div className="flex justify-end gap-3 pt-2 border-t border-gray-100 pt-4">
            <button
              onClick={onCancel}
              className="px-4 py-2 rounded-md bg-gray-100 text-gray-700 hover:bg-gray-200 transition shadow-sm"
            >
              Hủy
            </button>
            <button
              onClick={onConfirm}
              className={`px-4 py-2 rounded-md font-medium transition shadow-sm ${config.confirmClass}`}
            >
              {config.confirmText}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ModalConfirm;
