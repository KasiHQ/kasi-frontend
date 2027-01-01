import React from 'react';
import { createPortal } from 'react-dom';
import { X, ChatCircle as MessageCircle } from '@phosphor-icons/react';

const RemindersModal = ({ isOpen, onClose, overdueInvoices }) => {
  if (!isOpen) return null;

  const generateWhatsAppLink = (invoice) => {
    const phone = invoice.customer.phone || '';
    let formattedPhone = phone.replace(/\D/g, '');
    if (formattedPhone.startsWith('0')) formattedPhone = '234' + formattedPhone.substring(1);

    const message = `Hello ${invoice.customer.name}, just a friendly reminder that your invoice ${invoice.reference} for ₦${invoice.total_amount.toLocaleString()} is overdue. Please make payment soon. Thank you!`;

    return `https://wa.me/${formattedPhone}?text=${encodeURIComponent(message)}`;
  };

  const modalTree = (
    <div
      className="kasi-portal fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#0B0F0C]/50 backdrop-blur-[2px] animate-in fade-in duration-150"
      onClick={onClose}
    >
      <div
        className="bg-[var(--card)] rounded-xl border border-[var(--border)] shadow-[0_16px_40px_rgba(11,15,12,0.16)] w-full max-w-lg overflow-hidden animate-in zoom-in-95 duration-150"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-5 py-4 border-b border-[var(--border)] flex justify-between items-center">
          <div>
            <span className="font-mono-labels text-[10px] font-medium uppercase tracking-[0.08em] text-[#DC2626] block">
              Overdue reminders
            </span>
            <h2 className="font-display text-base font-semibold text-[var(--text)] mt-0.5">
              {overdueInvoices.length} invoice{overdueInvoices.length === 1 ? '' : 's'} awaiting payment
            </h2>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 hover:bg-[var(--surface-muted)] rounded-lg text-[var(--text-muted)] hover:text-[var(--text)] flex items-center justify-center transition-colors cursor-pointer"
          >
            <X size={16} />
          </button>
        </div>

        <div className="p-5 max-h-[60vh] overflow-y-auto space-y-3">
          {overdueInvoices.map((inv) => (
            <div
              key={inv.id}
              className="flex items-center justify-between p-3.5 bg-[var(--surface-subtle)] border border-[var(--border)] rounded-lg"
            >
              <div>
                <h4 className="font-semibold text-xs text-[var(--text)]">{inv.customer.name}</h4>
                <div className="flex items-center gap-2 text-xs text-[var(--text-muted)] mt-1">
                  <span className="font-mono text-[11px] bg-[var(--card)] border border-[var(--border)] px-1.5 py-0.5 rounded">
                    {inv.reference}
                  </span>
                  <span>·</span>
                  <span className="font-semibold text-[var(--text)] tabular-nums">
                    ₦{inv.total_amount.toLocaleString()}
                  </span>
                </div>
                <p className="text-[11px] text-[var(--badge-danger-text)] mt-1">Due: {inv.due_date}</p>
              </div>

              <a
                href={generateWhatsAppLink(inv)}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 bg-[var(--primary)] text-[var(--on-primary)] hover:opacity-92 px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors no-underline"
              >
                <MessageCircle size={14} />
                Remind
              </a>
            </div>
          ))}
        </div>

        <div className="px-5 py-3 bg-[var(--surface-subtle)] border-t border-[var(--border)] text-center">
          <p className="text-[11px] text-[var(--text-muted)]">
            Click &ldquo;Remind&rdquo; to open WhatsApp with a pre-filled payment reminder.
          </p>
        </div>
      </div>
    </div>
  );

  if (typeof document !== 'undefined') {
    return createPortal(modalTree, document.body);
  }
  return modalTree;
};

export default RemindersModal;
