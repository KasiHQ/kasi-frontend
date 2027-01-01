import React from 'react';
import clsx from 'clsx';

/**
 * Shared Dashboard-derived UI primitives for the signed-in Kasi Web App.
 * Flat cards, thin 1px borders, rounded-xl outer / rounded-lg inner radius,
 * minimal shadow, mono uppercase section labels, and WCAG AA contrast.
 */

export const AppSectionLabel = ({ children, className = '', as: Tag = 'span' }) => (
  <Tag
    className={clsx(
      'font-mono-labels text-[10px] font-medium uppercase tracking-[0.08em] text-[var(--text-muted)]',
      className
    )}
  >
    {children}
  </Tag>
);

export const AppCard = ({ children, className = '', padded = true, hoverable = false, ...props }) => (
  <div
    className={clsx(
      'bg-[var(--card)] rounded-xl border border-[var(--border)] shadow-[0_1px_2px_rgba(11,15,12,0.03)] transition-colors',
      hoverable && 'hover:border-[var(--border-strong)]',
      padded && 'p-5 sm:p-6',
      className
    )}
    {...props}
  >
    {children}
  </div>
);

export const AppStatCard = ({
  label,
  value,
  sub,
  trend,
  isNegativeTrend = false,
  attention = false,
  highlight = false,
  className = '',
}) => (
  <div
    className={clsx(
      'rounded-xl p-5 border flex flex-col justify-between transition-colors',
      highlight
        ? 'kasi-highlight-card bg-[var(--highlight-bg)] border-[var(--highlight-border)] shadow-[0_2px_6px_rgba(11,15,12,0.10)]'
        : 'bg-[var(--card)] border-[var(--border)] shadow-[0_1px_2px_rgba(11,15,12,0.03)] hover:border-[var(--border-strong)]',
      className
    )}
  >
    <div className="flex items-center gap-1.5">
      {highlight && (
        <span className="w-1.5 h-1.5 rounded-full bg-[var(--highlight-accent)] shrink-0" aria-hidden="true" />
      )}
      <p
        className={clsx(
          'font-mono-labels text-[10px] font-medium uppercase tracking-[0.06em] line-clamp-1',
          highlight ? 'text-[var(--highlight-muted)]' : 'text-[var(--text-muted)]'
        )}
        title={typeof label === 'string' ? label : undefined}
      >
        {label}
      </p>
    </div>
    <div className="mt-2.5">
      <p
        className={clsx(
          'font-display tracking-[-0.03em] tabular-nums leading-tight',
          highlight
            ? 'text-[28px] sm:text-[32px] font-bold text-[var(--highlight-text)]'
            : 'text-xl sm:text-2xl font-semibold text-[var(--text)]'
        )}
      >
        {value}
      </p>
      {trend ? (
        <p
          className={clsx(
            'text-xs font-medium mt-1.5',
            highlight
              ? isNegativeTrend
                ? 'text-[#FCA5A5]'
                : 'text-[var(--highlight-accent)]'
              : 'text-[var(--primary)]'
          )}
        >
          {trend}
        </p>
      ) : sub !== undefined && sub !== null ? (
        <p
          className={clsx(
            'text-xs font-medium mt-1.5 truncate',
            highlight
              ? 'text-[var(--highlight-muted)]'
              : attention
                ? 'text-[var(--badge-warning-text)]'
                : 'text-[var(--text-muted)]'
          )}
        >
          {sub}
        </p>
      ) : null}
    </div>
  </div>
);

export const AppPageHeader = ({ title, subtitle, kicker, actions, className = '' }) => (
  <div
    className={clsx(
      'flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 pb-0.5',
      className
    )}
  >
    <div className="min-w-0">
      {kicker && <AppSectionLabel className="block mb-1">{kicker}</AppSectionLabel>}
      <h1 className="font-display text-2xl sm:text-[26px] font-medium text-[var(--text)] tracking-[-0.03em] leading-snug">
        {title}
      </h1>
      {subtitle && (
        <p className="text-xs text-[var(--text-muted)] mt-1 leading-relaxed">{subtitle}</p>
      )}
    </div>
    {actions && <div className="flex flex-wrap items-center gap-2 shrink-0">{actions}</div>}
  </div>
);

export const PillButton = ({
  children,
  variant = 'primary',
  size = 'md',
  pill = false,
  className = '',
  ...props
}) => {
  const sizes = {
    xs: 'px-2.5 py-1 text-[11px]',
    sm: 'px-3 py-1.5 text-xs',
    md: 'px-4 py-2 text-xs',
    lg: 'px-5 py-2.5 text-sm',
  };

  const variants = {
    primary:
      'bg-[var(--primary)] text-[var(--on-primary)] hover:opacity-92 border border-transparent shadow-[0_1px_2px_rgba(11,15,12,0.06)]',
    dark:
      'bg-[var(--ink-btn)] text-[var(--on-ink-btn)] hover:bg-[var(--ink-btn-hover)] border border-transparent shadow-[0_1px_2px_rgba(11,15,12,0.06)]',
    secondary:
      'bg-[var(--surface-muted)] text-[var(--text)] hover:border-[var(--border-strong)] border border-[var(--border)]',
    outline:
      'bg-[var(--card)] text-[var(--text)] border border-[var(--border)] hover:bg-[var(--surface-muted)] hover:border-[var(--border-strong)] shadow-[0_1px_2px_rgba(11,15,12,0.02)]',
    accent:
      'bg-[var(--accent)] text-[var(--on-accent)] hover:brightness-97 border border-[var(--accent-border)]',
    danger:
      'bg-[#DC2626] text-white hover:bg-[#B91C1C] border border-transparent',
    dangerSoft:
      'bg-[var(--badge-danger-bg)] text-[var(--badge-danger-text)] hover:opacity-90 border border-[var(--badge-danger-dot)]/30',
    ghost:
      'bg-transparent text-[var(--text-muted)] hover:text-[var(--text)] hover:bg-[var(--surface-muted)] border border-transparent',
  };

  return (
    <button
      className={clsx(
        'inline-flex items-center justify-center gap-1.5 font-semibold transition-all cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed select-none',
        pill ? 'rounded-full' : 'rounded-lg',
        sizes[size] || sizes.md,
        variants[variant] || variants.primary,
        className
      )}
      {...props}
    >
      {children}
    </button>
  );
};

const STATUS_MAP = {
  Paid: 'success',
  Confirmed: 'success',
  Delivered: 'success',
  Collected: 'success',
  Active: 'success',
  Connected: 'success',
  Visible: 'success',
  Buyers: 'success',
  Completed: 'info',
  'In Progress': 'info',
  'In Transit': 'info',
  Dispatched: 'info',
  Packed: 'info',
  Prepared: 'info',
  Ready: 'info',
  'Ready for Pickup': 'info',
  'Cold Lead': 'info',
  Pending: 'warning',
  'Requires Attention': 'warning',
  'Needs Attention': 'warning',
  Negotiating: 'warning',
  Unpaid: 'danger',
  Overdue: 'danger',
  Cancelled: 'danger',
  'Hot Lead': 'danger',
  Failed: 'danger',
  Muted: 'neutral',
  Hidden: 'neutral',
  Closed: 'neutral',
};

export const AppBadge = ({
  children,
  status,
  tone,
  dot = false,
  className = '',
}) => {
  const resolvedTone = tone || (status && STATUS_MAP[status]) || 'neutral';

  const tones = {
    success: {
      wrap: 'bg-[var(--badge-success-bg)] text-[var(--badge-success-text)]',
      dot: 'bg-[var(--badge-success-dot)]',
    },
    info: {
      wrap: 'bg-[var(--badge-info-bg)] text-[var(--badge-info-text)]',
      dot: 'bg-[var(--badge-info-dot)]',
    },
    warning: {
      wrap: 'bg-[var(--badge-warning-bg)] text-[var(--badge-warning-text)]',
      dot: 'bg-[var(--badge-warning-dot)]',
    },
    danger: {
      wrap: 'bg-[var(--badge-danger-bg)] text-[var(--badge-danger-text)]',
      dot: 'bg-[var(--badge-danger-dot)]',
    },
    lime: {
      wrap: 'bg-[var(--accent)] text-[var(--on-accent)] border border-[var(--accent-border)]',
      dot: 'bg-[var(--on-accent)]',
    },
    mint: {
      wrap: 'bg-[var(--primary-soft)] text-[var(--primary)] border border-[var(--primary-soft-border)]',
      dot: 'bg-[var(--primary)]',
    },
    neutral: {
      wrap: 'bg-[var(--badge-neutral-bg)] text-[var(--badge-neutral-text)]',
      dot: 'bg-[var(--badge-neutral-dot)]',
    },
  };

  const t = tones[resolvedTone] || tones.neutral;
  const label = children ?? (status === 'Requires Attention' ? 'Needs Attention' : status);

  return (
    <span
      className={clsx(
        'inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-semibold whitespace-nowrap leading-snug',
        t.wrap,
        className
      )}
    >
      {dot && <span className={clsx('w-1.5 h-1.5 rounded-full mr-1.5 shrink-0', t.dot)} />}
      {label}
    </span>
  );
};

export const AppTable = ({ children, className = '', wrapperClassName = '' }) => (
  <div
    className={clsx(
      'bg-[var(--card)] rounded-xl border border-[var(--border)] shadow-[0_1px_2px_rgba(11,15,12,0.03)] overflow-hidden',
      wrapperClassName
    )}
  >
    <div className="overflow-x-auto">
      <table className={clsx('w-full text-left border-collapse text-xs', className)}>
        {children}
      </table>
    </div>
  </div>
);

export const AppThead = ({ children, className = '' }) => (
  <thead
    className={clsx(
      'border-b border-[var(--border)] bg-[var(--surface-subtle)]',
      className
    )}
  >
    {children}
  </thead>
);

export const AppTh = ({ children, className = '', align = 'left', ...props }) => (
  <th
    className={clsx(
      'py-3 px-4 font-mono-labels text-[10px] font-medium uppercase tracking-[0.06em] text-[var(--text-muted)] whitespace-nowrap',
      align === 'right' && 'text-right',
      align === 'center' && 'text-center',
      className
    )}
    {...props}
  >
    {children}
  </th>
);

export const AppTbody = ({ children, className = '' }) => (
  <tbody className={clsx('divide-y divide-[var(--border)]', className)}>{children}</tbody>
);
