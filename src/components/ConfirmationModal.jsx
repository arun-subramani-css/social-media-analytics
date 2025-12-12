import React from 'react';
import { FiAlertTriangle, FiX, FiCheck } from 'react-icons/fi';
import './ConfirmationModal.css';

const ConfirmationModal = ({ 
  isOpen, 
  onClose, 
  onConfirm, 
  title, 
  message, 
  confirmText = 'Confirm',
  cancelText = 'Cancel',
  type = 'warning',
  isLoading = false
}) => {
  if (!isOpen) return null;

  const handleBackdropClick = (e) => {
    if (e.target === e.currentTarget) {
      onClose();
    }
  };

  const getIcon = () => {
    switch (type) {
      case 'danger':
        return <FiAlertTriangle className="modal-icon danger" />;
      case 'success':
        return <FiCheck className="modal-icon success" />;
      default:
        return <FiAlertTriangle className="modal-icon warning" />;
    }
  };

  return (
    <div className="modal-backdrop" onClick={handleBackdropClick}>
      <div className="modal-container">
        <div className="modal-header">
          <div className="modal-icon-container">
            {getIcon()}
          </div>
          <h3 className="modal-title">{title}</h3>
          <button 
            className="modal-close-btn"
            onClick={onClose}
            disabled={isLoading}
          >
            <FiX />
          </button>
        </div>
        
        <div className="modal-content">
          <p className="modal-message">{message}</p>
        </div>
        
        <div className="modal-footer">
          <button 
            className="modal-btn secondary"
            onClick={onClose}
            disabled={isLoading}
          >
            {cancelText}
          </button>
          <button 
            className={`modal-btn ${type === 'danger' ? 'danger' : 'primary'}`}
            onClick={onConfirm}
            disabled={isLoading}
          >
            {isLoading ? (
              <>
                <div className="loading-spinner small"></div>
                Saving...
              </>
            ) : (
              confirmText
            )}
          </button>
        </div>
      </div>
    </div>
  );
};

export default ConfirmationModal;
