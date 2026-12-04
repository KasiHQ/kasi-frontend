import React, { useEffect } from 'react';
import { X } from '@phosphor-icons/react';

const DetailModal = ({ isOpen, onClose, title, subtitle, icon: Icon, accentColor = 'primary', children }) => {
    useEffect(() => {
        const handleEsc = (e) => { if (e.key === 'Escape') onClose(); };
        if (isOpen) {
            document.addEventListener('keydown', handleEsc);
            document.body.style.overflow = 'hidden';
        }
        return () => {
            document.removeEventListener('keydown', handleEsc);
            document.body.style.overflow = '';
        };
    }, [isOpen, onClose]);

    if (!isOpen) return null;

    const colorMap = {
        primary: { bar: 'from-[#1A7A4A] to-[#0F5533]', bg: 'bg-[#CCF4E8]', text: 'text-[#1A7A4A]' },
        blue: { bar: 'from-[#0B0F0C] to-[#2C352E]', bg: 'bg-[#ECEFE8]', text: 'text-[#0B0F0C]' },
        orange: { bar: 'from-[#D97706] to-[#B45309]', bg: 'bg-[#FDE1D3]', text: 'text-[#9A3412]' },
        purple: { bar: 'from-[#1A7A4A] to-[#DBF361]', bg: 'bg-[#E6F89C]', text: 'text-[#0B0F0C]' },
    };
    const colors = colorMap[accentColor] || colorMap.primary;

    return (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4" onClick={onClose}>
            {/* Backdrop */}
            <div className="absolute inset-0 bg-[#0B0F0C]/45 backdrop-blur-sm" />

            {/* Modal */}
            <div
                className="relative bg-white rounded-3xl border border-[#E4E8DF] shadow-2xl w-full max-w-lg max-h-[85vh] flex flex-col overflow-hidden animate-in fade-in zoom-in-95"
                onClick={(e) => e.stopPropagation()}
            >
                {/* Accent bar */}
                <div className={`h-1 bg-gradient-to-r ${colors.bar}`} />

                {/* Header */}
                <div className="flex items-center justify-between px-6 pt-5 pb-3">
                    <div className="flex items-center gap-3">
                        {Icon && (
                            <div className={`w-10 h-10 rounded-full ${colors.bg} ${colors.text} flex items-center justify-center`}>
                                <Icon size={20} />
                            </div>
                        )}
                        <div>
                            <h3 className="font-display text-lg font-semibold text-[#0B0F0C] tracking-[-0.02em]">{title}</h3>
                            {subtitle && <p className="text-xs text-[#4E5851] mt-0.5">{subtitle}</p>}
                        </div>
                    </div>
                    <button
                        onClick={onClose}
                        className="w-8 h-8 rounded-full hover:bg-[#ECEFE8] flex items-center justify-center text-[#4E5851] hover:text-[#0B0F0C] transition-colors cursor-pointer"
                    >
                        <X size={18} />
                    </button>
                </div>

                {/* Content (scrollable) */}
                <div className="px-6 pb-6 overflow-y-auto flex-1">
                    {children}
                </div>
            </div>
        </div>
    );
};

export default DetailModal;
