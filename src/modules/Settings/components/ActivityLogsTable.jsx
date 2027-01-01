import React, { useState, useEffect } from 'react';
import api from '../../../api/axios';
import {
  FileText,
  CaretLeft as ChevronLeft,
  CaretRight as ChevronRight,
  Pulse as Activity,
  Eye,
  X,
} from '@phosphor-icons/react';
import Offcanvas from '../../../components/common/Offcanvas';
import {
  AppSectionLabel,
  AppCard,
  PillButton,
  AppBadge,
  AppTable,
  AppThead,
  AppTh,
  AppTbody,
} from '../../../components/ui/AppUI';

const ActivityLogsTable = () => {
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [selectedPayload, setSelectedPayload] = useState(null);

  useEffect(() => {
    fetchLogs(page);
  }, [page]);

  const fetchLogs = async (pageNumber) => {
    try {
      setLoading(true);
      const res = await api.get(`/api/auth/audit-logs?page=${pageNumber}&per_page=15`);
      setLogs(res.data.logs || []);
      setTotalPages(res.data.pages || 1);
    } catch (error) {
      console.error('Failed to fetch activity logs:', error);
    } finally {
      setLoading(false);
    }
  };

  const formatAction = (action = '') => action.replace(/_/g, ' ');

  const translatePayloadToEnglish = (action, detailsRaw) => {
    if (!detailsRaw) return 'No specific details provided for this action.';

    let details = {};
    try {
      details = JSON.parse(detailsRaw);
    } catch {
      return `System tracked: ${detailsRaw}`;
    }

    const actionStr = (action || '').toUpperCase();

    if (actionStr === 'LOGIN_SUCCESS') {
      return `Successfully logged in via ${details.email || 'account credentials'}.`;
    }
    if (actionStr === 'PROFILE_UPDATED') {
      return 'Profile settings were updated.';
    }
    if (actionStr === 'INVOICE_CREATED') {
      const amount = details.total_amount ? `amounting to ₦${details.total_amount}` : '';
      return `Created a new invoice (ID: ${details.invoice_id}) for ${details.customer_name || 'a customer'} ${amount}.`;
    }
    if (actionStr === 'INVOICE_DELETED') {
      return `Deleted invoice (ID: ${details.invoice_id}, Ref: ${details.reference}).`;
    }
    if (actionStr === 'INVOICE_PAID') {
      return `Invoice (ID: ${details.invoice_id}) was marked as Paid. Received payment of ₦${details.amount_paid}.`;
    }
    if (actionStr === 'INVOICE_STATUS_CHANGED') {
      return `Changed status of invoice (ID: ${details.invoice_id}) from ${details.old_status} to ${details.new_status}.`;
    }
    if (actionStr === 'PRODUCT_CREATED') {
      return `Added a new product "${details.product_name}" priced at ₦${details.product_price}.`;
    }
    if (actionStr === 'PRODUCT_DELETED') {
      return `Removed product "${details.product_name}" (ID: ${details.product_id}) from catalog.`;
    }
    if (actionStr === 'SERVICE_CREATED') {
      return `Added a new service "${details.service_name}" priced at ₦${details.service_price}.`;
    }
    if (actionStr === 'SERVICE_DELETED') {
      return `Removed service "${details.service_name}" (ID: ${details.service_id}) from catalog.`;
    }
    if (actionStr === 'TOPUP_INITIALIZED') {
      return `Started wallet top-up process for ₦${details.amount} (Ref: ${details.reference}).`;
    }
    if (actionStr === 'TOPUP_VERIFIED_SUCCESS') {
      return `Successfully received wallet top-up of ₦${details.amount} (Ref: ${details.reference}).`;
    }
    if (actionStr === 'AI_USAGE') {
      return `Used Kasi AI features which consumed ${details.tokens_used} tokens (Cost: ₦${details.cost_naira}).`;
    }

    const keys = Object.keys(details);
    return `A ${formatAction(action).toLowerCase()} action occurred involving: ${keys.join(', ')}.`;
  };

  const renderActionBadge = (action = '') => {
    const actionStr = action.toLowerCase();
    let tone = 'neutral';

    if (actionStr.includes('login') || actionStr.includes('success') || actionStr.includes('paid')) {
      tone = 'success';
    } else if (actionStr.includes('delete')) {
      tone = 'danger';
    } else if (actionStr.includes('create') || actionStr.includes('add')) {
      tone = 'info';
    } else if (actionStr.includes('update') || actionStr.includes('change')) {
      tone = 'warning';
    }

    return <AppBadge tone={tone}>{formatAction(action)}</AppBadge>;
  };

  if (loading && logs.length === 0) {
    return (
      <div className="flex justify-center items-center py-20">
        <div className="animate-spin rounded-full h-7 w-7 border-2 border-[var(--primary)] border-t-transparent" />
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div>
        <AppSectionLabel className="block mb-1">Audit Trail</AppSectionLabel>
        <h2 className="font-display text-lg font-semibold text-[var(--text)] tracking-[-0.02em]">
          Security &amp; Activity Logs
        </h2>
        <p className="text-xs text-[var(--text-muted)] mt-0.5">
          An immutable record of critical actions performed on your account.
        </p>
      </div>

      <AppTable>
        <AppThead>
          <tr>
            <AppTh>Date &amp; Time</AppTh>
            <AppTh>Action</AppTh>
            <AppTh>IP Address</AppTh>
            <AppTh>Details</AppTh>
          </tr>
        </AppThead>
        <AppTbody>
          {logs.length === 0 ? (
            <tr>
              <td colSpan="4" className="px-6 py-12 text-center text-[var(--text-muted)]">
                <Activity size={28} className="mx-auto opacity-45 mb-2" />
                <p className="text-xs font-medium">No activity logs found yet.</p>
              </td>
            </tr>
          ) : (
            logs.map((log) => (
              <tr
                key={log.id}
                className="hover:bg-[var(--surface-subtle)] transition-colors cursor-pointer group"
                onClick={() => setSelectedPayload({ action: log.action, details: log.resource_details })}
              >
                <td className="px-4 py-3.5 whitespace-nowrap text-[var(--text-secondary)] text-xs font-medium">
                  {new Date(log.created_at).toLocaleString([], { dateStyle: 'medium', timeStyle: 'short' })}
                </td>
                <td className="px-4 py-3.5">{renderActionBadge(log.action)}</td>
                <td className="px-4 py-3.5 text-[var(--text-muted)] font-mono text-xs">{log.ip_address || '—'}</td>
                <td className="px-4 py-3.5 text-[var(--text-muted)]">
                  <div className="flex items-center justify-between gap-2">
                    <div className="max-w-[200px] sm:max-w-xs truncate text-xs bg-[var(--surface-subtle)] border border-[var(--border)] px-2.5 py-1 rounded font-mono text-[var(--text)]">
                      {log.resource_details || '—'}
                    </div>
                    <span className="p-1.5 rounded-lg bg-[var(--surface-subtle)] border border-[var(--border)] opacity-70 group-hover:opacity-100 transition-opacity">
                      <Eye size={13} className="text-[var(--primary)]" />
                    </span>
                  </div>
                </td>
              </tr>
            ))
          )}
        </AppTbody>
      </AppTable>

      {totalPages > 1 && (
        <div className="px-4 py-3 rounded-xl border border-[var(--border)] bg-[var(--card)] flex items-center justify-between">
          <span className="text-xs text-[var(--text-muted)] font-mono">
            Page <strong className="text-[var(--text)]">{page}</strong> of{' '}
            <strong className="text-[var(--text)]">{totalPages}</strong>
          </span>
          <div className="flex gap-1.5">
            <PillButton
              variant="outline"
              size="xs"
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              disabled={page === 1}
            >
              <ChevronLeft size={14} />
            </PillButton>
            <PillButton
              variant="outline"
              size="xs"
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              disabled={page === totalPages}
            >
              <ChevronRight size={14} />
            </PillButton>
          </div>
        </div>
      )}

      <AppCard className="py-3.5 px-4 flex gap-3 items-start text-xs text-[var(--text-muted)]">
        <FileText size={16} className="text-[var(--primary)] shrink-0 mt-0.5" />
        <p>
          These logs are automatically generated by the Kasi immutable ledger system for your security and compliance.
          They cannot be altered or deleted manually.
        </p>
      </AppCard>

      {/* Payload Offcanvas */}
      <Offcanvas
        isOpen={Boolean(selectedPayload)}
        onClose={() => setSelectedPayload(null)}
        zIndexClass="z-[100]"
        maxWidthClass="max-w-md"
      >
        {selectedPayload && (
          <>
            <div className="px-6 py-4 border-b border-[var(--border)] flex justify-between items-start bg-[var(--card)] shrink-0">
              <div>
                <h3 className="font-display font-semibold text-[var(--text)] text-base tracking-[-0.02em]">
                  Detailed Audit Record
                </h3>
                <div className="mt-1.5 inline-flex">{renderActionBadge(selectedPayload.action)}</div>
              </div>
              <button
                onClick={() => setSelectedPayload(null)}
                className="w-8 h-8 rounded-lg text-[var(--text-muted)] hover:text-[var(--text)] hover:bg-[var(--surface-muted)] flex items-center justify-center transition-colors cursor-pointer"
              >
                <X size={16} />
              </button>
            </div>

            <div className="p-6 overflow-y-auto flex-1 bg-[var(--card)] space-y-5">
              <div>
                <AppSectionLabel className="block mb-2">Summary</AppSectionLabel>
                <div className="p-3.5 bg-[var(--surface-subtle)] border border-[var(--border)] rounded-xl text-xs text-[var(--text)] leading-relaxed">
                  {translatePayloadToEnglish(selectedPayload.action, selectedPayload.details)}
                </div>
              </div>

              <div>
                <AppSectionLabel className="block mb-2">Raw JSON Payload</AppSectionLabel>
                <pre className="text-xs p-4 rounded-xl bg-[#121412] text-[#dcf576] font-mono overflow-x-auto whitespace-pre-wrap border border-[#2a2f2b]">
                  {(() => {
                    try {
                      const parsed = JSON.parse(selectedPayload.details);
                      return JSON.stringify(parsed, null, 2);
                    } catch {
                      return selectedPayload.details || 'No additional details provided.';
                    }
                  })()}
                </pre>
              </div>
            </div>
          </>
        )}
      </Offcanvas>
    </div>
  );
};

export default ActivityLogsTable;
