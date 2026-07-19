/**
 * WerkPlan Mobile's palette — converted from the web dashboard's OKLCH
 * tokens (werkplan/app/globals.css) to hex so both apps read as the same
 * product: deep teal primary, warm amber accent, no purple/glassmorphism.
 */

import '@/global.css';

import { Platform } from 'react-native';

export const Colors = {
  light: {
    text: '#0b181c',
    textSecondary: '#4f5e63',
    background: '#fafcfc',
    backgroundElement: '#e7f1f0',
    backgroundSelected: '#d3e4e2',
    card: '#ffffff',
    border: '#d2dddd',
    primary: '#003c3c',
    primaryForeground: '#f6f9f9',
    accent: '#f28e42',
    accentForeground: '#2c1302',
    destructive: '#e7000b',
  },
  dark: {
    text: '#eef3f3',
    textSecondary: '#9ea7a6',
    background: '#071418',
    backgroundElement: '#202e32',
    backgroundSelected: '#2a3a3f',
    card: '#121f23',
    border: '#243337',
    primary: '#70c1c1',
    primaryForeground: '#071418',
    accent: '#fb9d59',
    accentForeground: '#240c00',
    destructive: '#ff6467',
  },
} as const;

export type ThemeColor = keyof typeof Colors.light & keyof typeof Colors.dark;

export const Fonts = Platform.select({
  ios: {
    sans: 'system-ui',
    rounded: 'ui-rounded',
    mono: 'ui-monospace',
  },
  default: {
    sans: 'normal',
    rounded: 'normal',
    mono: 'monospace',
  },
  web: {
    sans: 'var(--font-display)',
    rounded: 'var(--font-rounded)',
    mono: 'var(--font-mono)',
  },
});

export const Spacing = {
  half: 2,
  one: 4,
  two: 8,
  three: 16,
  four: 24,
  five: 32,
  six: 64,
} as const;

export const Radius = {
  sm: 8,
  md: 12,
  lg: 16,
  full: 999,
} as const;

/** Minimum touch target for workshop use (gloves, wet/greasy hands). */
export const MinTouchTarget = 52;

export const BottomTabInset = Platform.select({ ios: 50, android: 80 }) ?? 0;
export const MaxContentWidth = 800;
