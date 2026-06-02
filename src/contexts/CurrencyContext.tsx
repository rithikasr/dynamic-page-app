import React, { createContext, useContext, useState } from 'react';

export type Currency = 'INR' | 'USD' | 'JPY';

interface CurrencyContextType {
  currency: Currency;
  setCurrency: (currency: Currency) => void;
  convertPrice: (priceInInr: number) => number;
  formatPrice: (priceInInr: number) => string;
  currencySymbol: string;
}

const CurrencyContext = createContext<CurrencyContextType | undefined>(undefined);

export const CurrencyProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [currency, setCurrencyState] = useState<Currency>(() => {
    return (localStorage.getItem('currency') as Currency) || 'INR';
  });

  const setCurrency = (c: Currency) => {
    setCurrencyState(c);
    localStorage.setItem('currency', c);
  };

  // 1 USD = 80 INR (rate = 0.0125)
  const exchangeRate = 0.0125;
  // 1 INR = 1.8 JPY
  const exchangeRateJPY = 1.8;

  const convertPrice = (priceInInr: number): number => {
    if (currency === 'USD') {
      return Math.round(priceInInr * exchangeRate * 100) / 100;
    }
    if (currency === 'JPY') {
      return Math.round(priceInInr * exchangeRateJPY);
    }
    return priceInInr;
  };

  const formatPrice = (priceInInr: number): string => {
    const converted = convertPrice(priceInInr);
    if (currency === 'USD') {
      return `$${converted.toFixed(2)}`;
    }
    if (currency === 'JPY') {
      return `¥${converted.toLocaleString()}`;
    }
    return `₹${converted}`;
  };

  const currencySymbol = currency === 'USD' ? '$' : currency === 'JPY' ? '¥' : '₹';

  return (
    <CurrencyContext.Provider value={{ currency, setCurrency, convertPrice, formatPrice, currencySymbol }}>
      {children}
    </CurrencyContext.Provider>
  );
};

export const useCurrency = () => {
  const context = useContext(CurrencyContext);
  if (!context) {
    throw new Error('useCurrency must be used within a CurrencyProvider');
  }
  return context;
};
