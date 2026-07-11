import React from 'react';
import ThemeToggle from '../ui/ThemeToggle';

const AuthLayout = ({ children }) => (
  <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 dark:from-dark-bg dark:to-dark-surface flex flex-col">
    <div className="flex justify-between items-center px-6 py-4">
      <div className="flex items-center gap-2">
        <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="white">
            <path d="M20 2H4c-1.1 0-2 .9-2 2v18l4-4h14c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2z"/>
          </svg>
        </div>
        <span className="font-bold text-gray-900 dark:text-white text-lg">Chatterly</span>
      </div>
      <ThemeToggle />
    </div>

    <div className="flex-1 flex items-center justify-center px-4 py-8">
      <div className="w-full max-w-md">
        <div className="bg-white dark:bg-dark-surface rounded-2xl shadow-xl shadow-gray-200/50 dark:shadow-black/30 p-8 border border-gray-100 dark:border-dark-border">
          {children}
        </div>
      </div>
    </div>
  </div>
);

export default AuthLayout;
