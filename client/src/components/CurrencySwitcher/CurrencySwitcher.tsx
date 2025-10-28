import React, { useState, useRef, useEffect } from 'react';
import { useCurrency } from '../../context/CurrencyContext';
import './CurrencySwitcher.css';

interface Currency {
  code: string;
  symbol: string;
  name: string;
  rate: number;
}

const CurrencySwitcher: React.FC = () => {
  const [isOpen, setIsOpen] = useState(false);
  const { currency, setCurrency } = useCurrency();
  const dropdownRef = useRef<HTMLDivElement>(null);

  const currencies: Currency[] = [
    { code: 'USD', symbol: '$', name: 'US Dollar', rate: 1 },
    { code: 'EUR', symbol: '€', name: 'Euro', rate: 0.85 },
    { code: 'AMD', symbol: '֏', name: 'Armenian Dram', rate: 400 },
    { code: 'RUB', symbol: '₽', name: 'Russian Ruble', rate: 95 }
  ];

  const currentCurrency = currencies.find(c => c.code === currency) || currencies[0];

  const handleCurrencyChange = (newCurrency: string) => {
    setCurrency(newCurrency);
    setIsOpen(false);
  };

  const toggleDropdown = () => {
    setIsOpen(!isOpen);
  };

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };

    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isOpen]);

  return (
    <div className="currency-switcher" ref={dropdownRef}>
      <button 
        className="currency-button"
        onClick={toggleDropdown}
        aria-label="Select Currency"
        aria-expanded={isOpen}
      >
        <span className="currency-symbol">{currentCurrency.symbol}</span>
        <span className="currency-code">{currentCurrency.code}</span>
        <svg 
          className={`currency-arrow ${isOpen ? 'open' : ''}`}
          width="12" 
          height="12" 
          viewBox="0 0 24 24" 
          fill="none"
        >
          <path 
            d="M6 9L12 15L18 9" 
            stroke="currentColor" 
            strokeWidth="2" 
            strokeLinecap="round" 
            strokeLinejoin="round"
          />
        </svg>
      </button>

      {isOpen && (
        <div className="currency-dropdown">
          {currencies.map((curr) => (
            <button
              key={curr.code}
              className={`currency-option ${currency === curr.code ? 'active' : ''}`}
              onClick={() => handleCurrencyChange(curr.code)}
            >
              <span className="currency-option-symbol">{curr.symbol}</span>
              <span className="currency-option-code">{curr.code}</span>
              <span className="currency-option-name">{curr.name}</span>
              {currency === curr.code && (
                <svg 
                  className="currency-check" 
                  width="16" 
                  height="16" 
                  viewBox="0 0 24 24" 
                  fill="none"
                >
                  <path 
                    d="M20 6L9 17L4 12" 
                    stroke="currentColor" 
                    strokeWidth="2" 
                    strokeLinecap="round" 
                    strokeLinejoin="round"
                  />
                </svg>
              )}
            </button>
          ))}
        </div>
      )}
    </div>
  );
};

export default CurrencySwitcher;




