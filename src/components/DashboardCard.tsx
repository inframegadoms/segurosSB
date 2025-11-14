import React from 'react';

interface DashboardCardProps {
  title: string;
  icon: React.ReactNode;
  onClick: () => void;
  className?: string;
}

const DashboardCard: React.FC<DashboardCardProps> = ({ title, icon, onClick, className = '' }) => {
  return (
    <div
      onClick={onClick}
      className={`bg-white rounded-lg shadow-lg p-3 sm:p-4 flex flex-col items-center justify-center text-center cursor-pointer
                 transform hover:-translate-y-1 transition-transform duration-300 ease-in-out group ${className}`}
    >
      <div className="mb-2 text-brand-blue-light group-hover:text-brand-accent transition-colors duration-300">
        {icon}
      </div>
      <h3 className="text-xs sm:text-sm font-semibold text-brand-blue-dark leading-tight">{title}</h3>
    </div>
  );
};

export default DashboardCard;

