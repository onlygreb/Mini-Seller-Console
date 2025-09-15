import { useState, useEffect } from 'react';

// Force Tailwind to include dark mode classes
const forceTailwindDark = 'dark bg-gray-900 text-white dark:bg-white dark:text-gray-900';

export const useTheme = () => {
  const [theme, setTheme] = useState<'light' | 'dark'>(() => {
    // Get theme from localStorage or default to 'light'
    if (typeof window !== 'undefined') {
      const savedTheme = (localStorage.getItem('theme') as 'light' | 'dark') || 'light';
      console.log('Initial theme from localStorage:', savedTheme);
      return savedTheme;
    }
    return 'light';
  });

  useEffect(() => {
    console.log('Theme effect running, theme:', theme);
    // Apply theme to document
    if (theme === 'dark') {
      document.documentElement.classList.add('dark');
      console.log('Added dark class to document');
    } else {
      document.documentElement.classList.remove('dark');
      console.log('Removed dark class from document');
    }
    localStorage.setItem('theme', theme);
    console.log('Saved theme to localStorage:', theme);
    console.log('Document classes:', document.documentElement.className);
    
    // Force a style recalculation
    document.documentElement.style.colorScheme = theme;
  }, [theme]);

  const toggleTheme = () => {
    console.log('Toggle called, current theme:', theme);
    setTheme(prev => {
      const newTheme = prev === 'light' ? 'dark' : 'light';
      console.log('Setting theme from', prev, 'to', newTheme);
      return newTheme;
    });
  };

  return { theme, toggleTheme };
};
