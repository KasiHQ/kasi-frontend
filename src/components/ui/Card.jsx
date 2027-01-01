import React from 'react';

const Card = ({ children, className = '' }) => {
  return (
    <div className={`bg-[var(--card)] p-5 sm:p-6 rounded-xl border border-[var(--border)] shadow-[0_1px_2px_rgba(11,15,12,0.03)] ${className}`}>
      {children}
    </div>
  );
};

export default Card;
