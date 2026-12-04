import React from 'react';

const Button = ({ children, variant = 'primary', className = '', ...props }) => {
  const baseStyles = "px-5 py-2.5 rounded-full font-semibold text-sm transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2 cursor-pointer";
  
  const variants = {
    primary: "bg-[#0B0F0C] text-white hover:bg-[#1E241F] focus:ring-[#1A7A4A]",
    secondary: "bg-[#ECEFE8] text-[#0B0F0C] hover:bg-[#E0E5DA] focus:ring-[#1A7A4A]",
    danger: "bg-red-600 text-white hover:bg-red-700 focus:ring-red-500",
    outline: "bg-white text-[#0B0F0C] border border-[#DCE2D6] hover:bg-[#F4F6F1] focus:ring-[#1A7A4A]",
  };

  return (
    <button 
      className={`${baseStyles} ${variants[variant]} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
};

export default Button;
