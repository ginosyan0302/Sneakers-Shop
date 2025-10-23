import React from 'react';
import './Logo.css';

interface LogoProps {
  size?: 'small' | 'medium' | 'large';
  variant?: 'light' | 'dark';
}

const Logo: React.FC<LogoProps> = ({ size = 'medium', variant = 'light' }) => {
  const sizeMap = {
    small: 32,
    medium: 48,
    large: 64,
  };

  const height = sizeMap[size];
  const width = height * 1.5;

  return (
    <div className={`logo logo-${size} logo-${variant}`}>
      <svg
        width={width}
        height={height}
        viewBox="0 0 120 80"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        {/* Градиентные дефиниции */}
        <defs>
          <linearGradient id="sneakerGradient" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#1a1a1a" />
            <stop offset="30%" stopColor="#333333" />
            <stop offset="70%" stopColor="#1a1a1a" />
            <stop offset="100%" stopColor="#000000" />
          </linearGradient>
          <linearGradient id="soleGradient" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#000000" />
            <stop offset="30%" stopColor="#1a1a1a" />
            <stop offset="70%" stopColor="#000000" />
            <stop offset="100%" stopColor="#000000" />
          </linearGradient>
          <linearGradient id="accentGradient" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#000000" />
            <stop offset="30%" stopColor="#1a1a1a" />
            <stop offset="70%" stopColor="#333333" />
            <stop offset="100%" stopColor="#000000" />
          </linearGradient>
          <filter id="glow">
            <feGaussianBlur stdDeviation="2" result="coloredBlur"/>
            <feMerge> 
              <feMergeNode in="coloredBlur"/>
              <feMergeNode in="SourceGraphic"/>
            </feMerge>
          </filter>
        </defs>

        {/* Подошва кроссовка - более реалистичная */}
        <path
          d="M 8 65 Q 8 58 15 58 L 100 58 Q 107 58 110 62 L 112 68 Q 112 72 108 74 L 12 74 Q 8 74 8 70 Z"
          className="logo-sole"
          fill="url(#soleGradient)"
          stroke="#000000"
          strokeWidth="2"
          strokeLinejoin="round"
        />
        
        {/* Основная часть кроссовка - более детализированная */}
        <path
          d="M 15 58 L 18 40 Q 20 30 28 25 L 75 20 Q 85 18 92 22 L 105 35 L 108 50 L 100 58"
          className="logo-upper"
          fill="url(#sneakerGradient)"
          stroke="#000000"
          strokeWidth="2"
          strokeLinejoin="round"
          strokeLinecap="round"
        />
        
        {/* Носок кроссовка - более реалистичный */}
        <path
          d="M 15 58 L 12 45 Q 10 35 15 30 Q 20 25 30 25 L 40 25"
          className="logo-toe"
          fill="url(#sneakerGradient)"
          stroke="#000000"
          strokeWidth="2"
          strokeLinejoin="round"
          strokeLinecap="round"
        />
        
        {/* Дополнительная деталь носка */}
        <path
          d="M 12 45 Q 8 40 12 35 Q 16 30 20 30"
          className="logo-toe-detail"
          fill="none"
          stroke="#000000"
          strokeWidth="1.5"
          strokeLinejoin="round"
        />
        
        {/* Боковая полоска - более реалистичная */}
        <path
          d="M 25 50 Q 40 35 60 32 Q 80 30 95 40"
          className="logo-side-stripe"
          stroke="url(#accentGradient)"
          strokeWidth="3"
          strokeLinejoin="round"
          strokeLinecap="round"
          fill="none"
          filter="url(#glow)"
        />
        
        {/* Шнурки - более реалистичные */}
        <circle cx="35" cy="32" r="2.5" className="logo-lace" fill="#000000" stroke="#333333" strokeWidth="1" />
        <circle cx="45" cy="30" r="2.5" className="logo-lace" fill="#000000" stroke="#333333" strokeWidth="1" />
        <circle cx="55" cy="28" r="2.5" className="logo-lace" fill="#000000" stroke="#333333" strokeWidth="1" />
        <circle cx="65" cy="27" r="2.5" className="logo-lace" fill="#000000" stroke="#333333" strokeWidth="1" />
        <circle cx="75" cy="26" r="2.5" className="logo-lace" fill="#000000" stroke="#333333" strokeWidth="1" />
        <circle cx="85" cy="28" r="2.5" className="logo-lace" fill="#000000" stroke="#333333" strokeWidth="1" />
        
        {/* Пятка - более детализированная */}
        <path
          d="M 92 22 L 98 26 L 105 35 L 100 45 L 92 40"
          className="logo-heel"
          fill="url(#sneakerGradient)"
          stroke="#000000"
          strokeWidth="2"
          strokeLinejoin="round"
        />
        
        {/* Дополнительные детали пятки */}
        <path
          d="M 95 25 Q 100 30 105 35"
          className="logo-heel-detail"
          fill="none"
          stroke="#000000"
          strokeWidth="1.5"
          strokeLinejoin="round"
        />
        
        {/* Swoosh - более реалистичный */}
        <path
          d="M 20 45 Q 40 40 60 42 Q 80 44 95 50"
          className="logo-swoosh"
          stroke="url(#accentGradient)"
          strokeWidth="4"
          strokeLinejoin="round"
          strokeLinecap="round"
          fill="none"
          filter="url(#glow)"
        />
        
        {/* Дополнительные детали кроссовка */}
        <path
          d="M 30 35 Q 50 32 70 35"
          className="logo-detail"
          fill="none"
          stroke="#000000"
          strokeWidth="1.5"
          strokeLinejoin="round"
          strokeLinecap="round"
        />
        
        {/* Детали на подошве - более реалистичные */}
        <path
          d="M 20 60 Q 30 58 40 60 Q 50 62 60 60 Q 70 58 80 60 Q 90 62 100 60"
          className="logo-sole-detail"
          fill="none"
          stroke="#000000"
          strokeWidth="1"
          strokeLinejoin="round"
          strokeLinecap="round"
        />
        
        {/* Дополнительные линии подошвы */}
        <path
          d="M 25 62 Q 35 60 45 62 Q 55 64 65 62 Q 75 60 85 62 Q 95 64 105 62"
          className="logo-sole-line"
          fill="none"
          stroke="#000000"
          strokeWidth="0.8"
          strokeLinejoin="round"
        />
        
        {/* Декоративные элементы - оранжевые акценты */}
        <circle cx="50" cy="45" r="1.5" className="logo-accent" fill="url(#accentGradient)" />
        <circle cx="70" cy="42" r="1" className="logo-accent" fill="url(#accentGradient)" />
        
        {/* Тени для глубины - более мягкие */}
        <path
          d="M 15 58 L 18 40 Q 20 30 28 25 L 75 20 Q 85 18 92 22 L 105 35 L 108 50 L 100 58"
          stroke="rgba(0,0,0,0.2)"
          strokeWidth="1"
          fill="none"
          transform="translate(1, 1)"
        />
      </svg>
      <span className="logo-text">SHOES STORE</span>
    </div>
  );
};

export default Logo;

