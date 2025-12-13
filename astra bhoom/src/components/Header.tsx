import React from 'react';

interface HeaderProps {
  lastUpdated: string;
}

const Header: React.FC<HeaderProps> = ({ lastUpdated }) => {
  return (
    <header className="w-full px-8 py-6 border-b border-border-color">
      <div className="flex items-center justify-between">
        <div className="flex-1"></div>
        <div className="flex-1 flex justify-center">
          <div className="text-center">
            <h1 className="text-3xl font-medium tracking-wider text-text-primary mb-1" style={{ fontFamily: 'Century Gothic, sans-serif' }}>
              Astra - Bhumi
            </h1>
            <p className="text-sm tracking-[0.3em] text-text-secondary font-light">
              EARTH HAZARD INTELLIGENCE
            </p>
          </div>
        </div>
        <div className="flex-1 flex justify-end items-center gap-4">
          <div className="flex items-center gap-2">
            <div className="w-2 h-2 bg-orange-500 rounded-full animate-pulse"></div>
            <span className="text-xs text-text-secondary">LIVE</span>
          </div>
          <div className="text-xs text-text-secondary">
            Last updated: {lastUpdated}
          </div>
        </div>
      </div>
    </header>
  );
};

export default Header;

