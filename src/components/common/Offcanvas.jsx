import React, { useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion } from 'framer-motion';

/**
 * Shared floating curved offcanvas drawer with consistent spring enter/exit animations
 * matching the Notifications panel.
 */
const Offcanvas = ({
  isOpen,
  onClose,
  children,
  maxWidthClass = 'max-w-[430px]',
  zIndexClass = 'z-50',
  surfaceClassName = 'bg-white dark:bg-gray-900 border-[#E4E8DF] dark:border-gray-800',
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
        <>
          <motion.div
            key="offcanvas-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.22, ease: 'easeOut' }}
            className={`fixed inset-0 ${zIndexClass} bg-[#0B0F0C]/40 backdrop-blur-[3px]`}
            onClick={onClose}
          />
          <motion.div
            key="offcanvas-panel"
            initial={{ x: '105%', opacity: 0.65, scale: 0.985 }}
            animate={{ x: 0, opacity: 1, scale: 1 }}
            exit={{ x: '105%', opacity: 0.4, scale: 0.985 }}
            transition={{ type: 'spring', stiffness: 320, damping: 32, mass: 0.85 }}
            className={`fixed top-0 right-0 sm:top-3 sm:right-3 sm:bottom-3 h-full sm:h-auto w-full ${maxWidthClass} ${surfaceClassName} border rounded-l-3xl sm:rounded-3xl shadow-[0_24px_60px_-12px_rgba(11,15,12,0.22)] ${zIndexClass} flex flex-col overflow-hidden ${panelClassName}`}
            onClick={(e) => e.stopPropagation()}
          >
            {content}
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );

  if (typeof document !== 'undefined') {
    return createPortal(drawerTree, document.body);
  }
  return drawerTree;
};

export default Offcanvas;
