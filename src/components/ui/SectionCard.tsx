import React from 'react';

type SectionCardProps = {
  title: string;
  description?: string;
  className?: string;
  children?: React.ReactNode;
};

const SectionCard: React.FC<SectionCardProps> = ({ title, description, className, children }) => {
  return (
    <div className={`p-6 md:p-8 bg-transparent rounded-[5px] shadow-xl w-full ${className || ''}`}>
      <h1 className="text-2xl font-black text-white uppercase tracking-tight mb-2">{title}</h1>
      {description ? <p className="text-slate-400 text-sm">{description}</p> : null}
      {children}
    </div>
  );
};

export default SectionCard;
