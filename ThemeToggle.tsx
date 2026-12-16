import React, { useState } from 'react';
import { Moon, Sun } from 'lucide-react';

const preferenceKey = 'morning-press-theme';

function readTheme() {
  try {
    return window.localStorage.getItem(preferenceKey) === 'dark' ? 'dark' : 'light';
  } catch {
    return 'light';
  }
}

document.documentElement.dataset.theme = readTheme();

export default function ThemeToggle() {
  const [theme, setTheme] = useState(() => document.documentElement.dataset.theme);
  const dark = theme === 'dark';

  function toggleTheme() {
    const next = dark ? 'light' : 'dark';
    document.documentElement.dataset.theme = next;
    setTheme(next);
    try {
      window.localStorage.setItem(preferenceKey, next);
    } catch {
      // The current page can still switch themes if storage is unavailable.
    }
  }

  const label = dark ? 'Switch to light theme' : 'Switch to dark theme';
  const Icon = dark ? Sun : Moon;
  return <button type="button" className="mp-icon-button" onClick={toggleTheme} aria-label={label} title={label}>
    <Icon size={18} aria-hidden="true" />
  </button>;
}
