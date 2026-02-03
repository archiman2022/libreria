import React from 'react';
import { cn } from '../../lib/utils';

type SectionCardProps = {
  title: string;
  description?: string;
  className?: string;
  titleClassName?: string;
  contentClassName?: string;
  children?: React.ReactNode;
};

const SectionCard: React.FC<SectionCardProps> = ({ title, description, className, titleClassName, contentClassName, children }) => {
  return (
    <div className={cn("p-[10px] sm:p-[10px] md:p-8 bg-transparent rounded-[5px] shadow-xl w-full break-words", className)}>
      <h1 className={cn("text-lg sm:text-xl md:text-2xl font-black text-white uppercase tracking-tight mb-2 break-words", titleClassName)}>{title}</h1>
      {description ? <p className="text-slate-400 text-xs sm:text-sm break-words">{description}</p> : null}
      <div className={cn("p-0 sm:p-0 md:p-6 md:pt-0", contentClassName)}>
        {children}
      </div>
    </div>
  );
};

export default SectionCard;
