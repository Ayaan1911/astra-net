import React from 'react';
import { motion } from 'framer-motion';
import '../styles/NavigationButtons.css';

interface NavigationButtonsProps {
  activeModule: string | null;
  onModuleSelect: (module: 'aditya' | 'bhumi' | 'kaksha') => void;
}

const NavigationButtons: React.FC<NavigationButtonsProps> = ({
  activeModule,
  onModuleSelect,
}) => {
  const buttons = [
    {
      id: 'aditya',
      title: 'Astra-Aditya',
      subtitle: 'Solar Threat',
      icon: '☀️',
      color: '#e0a554',
    },
    {
      id: 'bhumi',
      title: 'Astra-Bhumi',
      subtitle: 'Earth Hazards',
      icon: '🌍',
      color: '#4ecdc4',
    },
    {
      id: 'kaksha',
      title: 'Astra-Kaksha',
      subtitle: 'Orbital Debris',
      icon: '🛰️',
      color: '#95e1d3',
    },
  ];

  return (
    <div className="navigation-container">
      <div className="buttons-grid">
        {buttons.map((button, index) => (
          <motion.button
            key={button.id}
            className={`nav-button ${activeModule === button.id ? 'active' : ''}`}
            onClick={() => onModuleSelect(button.id as 'aditya' | 'bhumi' | 'kaksha')}
            initial={{ y: 50, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ duration: 0.6, delay: 0.2 + index * 0.1 }}
            whileHover={{
              scale: 1.05,
              boxShadow: `0 0 30px ${button.color}`,
              backgroundColor: `${button.color}20`,
            }}
            whileTap={{ scale: 0.95 }}
          >
            <motion.div
              className="button-icon"
              animate={{ rotate: activeModule === button.id ? 360 : 0 }}
              transition={{ duration: 0.8 }}
            >
              {button.icon}
            </motion.div>
            <div className="button-content">
              <h3 className="button-title">{button.title}</h3>
              <p className="button-subtitle">{button.subtitle}</p>
            </div>
            <motion.div
              className="button-border"
              style={{ borderColor: button.color }}
              animate={{
                boxShadow: activeModule === button.id
                  ? `0 0 20px ${button.color}, inset 0 0 20px ${button.color}20`
                  : 'none',
              }}
            />
          </motion.button>
        ))}
      </div>
    </div>
  );
};

export default NavigationButtons;
