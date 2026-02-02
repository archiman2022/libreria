import React from 'react';

type SectionCardProps = {
  title: string;
  description?: string;
  className?: string;
  children?: React.ReactNode;
};

const SectionCard: React.FC<SectionCardProps> = ({ title, description, className, children }) => {
  return (
    <div className={`p-[10px] sm:p-[10px] md:p-8 bg-transparent rounded-[5px] shadow-xl w-full break-words ${className || ''}`}>
      <h1 className="text-lg sm:text-xl md:text-2xl font-black text-white uppercase tracking-tight mb-2 break-words">{title}</h1>
      {description ? <p className="text-slate-400 text-xs sm:text-sm break-words">{description}</p> : null}
      <div className="p-0 sm:p-0 md:p-6 md:pt-0">
        {children}
      </div>
    </div>
  );
};

export default SectionCard;
