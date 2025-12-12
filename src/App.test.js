import React from 'react';
import { render, screen } from '@testing-library/react';
import App from './App';

// Mock the context providers to avoid Firebase dependency in tests
jest.mock('./context/AuthContext', () => ({
  AuthProvider: ({ children }) => <div data-testid="auth-provider">{children}</div>,
  useAuth: () => ({
    user: null,
    loading: false,
    signInWithGoogle: jest.fn(),
    signInWithEmail: jest.fn(),
    signUpWithEmail: jest.fn(),
    logout: jest.fn(),
    updateUserData: jest.fn()
  })
}));

jest.mock('./context/AnalyticsContext', () => ({
  AnalyticsProvider: ({ children }) => <div data-testid="analytics-provider">{children}</div>,
  useAnalytics: () => ({
    analyticsData: null,
    loading: false,
    dateRange: { start: new Date(), end: new Date() },
    fetchAnalyticsData: jest.fn(),
    updateDateRange: jest.fn(),
    refreshData: jest.fn()
  })
}));

jest.mock('./context/ThemeContext', () => ({
  ThemeProvider: ({ children }) => <div data-testid="theme-provider">{children}</div>,
  useTheme: () => ({
    isDarkMode: false,
    toggleDarkMode: jest.fn()
  })
}));

// Mock react-router-dom
jest.mock('react-router-dom', () => ({
  BrowserRouter: ({ children }) => <div data-testid="router">{children}</div>,
  Routes: ({ children }) => <div data-testid="routes">{children}</div>,
  Route: ({ children }) => <div data-testid="route">{children}</div>
}));

// Mock react-hot-toast
jest.mock('react-hot-toast', () => ({
  Toaster: () => <div data-testid="toaster" />
}));

test('renders app without crashing', () => {
  render(<App />);
  expect(screen.getByTestId('auth-provider')).toBeInTheDocument();
  expect(screen.getByTestId('analytics-provider')).toBeInTheDocument();
  expect(screen.getByTestId('theme-provider')).toBeInTheDocument();
});
