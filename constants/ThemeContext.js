//constants/ThemeContext.js
import React, { createContext, useState, useEffect } from 'react';
import { useColorScheme } from 'react-native';

const lightTheme = {
  primary: '#5D3FD3',
  secondary: '#FFC107',
  background: '#F0F2F5',
  card: '#FFFFFF',
  text: '#333333',
  subText: '#666666',
  border: '#E0E0E0',
  buttonText: '#FFFFFF',
  success: '#4CAF50',
  error: '#F44336',
  warning: '#FF9800',
  placeholder: '#A1A1A1',
};

const darkTheme = {
  primary: '#8A2BE2',
  secondary: '#FFA726',
  background: '#121212',
  card: '#1E1E1E',
  text: '#E0E0E0',
  subText: '#B0B0B0',
  border: '#333333',
  buttonText: '#FFFFFF',
  success: '#66BB6A',
  error: '#EF5350',
  warning: '#FFB74D',
  placeholder: '#8A8A8A',
};

export const ThemeContext = createContext({
  isDarkMode: false,
  theme: lightTheme,
  toggleTheme: () => {},
});

export const ThemeProvider = ({ children }) => {
  const colorScheme = useColorScheme();
  const [isDarkMode, setIsDarkMode] = useState(colorScheme === 'dark');

  useEffect(() => {
    setIsDarkMode(colorScheme === 'dark');
  }, [colorScheme]);

  const toggleTheme = () => {
    setIsDarkMode(!isDarkMode);
  };

  const theme = isDarkMode ? darkTheme : lightTheme;

  return (
    <ThemeContext.Provider value={{ isDarkMode, theme, toggleTheme }}>
      {children}
    </ThemeContext.Provider>
  );
};