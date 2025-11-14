import React from 'react';
import { HomeIcon, ShieldCheckIcon } from './Icons';
import type { Page } from '../types';

type ActiveTab = 'principal' | 'seguros910';

interface BottomNavBarProps {
  activeTab: ActiveTab;
  onTabClick: (tab: ActiveTab) => void;
  onNavigate: (page: Page) => void;
}

const BottomNavBar: React.FC<BottomNavBarProps> = ({ activeTab, onTabClick, onNavigate }) => {
  
  const handleItemClick = (tabId: ActiveTab) => {
      onTabClick(tabId);
      if (tabId === 'seguros910') {
          onNavigate('supportContact');
      } else {
          onNavigate('dashboard');
      }
  }

  const navItems = [
    { id: 'principal' as ActiveTab, label: 'Principal', icon: <HomeIcon className="w-6 h-6" /> },
    { id: 'seguros910' as ActiveTab, label: '910 Seguros', icon: <ShieldCheckIcon className="w-6 h-6" /> },
  ];

  return (
    <div className="fixed bottom-0 left-0 right-0 bg-white shadow-[0_-2px_10px_rgba(0,0,0,0.1)] z-40">
      <div className="max-w-2xl mx-auto flex justify-around">
        {navItems.map((item) => (
          <button
            key={item.id}
            onClick={() => handleItemClick(item.id)}
            className={`flex flex-col items-center justify-center w-full pt-2 pb-1 text-xs sm:text-sm font-medium transition-colors duration-200
                        ${activeTab === item.id ? 'text-brand-blue' : 'text-gray-500 hover:text-brand-blue-light'}`}
            aria-current={activeTab === item.id ? 'page' : undefined}
          >
            {item.icon}
            <span className="mt-1">{item.label}</span>
            {activeTab === item.id && <div className="w-10 h-1 bg-brand-blue rounded-full mt-1"></div>}
          </button>
        ))}
      </div>
    </div>
  );
};

export default BottomNavBar;

