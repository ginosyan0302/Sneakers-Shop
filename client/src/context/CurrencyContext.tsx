import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';

interface CurrencyContextType {
  currency: string;
  setCurrency: (currency: string) => void;
  convertPrice: (price: number) => number;
  formatPrice: (price: number) => string;
}

const CurrencyContext = createContext<CurrencyContextType | undefined>(undefined);

interface CurrencyProviderProps {
  children: ReactNode;
}

export const CurrencyProvider: React.FC<CurrencyProviderProps> = ({ children }) => {
  const [currency, setCurrency] = useState<string>('USD');

  // Exchange rates (simplified - in real app, these would come from an API)
  const exchangeRates: { [key: string]: number } = {
    USD: 1,
    EUR: 0.85,
    AMD: 400,
    RUB: 95
  };

  // Currency symbols
  const currencySymbols: { [key: string]: string } = {
    USD: '$',
    EUR: '€',
    AMD: '֏',
    RUB: '₽'
  };

  // Load currency from localStorage on mount
  useEffect(() => {
    const savedCurrency = localStorage.getItem('mini-shop-currency');
    if (savedCurrency && exchangeRates[savedCurrency]) {
      setCurrency(savedCurrency);
    }
  }, []);

  // Save currency to localStorage when it changes
  const handleSetCurrency = (newCurrency: string) => {
    setCurrency(newCurrency);
    localStorage.setItem('mini-shop-currency', newCurrency);
  };

  // Convert price from USD to selected currency
  const convertPrice = (price: number): number => {
    const rate = exchangeRates[currency] || 1;
    return Math.round(price * rate * 100) / 100; // Round to 2 decimal places
  };

  // Format price with currency symbol
  const formatPrice = (price: number): string => {
    const convertedPrice = convertPrice(price);
    const symbol = currencySymbols[currency] || '$';
    
    // Different formatting for different currencies
    switch (currency) {
      case 'AMD':
        return `${symbol}${convertedPrice.toLocaleString()}`;
      case 'RUB':
        return `${symbol}${convertedPrice.toLocaleString()}`;
      case 'EUR':
        return `${symbol}${convertedPrice.toFixed(2)}`;
      case 'USD':
      default:
        return `${symbol}${convertedPrice.toFixed(2)}`;
    }
  };

  const value: CurrencyContextType = {
    currency,
    setCurrency: handleSetCurrency,
    convertPrice,
    formatPrice
  };

  return (
    <CurrencyContext.Provider value={value}>
      {children}
    </CurrencyContext.Provider>
  );
};

export const useCurrency = (): CurrencyContextType => {
  const context = useContext(CurrencyContext);
  if (context === undefined) {
    throw new Error('useCurrency must be used within a CurrencyProvider');
  }
  return context;
};




