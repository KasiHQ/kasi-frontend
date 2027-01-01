import React, { useEffect } from 'react';
import { createPortal } from 'react-dom';
import { X } from '@phosphor-icons/react';

const DeleteConfirmModal = ({
  isOpen,
  onClose,
  onConfirm,
  title,
  message,
  loading,
  isDeleting,
}) => {
  const busy = Boolean(loading || isDeleting);

  useEffect(() => {
    const handleEsc = (e) => {
      if (e.key === 'Escape') onClose();
    };
    if (isOpen) document.addEventListener('keydown', handleEsc);
    return () => document.removeEventListener('keydown', handleEsc);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const modalTree = (
    <div
      className="kasi-portal fixed inset-0 z-[110] flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div className="absolute inset-0 bg-[#0B0F0C]/50 backdrop-blur-[2px]" />

      <div
        className="relative bg-[var(--card)] text-[var(--text)] rounded-xl border border-[var(--border)] shadow-[0_16px_40px_rgba(11,15,12,0.16)] w-full max-w-sm overflow-hidden animate-in fade-in zoom-in-95 duration-150"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-5 py-4 border-b border-[var(--border)]">
          <div>
            <span className="font-mono-labels text-[10px] font-medium uppercase tracking-[0.08em] text-[#DC2626] block">
              Confirm deletion
            </span>
            <h3 className="font-display text-base font-semibold text-[var(--text)] tracking-[-0.02em] mt-0.5">
              {title || 'Delete this item?'}
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={busy}
            className="w-8 h-8 rounded-lg hover:bg-[var(--surface-muted)] flex items-center justify-center text-[var(--text-muted)] hover:text-[var(--text)] transition-colors cursor-pointer"
          >
            <X size={16} />
          </button>
        </div>

        <div className="p-5">
          <p className="text-xs text-[var(--text-muted)] leading-relaxed mb-5">
            {message ||
              'This action cannot be undone. This will permanently remove the item from your records.'}
          </p>

          <div className="flex items-center justify-end gap-2.5">
            <button
              type="button"
              onClick={onClose}
              disabled={busy}
              className="px-4 py-2 text-xs font-semibold text-[var(--text)] bg-[var(--surface-muted)] hover:border-[var(--border-strong)] border border-[var(--border)] rounded-lg transition-colors cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={onConfirm}
              disabled={busy}
              className="px-4 py-2 text-xs font-semibold text-white bg-[#DC2626] hover:bg-[#B91C1C] rounded-lg transition-colors disabled:opacity-60 cursor-pointer"
            >
              {busy ? 'Deleting...' : 'Delete'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );

  if (typeof document !== 'undefined') {
    return createPortal(modalTree, document.body);
  }
  return modalTree;
};

export default DeleteConfirmModal;
