import { useState, useEffect } from 'react';

type ThemeMode = 'light' | 'dark';
type ThemeColor = 'orange' | 'blue' | 'emerald' | 'rose';

export function useTheme() {
  const [mode, setMode] = useState<ThemeMode>(() => {
    return (localStorage.getItem('themeMode') as ThemeMode) || 'light';
  });
  
  const [color, setColor] = useState<ThemeColor>(() => {
    return (localStorage.getItem('themeColor') as ThemeColor) || 'blue';
  });

  useEffect(() => {
    const root = document.documentElement;
    
    // Apply Mode
    if (mode === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    
    // Apply Color Theme
    if (color === 'blue') {
      root.removeAttribute('data-theme'); // default
    } else {
      root.setAttribute('data-theme', color);
    }

    localStorage.setItem('themeMode', mode);
    localStorage.setItem('themeColor', color);
  }, [mode, color]);

  const toggleMode = () => setMode(prev => prev === 'light' ? 'dark' : 'light');

  return { mode, toggleMode, color, setColor };
}
