import React from 'react';
import { X } from 'lucide-react';

export interface ToastProps {
  type: 'info' | 'success' | 'error' | 'warning';
  message: string;
  onClose: () => void;
}

const Toast: React.FC<ToastProps> = ({ type, message, onClose }) => {
  const getToastStyles = () => {
    switch (type) {
      case 'success':
        return 'bg-green-100 text-green-700 border border-green-300';
      case 'error':
        return 'bg-red-100 text-red-700 border border-red-300';
      case 'warning':
        return 'bg-yellow-100 text-yellow-700 border border-yellow-300';
      default:
        return 'bg-blue-100 text-blue-700 border border-blue-300';
    }
  };

  return (
    <div className={`fixed top-4 left-1/2 transform -translate-x-1/2 z-50 px-4 py-3 rounded-md shadow-lg flex items-center gap-2 ${getToastStyles()}`}>
      <span>{message}</span>
      <button 
        onClick={onClose}
        className="ml-2 hover:opacity-70 transition-opacity"
        aria-label="Đóng thông báo"
      >
        <X className="w-4 h-4" />
      </button>
    </div>
  );
};

export default Toast;