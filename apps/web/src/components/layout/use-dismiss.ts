'use client';

import { useEffect, useId, useRef, useState } from 'react';

/**
 * Popover dạng disclosure (nút + bảng mở): đóng khi bấm ra ngoài, khi focus rời khỏi vùng, hoặc Esc.
 * Esc trả focus về nút mở để người dùng bàn phím không bị rơi focus về <body>.
 */
export function useDismissable<T extends HTMLElement>() {
  const [open, setOpen] = useState(false);
  const ref = useRef<T>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const panelId = useId();

  useEffect(() => {
    if (!open) return;
    const root = ref.current;
    const onDown = (e: PointerEvent) => {
      if (root && !root.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      // Esc trong dialog mở từ popover (VD Khôi phục dữ liệu demo) chỉ đóng dialog đó
      if (e.key !== 'Escape' || (e.target instanceof Element && e.target.closest('dialog'))) return;
      setOpen(false);
      triggerRef.current?.focus();
    };
    const onFocusOut = (e: FocusEvent) => {
      const next = e.relatedTarget;
      if (root && next instanceof Node && !root.contains(next)) setOpen(false);
    };
    document.addEventListener('pointerdown', onDown);
    document.addEventListener('keydown', onKey);
    root?.addEventListener('focusout', onFocusOut);
    return () => {
      document.removeEventListener('pointerdown', onDown);
      document.removeEventListener('keydown', onKey);
      root?.removeEventListener('focusout', onFocusOut);
    };
  }, [open]);

  /** Thuộc tính ARIA cho nút mở (disclosure: aria-expanded + aria-controls). */
  const triggerProps = { ref: triggerRef, 'aria-expanded': open, 'aria-controls': open ? panelId : undefined } as const;
  return { open, setOpen, ref, triggerProps, panelId };
}
