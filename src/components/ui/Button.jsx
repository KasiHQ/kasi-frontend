import React from 'react';

const Button = ({ children, variant = 'primary', className = '', ...props }) => {
  const baseStyles =
    'px-4 py-2.5 rounded-lg font-semibold text-xs transition-colors duration-150 focus:outline-none focus:ring-2 focus:ring-[var(--primary)]/30 cursor-pointer inline-flex items-center justify-center gap-1.5 disabled:opacity-50 disabled:cursor-not-allowed';

  const variants = {
    primary: 'bg-[var(--primary)] text-[var(--on-primary)] hover:opacity-92',
    dark: 'bg-[var(--ink-btn)] text-[var(--on-ink-btn)] hover:bg-[var(--ink-btn-hover)]',
    secondary: 'bg-[var(--surface-muted)] text-[var(--text)] border border-[var(--border)] hover:border-[var(--border-strong)]',
    danger: 'bg-[#DC2626] text-white hover:bg-[#B91C1C]',
    outline: 'bg-[var(--card)] text-[var(--text)] border border-[var(--border)] hover:bg-[var(--surface-muted)]',
  };

  return (
    <button
      className={`${baseStyles} ${variants[variant] || variants.primary} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
};

export default Button;
