import React from 'react';
import { Sun, Moon } from 'lucide-react';
import { useTheme } from '../utils/theme';

export default function ThemeToggle({ variant = 'floating', showLabel = false }) {
  const { isDarkMode, toggleTheme } = useTheme();

  if (variant === 'inline') {
    return (
      <button
        type="button"
        onClick={toggleTheme}
        className="theme-toggle-inline"
        title={isDarkMode ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
        aria-label={isDarkMode ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
      >
        <span className="theme-toggle-icon-wrap">
          {isDarkMode ? <Sun size={16} /> : <Moon size={16} />}
        </span>
        {showLabel && (
          <span className="theme-toggle-label">
            {isDarkMode ? 'Light' : 'Dark'}
          </span>
        )}
      </button>
    );
  }

  return (
    <button
      type="button"
      onClick={toggleTheme}
      className="theme-toggle-btn no-print"
      title={isDarkMode ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
      aria-label={isDarkMode ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
    >
      <span className="theme-toggle-floating-icon">
        {isDarkMode ? <Sun size={20} /> : <Moon size={20} />}
      </span>
      <span className="theme-toggle-floating-text">
        {isDarkMode ? 'Light Mode' : 'Dark Mode'}
      </span>
    </button>
  );
}
