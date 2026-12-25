import { Moon, Sun } from 'lucide-react';

function ThemeToggle({ theme, onToggle }) {
  const isDark = theme === 'dark';

  return (
    <button
      type="button"
      className="theme-toggle"
      data-mode={theme}
      onClick={onToggle}
      aria-label={`Switch to ${isDark ? 'light' : 'dark'} mode`}
      title={`Switch to ${isDark ? 'light' : 'dark'} mode`}
    >
      <span className="theme-toggle__icons" aria-hidden="true">
        <Moon size={13} />
        <Sun size={13} />
      </span>
      <span className="theme-toggle__thumb" aria-hidden="true">
        {isDark ? <Moon size={13} /> : <Sun size={13} />}
      </span>
    </button>
  );
}

export default ThemeToggle;
