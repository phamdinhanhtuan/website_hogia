/**
 * Tailwind preset map từ tokens.css. Dùng:
 *   import preset from './docs/design-system/tailwind.preset';
 *   export default { presets: [preset], content: [...] };
 */
import type { Config } from 'tailwindcss';

const preset: Partial<Config> = {
  theme: {
    screens: {
      tablet: '768px',
      desktop: '1280px',
    },
    extend: {
      colors: {
        primary: {
          50: 'var(--color-primary-50)',
          100: 'var(--color-primary-100)',
          500: 'var(--color-primary-500)',
          DEFAULT: 'var(--color-primary-600)',
          600: 'var(--color-primary-600)',
          700: 'var(--color-primary-700)',
          900: 'var(--color-primary-900)',
        },
        bg: 'var(--color-bg)',
        surface: {
          DEFAULT: 'var(--color-surface)',
          muted: 'var(--color-surface-muted)',
        },
        border: {
          DEFAULT: 'var(--color-border)',
          strong: 'var(--color-border-strong)',
        },
        disabled: {
          bg: 'var(--color-disabled-bg)',
          text: 'var(--color-disabled-text)',
        },
        ghost: 'var(--btn-ghost-bg)',
        text: {
          DEFAULT: 'var(--color-text)',
          muted: 'var(--color-text-muted)',
          inverse: 'var(--color-text-inverse)',
        },
        success: {
          DEFAULT: 'var(--color-success)',
          hover: 'var(--color-success-hover)',
          soft: 'var(--color-success-soft)',
          fg: 'var(--color-success-soft-fg)',
        },
        danger: {
          DEFAULT: 'var(--color-danger)',
          hover: 'var(--color-danger-hover)',
          soft: 'var(--color-danger-soft)',
          fg: 'var(--color-danger-soft-fg)',
        },
        warning: {
          DEFAULT: 'var(--color-warning)',
          hover: 'var(--color-warning-hover)',
          soft: 'var(--color-warning-soft)',
          fg: 'var(--color-warning-soft-fg)',
        },
        info: {
          DEFAULT: 'var(--color-info)',
          soft: 'var(--color-info-soft)',
          fg: 'var(--color-info-soft-fg)',
        },
        tag: {
          vang: 'var(--tag-vang)',
          'vang-fg': 'var(--tag-vang-fg)',
          xanh: 'var(--tag-xanh)',
          'xanh-fg': 'var(--tag-xanh-fg)',
          do: 'var(--tag-do)',
          'do-fg': 'var(--tag-do-fg)',
        },
        alert: {
          red: 'var(--alert-red)',
          orange: 'var(--alert-orange)',
          yellow: 'var(--alert-yellow)',
        },
      },
      fontFamily: {
        sans: ['var(--font-sans)'],
        mono: ['var(--font-mono)'],
      },
      borderRadius: {
        sm: 'var(--radius-sm)',
        md: 'var(--radius-md)',
        lg: 'var(--radius-lg)',
      },
      boxShadow: {
        card: 'var(--shadow-card)',
        dialog: 'var(--shadow-dialog)',
        focus: 'var(--focus-ring)',
      },
      height: {
        'btn-sm': 'var(--btn-h-sm)',
        'btn-md': 'var(--btn-h-md)',
        'btn-lg': 'var(--btn-h-lg)',
        input: 'var(--input-h)',
        'action-bar': 'var(--action-bar-h)',
        topbar: 'var(--topbar-h)',
      },
      minHeight: { touch: 'var(--touch-min)' },
      minWidth: { touch: 'var(--touch-min)' },
    },
  },
};

export default preset;
