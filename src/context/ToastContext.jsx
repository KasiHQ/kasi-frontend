import React, { createContext, useContext, useState, useCallback } from 'react';
import { X, Check, WarningCircle as AlertCircle, Info } from '@phosphor-icons/react';
import clsx from 'clsx';

const ToastContext = createContext();

export const useToast = () => useContext(ToastContext);

export const ToastProvider = ({ children }) => {
  const [toasts, setToasts] = useState([]);

  const removeToast = useCallback((id) => {
    setToasts((prev) => prev.filter((toast) => toast.id !== id));
  }, []);

  const addToast = useCallback(
    (message, type = 'success', duration = 4000) => {
      const id = Math.random().toString(36).substr(2, 9);
      let toastItem;
      if (typeof message === 'object' && message !== null) {
        toastItem = {
          id,
          type: message.type || type,
          message: message.message || message.msg || '',
          title: message.title,
          ...message,
        };
      } else {
        toastItem = { id, message, type };
      }
      setToasts((prev) => [...prev, toastItem]);

      setTimeout(() => {
        removeToast(id);
      }, duration);
    },
    [removeToast]
  );

  const renderToastContent = (toast) => {
    const raw = typeof toast.message === 'string' ? toast.message : '';
    if (toast.title) {
      return (
        <div className="text-xs leading-relaxed">
          <span className="font-semibold text-[#DBF361]">{toast.title}: </span>
          <span>{raw}</span>
        </div>
      );
    }

    if (raw.includes(': ') && !raw.startsWith('http')) {
      const [prefix, ...rest] = raw.split(': ');
      const body = rest.join(': ');
      const prefixColor =
        toast.type === 'error'
          ? 'text-red-300'
          : toast.type === 'warning'
            ? 'text-amber-200'
            : 'text-[#DBF361]';
      return (
        <div className="text-xs leading-relaxed">
          <span className={`font-semibold ${prefixColor}`}>{prefix}: </span>
          <span>{body}</span>
        </div>
      );
    }

    return <p className="text-xs font-medium leading-relaxed">{raw}</p>;
  };

  return (
    <ToastContext.Provider value={{ addToast, removeToast }}>
      {children}
      <div className="kasi-portal fixed left-1/2 -translate-x-1/2 bottom-6 z-[9999] flex flex-col items-center gap-2 pointer-events-none max-w-md w-[92vw] sm:w-auto">
        {toasts.map((toast) => {
          const isSuccess = toast.type === 'success' || !toast.type;
          const isError = toast.type === 'error';
          const isWarning = toast.type === 'warning';
          const isInfo = toast.type === 'info';

          return (
            <div
              key={toast.id}
              className={clsx(
                'pointer-events-auto text-[#e9e8e2] px-4 py-3 rounded-xl shadow-[0_12px_32px_rgba(11,15,12,0.28)] flex items-center gap-3 w-full sm:w-auto transition-all duration-200 animate-in fade-in slide-in-from-bottom-4',
                isSuccess && 'bg-[#17271e] border border-[#4cc38a]/35',
                isError && 'bg-[#241414] border border-red-500/35',
                isWarning && 'bg-[#241e14] border border-amber-500/35',
                isInfo && 'bg-[#191c1a] border border-[#2a2f2b]'
              )}
            >
              {isSuccess && (
                <span className="w-5 h-5 rounded-full bg-[#4cc38a] text-[#10130f] flex items-center justify-center text-xs font-bold shrink-0">
                  <Check size={12} weight="bold" />
                </span>
              )}
              {isError && (
                <span className="w-5 h-5 rounded-full bg-[#EF4444] text-white flex items-center justify-center text-xs font-bold shrink-0">
                  <AlertCircle size={12} weight="bold" />
                </span>
              )}
              {isWarning && (
                <span className="w-5 h-5 rounded-full bg-[#F59E0B] text-[#10130f] flex items-center justify-center text-xs font-bold shrink-0">
                  <AlertCircle size={12} weight="bold" />
                </span>
              )}
              {isInfo && (
                <span className="w-5 h-5 rounded-full bg-[#4cc38a]/20 text-[#4cc38a] flex items-center justify-center text-xs font-bold shrink-0">
                  <Info size={12} weight="bold" />
                </span>
              )}

              <div className="flex-1 min-w-0 pr-1">{renderToastContent(toast)}</div>

              <button
                type="button"
                onClick={() => removeToast(toast.id)}
                className="text-[#a3a8a2] hover:text-white p-1 rounded-lg shrink-0 transition-colors cursor-pointer"
                title="Dismiss"
              >
                <X size={13} />
              </button>
            </div>
          );
        })}
      </div>
    </ToastContext.Provider>
  );
};
