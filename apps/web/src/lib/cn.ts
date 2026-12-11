import { clsx, type ClassValue } from 'clsx';
import { extendTailwindMerge } from 'tailwind-merge';

/**
 * cn() của shadcn/ui. Khai báo thêm các utility cỡ chữ theo token (globals.css) để
 * tailwind-merge không nhầm `text-h1` / `text-label`… là màu chữ rồi xóa mất `text-primary-700`.
 */
const twMerge = extendTailwindMerge({
  extend: {
    classGroups: {
      'font-size': [{ text: ['display', 'h1', 'h2', 'body', 'label', 'caption'] }],
    },
  },
});

export function cn(...inputs: ClassValue[]): string {
  return twMerge(clsx(inputs));
}
