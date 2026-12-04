import React from 'react';

const Card = ({ children, className = '' }) => {
  return (
    <div className={`bg-white p-6 rounded-3xl border border-[#E4E8DF] shadow-[0_1px_2px_rgba(11,15,12,0.03)] ${className}`}>
      {children}
    </div>
  );
};

export default Card;
