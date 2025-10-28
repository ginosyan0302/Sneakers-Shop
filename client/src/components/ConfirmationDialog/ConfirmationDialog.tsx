import React, { useEffect, useState } from 'react';
import './ConfirmationDialog.css';

interface ConfirmationDialogProps {
  isOpen: boolean;
  title: string;
  message: string;
  confirmText?: string;
  cancelText?: string;
  onConfirm: () => void;
  onCancel: () => void;
  type?: 'success' | 'warning' | 'info' | 'danger';
  autoHide?: boolean;
  autoHideDelay?: number;
  hideButtons?: boolean;
}

const ConfirmationDialog: React.FC<ConfirmationDialogProps> = ({
  isOpen,
  title,
  message,
  confirmText = 'Yes',
  cancelText = 'No',
  onConfirm,
  onCancel,
  type = 'info',
  autoHide = false,
  autoHideDelay = 4000,
  hideButtons = false
}) => {
  const [progress, setProgress] = useState(100);

  // Auto-hide functionality
  useEffect(() => {
    if (autoHide && isOpen) {
      setProgress(100);
      
      const interval = setInterval(() => {
        setProgress(prev => {
          const newProgress = prev - (100 / (autoHideDelay / 100));
          return newProgress <= 0 ? 0 : newProgress;
        });
      }, 100);

      const timer = setTimeout(() => {
        onCancel();
      }, autoHideDelay);

      return () => {
        clearTimeout(timer);
        clearInterval(interval);
      };
    }
  }, [autoHide, isOpen, autoHideDelay, onCancel]);

  if (!isOpen) return null;

  const handleBackdropClick = (e: React.MouseEvent) => {
    if (e.target === e.currentTarget) {
      onCancel();
    }
  };

  const getIcon = () => {
    switch (type) {
      case 'success':
        return '✓';
      case 'warning':
        return '⚠';
      case 'danger':
        return '⚠';
      case 'info':
      default:
        return 'ℹ';
    }
  };

  const getIconClass = () => {
    switch (type) {
      case 'success':
        return 'success';
      case 'warning':
        return 'warning';
      case 'danger':
        return 'danger';
      case 'info':
      default:
        return 'info';
    }
  };

  return (
    <div className="confirmation-dialog-backdrop" onClick={handleBackdropClick}>
      <div className="confirmation-dialog">
        <div className="dialog-header">
          <div className={`dialog-icon ${getIconClass()}`}>
            {getIcon()}
          </div>
          <h3 className="dialog-title">{title}</h3>
        </div>
        
        <div className="dialog-content">
          <p className="dialog-message">{message}</p>
        </div>
        
        {/* Progress bar for auto-hide */}
        {autoHide && (
          <div className={`dialog-progress ${getIconClass()}`}>
            <div 
              className="dialog-progress-bar"
              style={{ width: `${progress}%` }}
            />
          </div>
        )}
        
        <div className="dialog-actions">
          {!hideButtons && (
            <>
              <button 
                className="dialog-btn dialog-btn-cancel"
                onClick={onCancel}
              >
                {cancelText}
              </button>
              <button 
                className={`dialog-btn dialog-btn-confirm ${getIconClass()}`}
                onClick={onConfirm}
              >
                {confirmText}
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default ConfirmationDialog;
