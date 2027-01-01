import React, { useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion } from 'framer-motion';

/**
 * Shared floating offcanvas drawer matching the Dashboard design system
 * (rounded-xl, thin 1px border, semantic tokens, portalled cleanly).
 */
const Offcanvas = ({
  isOpen,
  onClose,
  children,
  maxWidthClass = 'max-w-[430px]',
  zIndexClass = 'z-50',
  surfaceClassName = 'bg-[var(--card)] border-[var(--border)] text-[var(--text)]',
  panelClassName = '',
  closeOnEscape = true,
}) => {
  const cachedChildrenRef = useRef(null);

  if (isOpen && children) {
    cachedChildrenRef.current = children;
  }

  useEffect(() => {
    if (!isOpen || !closeOnEscape) return;
    const handleEsc = (e) => {
      if (e.key === 'Escape') onClose?.();
    };
    document.addEventListener('keydown', handleEsc);
    return () => document.removeEventListener('keydown', handleEsc);
  }, [isOpen, closeOnEscape, onClose]);

  const content = isOpen ? children : cachedChildrenRef.current;

  const drawerTree = (
    <AnimatePresence
      onExitComplete={() => {
        if (!isOpen) {
          cachedChildrenRef.current = null;
        }
      }}
    >
      {isOpen && (
        <div className="kasi-portal">
          <motion.div
            key="offcanvas-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2, ease: 'easeOut' }}
            className={`fixed inset-0 ${zIndexClass} bg-[#0B0F0C]/45 backdrop-blur-[2px]`}
            onClick={onClose}
          />
          <motion.div
            key="offcanvas-panel"
            initial={{ x: '104%', opacity: 0.7 }}
            animate={{ x: 0, opacity: 1 }}
            exit={{ x: '104%', opacity: 0.4 }}
            transition={{ type: 'spring', stiffness: 340, damping: 34, mass: 0.85 }}
            className={`fixed top-0 right-0 sm:top-3 sm:right-3 sm:bottom-3 h-full sm:h-auto w-full ${maxWidthClass} ${surfaceClassName} border rounded-l-xl sm:rounded-xl shadow-[0_20px_48px_-12px_rgba(11,15,12,0.22)] ${zIndexClass} flex flex-col overflow-hidden ${panelClassName}`}
            onClick={(e) => e.stopPropagation()}
          >
            {content}
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );

  if (typeof document !== 'undefined') {
    return createPortal(drawerTree, document.body);
  }
  return drawerTree;
};

export default Offcanvas;
