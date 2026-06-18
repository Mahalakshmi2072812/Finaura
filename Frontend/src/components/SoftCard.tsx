import React from 'react';

interface SoftCardProps {
  children: React.ReactNode;
  className?: string;
  variant?: 'flat' | 'elevated' | 'inset' | 'gradient-pastel' | 'warning' | 'success' | 'info';
  onClick?: () => void;
  id?: string;
}

export const SoftCard: React.FC<SoftCardProps> = ({
  children,
  className = '',
  variant = 'elevated',
  onClick,
  id
}) => {
  const getVariantStyles = () => {
    switch (variant) {
      case 'flat':
        return 'bg-brand-sage-light/30 border border-brand-border/80';
      case 'inset':
        return 'bg-brand-clay-bg/30 shadow-[inset_1px_1px_3px_rgba(0,0,0,0.02)] border border-brand-border/60';
      case 'gradient-pastel':
        return 'bg-gradient-to-br from-brand-sage-light/70 via-brand-clay-bg/60 to-brand-yellow-light/40 shadow-sm border border-brand-clay-border/40';
      case 'warning':
        return 'bg-brand-rose-light/40 border border-brand-rose-light/80 text-brand-clay';
      case 'success':
        return 'bg-brand-sage-light/60 border border-brand-sage-border/80 text-brand-primary';
      case 'info':
        return 'bg-brand-blue-light/40 border border-brand-blue-light/80 text-brand-primary';
      case 'elevated':
      default:
        // Soft UI high-fidelity physical look: gentle dual offsets
        return 'bg-white shadow-[0_4px_24px_rgba(45,42,38,0.02)] hover:shadow-[0_6px_28px_rgba(45,42,38,0.04)] border border-brand-border/80 transition-all duration-300';
    }
  };

  return (
    <div
      id={id}
      onClick={onClick}
      className={`rounded-[32px] p-6 md:p-8 ${getVariantStyles()} ${onClick ? 'cursor-pointer active:scale-[0.98]' : ''} ${className}`}
    >
      {children}
    </div>
  );
};
